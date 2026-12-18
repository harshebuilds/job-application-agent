import time

from langgraph.types import Command

from graph import build_graph
from sample_data import JOB_DESCRIPTION, RESUME

graph = build_graph()
config = {"configurable": {"thread_id": "run-1"}}

start = time.time()
first = graph.invoke(
    {"job_description": JOB_DESCRIPTION, "resume": RESUME.model_dump()}, config
)
paused = first["__interrupt__"][0].value["requirements"]
print("PAUSED:", paused)

final = graph.invoke(Command(resume=paused), config)

print("\nSUMMARY:\n", final["drafts"]["tailored_summary"])
print("\nCOVER NOTE:\n", final["drafts"]["cover_note"])
print(f"\n{time.time() - start:.0f}s")
print("draft attempts:", final["draft_attempts"], "| issues:", final["draft_issues"] or "none")