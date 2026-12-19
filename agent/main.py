import os
import uuid
import logging

import groq
import httpx

from fastapi.responses import JSONResponse
from fastapi import Depends, FastAPI, Header, HTTPException
from langgraph.types import Command
from pymongo.errors import PyMongoError

from graph import build_graph
from llm import get_llm, structured
from schemas import (
    Drafts,
    JobRequirements,
    MatchResult,
    ParseResumeRequest,
    ResumeProfile,
    ResumeRunRequest,
    RunResponse,
    StartRunRequest,
)

app = FastAPI(title="Job Assistant Agent")

logger = logging.getLogger("agent")


def _error(status: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"detail": {"code": code, "message": message}})


@app.exception_handler(Exception)
async def handle_errors(request, exc: Exception):
    if isinstance(exc, groq.RateLimitError):
        return _error(429, "rate_limited", "The AI model is busy or today's free quota is used up. Try again in a minute.")
    if isinstance(exc, (groq.AuthenticationError, groq.PermissionDeniedError, groq.NotFoundError)):
        return _error(503, "model_unavailable", "The AI model is not available right now.")
    if isinstance(exc, (groq.APIConnectionError, httpx.ConnectError)):
        return _error(503, "model_unreachable", "Could not reach the AI model.")
    if isinstance(exc, PyMongoError):
        return _error(503, "storage_unavailable", "Could not reach the database that stores paused runs.")
    logger.exception("Unhandled error in the agent")
    return _error(500, "internal", "Unexpected error in the agent.")

_graph = None


def get_graph():
    """Build once, reuse. The checkpointer inside must be the SAME object
    for both calls, or the paused run can't be found."""
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph


def require_key(x_api_key: str = Header(default="")):
    """If AGENT_API_KEY is set, callers must send it. Unset = open (local dev)."""
    expected = os.getenv("AGENT_API_KEY", "")
    if expected and x_api_key != expected:
        raise HTTPException(status_code=401, detail="Invalid API key")


def to_response(thread_id: str, result: dict) -> RunResponse:
    if "__interrupt__" in result:
        payload = result["__interrupt__"][0].value
        return RunResponse(
            thread_id=thread_id,
            status="awaiting_approval",
            requirements=JobRequirements(**payload["requirements"]),
        )
    return RunResponse(
        thread_id=thread_id,
        status="completed",
        requirements=JobRequirements(**result["requirements"]),
        match=MatchResult(**result["match"]),
        drafts=Drafts(**result["drafts"]),
        warnings=result.get("draft_issues", []),
    )

def forget_run(graph, thread_id: str) -> None:
    """Delete a finished run's checkpoints. Best effort: the TTL cleans up anything missed."""
    try:
        graph.checkpointer.delete_thread(thread_id)
    except Exception:
        logger.warning("Could not delete checkpoints for %s", thread_id, exc_info=True)

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/resume/parse", response_model=ResumeProfile, dependencies=[Depends(require_key)])
def parse_resume(req: ParseResumeRequest):
    extractor = structured(get_llm(), ResumeProfile)
    prompt = f"""Extract a structured profile from the resume below.

Rules:
- Copy facts exactly as written. Do NOT add skills, jobs or projects that are not in the text.
- Skills must be short names like "Node.js", "MongoDB", not sentences.
- If a section is missing, return an empty list.
- highlights are short bullet points about what the person did in that role.

RESUME:
{req.resume_text}
"""
    return extractor.invoke(prompt)


@app.post("/runs", response_model=RunResponse, dependencies=[Depends(require_key)])
def start_run(req: StartRunRequest):
    thread_id = str(uuid.uuid4())
    config = {"configurable": {"thread_id": thread_id}}
    result = get_graph().invoke(
        {"job_description": req.job_description, "resume": req.resume.model_dump()},
        config,
    )
    return to_response(thread_id, result)


@app.post("/runs/{thread_id}/resume", response_model=RunResponse, dependencies=[Depends(require_key)])
def resume_run(thread_id: str, req: ResumeRunRequest):
    graph = get_graph()
    config = {"configurable": {"thread_id": thread_id}}
    if not graph.get_state(config).next:
        raise HTTPException(status_code=404, detail="No paused run with that id")
    result = graph.invoke(Command(resume=req.requirements.model_dump()), config)
    response = to_response(thread_id, result)
    if response.status == "completed":
        forget_run(graph, thread_id)
    return response