from typing import TypedDict

from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import interrupt

from llm import get_llm
from schemas import Drafts, JobRequirements, MatchResult, ResumeProfile


class State(TypedDict, total=False):
    job_description: str
    resume: dict
    requirements: dict
    match: dict
    drafts: dict


def build_graph():
    llm = get_llm()
    extractor = llm.with_structured_output(JobRequirements)
    matcher = llm.with_structured_output(MatchResult)
    drafter = llm.with_structured_output(Drafts)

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
        return {"requirements": extractor.invoke(prompt).model_dump()}

    def human_review(state: State):
        approved = interrupt({"requirements": state["requirements"]})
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
- Treat different spellings and common abbreviations of the same technology as the
  same skill (nodejs = Node.js, JS = JavaScript, k8s = Kubernetes, Postgres = PostgreSQL).

REQUIREMENTS:
{reqs.model_dump_json(indent=2)}

RESUME:
{resume.model_dump_json(indent=2)}
"""
        return {"match": matcher.invoke(prompt).model_dump()}

    def draft(state: State):
        reqs = JobRequirements(**state["requirements"])
        resume = ResumeProfile(**state["resume"])
        match = MatchResult(**state["match"])
        covered = [c.requirement for c in match.checks if c.covered]
        gaps = [c.requirement for c in match.checks if not c.covered]
        prompt = f"""Write two things for this job application.

1. tailored_summary: 3-4 sentences, a resume summary aimed at this role.
2. cover_note: under 150 words, friendly and professional.

Rules:
- Use ONLY facts from the resume below. Do not invent employers, years or skills.
- Do not state a number of years or any other number unless it is written in the resume.
- Do not say HOW a skill was used (deployment, scaling, CI/CD, testing) unless a resume line says so.
  Skills listed only in the skills list may be named, nothing more.
- Do not add generic claims like "clean code", "best practices", "passionate", "proven track record".
- Emphasise these covered skills: {covered}
- NEVER claim these skills, the candidate does not have them: {gaps}
- Do not mention the gaps at all.

ROLE: {reqs.role_title} at {reqs.company}

RESUME:
{resume.model_dump_json(indent=2)}
"""
        return {"drafts": drafter.invoke(prompt).model_dump()}

    builder = StateGraph(State)
    builder.add_node("extract_requirements", extract_requirements)
    builder.add_node("human_review", human_review)
    builder.add_node("match_resume", match_resume)
    builder.add_node("draft", draft)
    builder.add_edge(START, "extract_requirements")
    builder.add_edge("extract_requirements", "human_review")
    builder.add_edge("human_review", "match_resume")
    builder.add_edge("match_resume", "draft")
    builder.add_edge("draft", END)
    return builder.compile(checkpointer=MemorySaver())