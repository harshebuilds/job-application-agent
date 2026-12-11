from typing import TypedDict

from langchain_ollama import ChatOllama
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

from sample_data import JOB_DESCRIPTION, RESUME
from schemas import JobRequirements, MatchResult, ResumeProfile


class State(TypedDict, total=False):
    job_description: str
    resume: dict
    requirements: dict
    match: dict


llm = ChatOllama(model="qwen3:8b", temperature=0, reasoning=False)
extractor = llm.with_structured_output(JobRequirements)
matcher = llm.with_structured_output(MatchResult)


def extract_requirements(state: State):
    prompt = f"""Extract the hiring requirements from the job description below.

Rules:
- role_title is the job title only. Put the company in the company field.
- Skills must be short names like "JavaScript", "REST APIs", "Git". No sentences.
- must_have_skills are required. nice_to_have_skills are optional.
- Only use what the text says. Do not invent skills.

JOB DESCRIPTION:
{state['job_description']}
"""
    result = extractor.invoke(prompt)
    return {"requirements": result.model_dump()}


def human_review(state: State):
    # Graph STOPS here. This value goes out to the caller.
    approved = interrupt({"requirements": state["requirements"]})
    # After resume, `approved` is what the human sent back.
    return {"requirements": approved}


def match_resume(state: State):
    reqs = JobRequirements(**state["requirements"])
    resume = ResumeProfile(**state["resume"])
    prompt = f"""Compare the candidate's resume to the job requirements.

Rules:
- Make one check for EVERY skill in must_have_skills and nice_to_have_skills.
- covered is true if the resume shows the skill directly, OR shows a technology
  that necessarily requires it (React or Node.js requires JavaScript).
  Evidence must be the full resume line that proves it.
- A merely related skill is NOT a match. Node.js does not imply Kubernetes.
- If not covered, evidence is an empty string.

REQUIREMENTS:
{reqs.model_dump_json(indent=2)}

RESUME:
{resume.model_dump_json(indent=2)}
"""
    result = matcher.invoke(prompt)
    return {"match": result.model_dump()}


builder = StateGraph(State)
builder.add_node("extract_requirements", extract_requirements)
builder.add_node("human_review", human_review)
builder.add_node("match_resume", match_resume)
builder.add_edge(START, "extract_requirements")
builder.add_edge("extract_requirements", "human_review")
builder.add_edge("human_review", "match_resume")
builder.add_edge("match_resume", END)
graph = builder.compile(checkpointer=MemorySaver())


if __name__ == "__main__":
    config = {"configurable": {"thread_id": "run-1"}}

    # PART 1: run until the STOP sign
    first = graph.invoke(
        {"job_description": JOB_DESCRIPTION, "resume": RESUME.model_dump()}, config
    )
    paused = first["__interrupt__"][0].value["requirements"]
    print("PAUSED. Extracted requirements:")
    print(paused)
    print("Next node waiting:", graph.get_state(config).next)

    # PART 2: pretend to be the human. Remove Kubernetes, then resume.
    edited = {
        **paused,
        "must_have_skills": [
            s for s in paused["must_have_skills"] if s.lower() != "kubernetes"
        ],
        #If a skill has to be added
        # "must_have_skills": paused["must_have_skills"] + ["Vue"],
    }
    print("\nHUMAN EDITED. must-haves now:", edited["must_have_skills"])

    final = graph.invoke(Command(resume=edited), config)

    print("\nFINAL MATCH:")
    for c in final["match"]["checks"]:
        mark = "YES" if c["covered"] else "NO "
        print(f"{mark}  {c['requirement']}  <-  {c['evidence']!r}")