from typing import TypedDict
from langgraph.graph import StateGraph, START, END


class State(TypedDict, total=False):
    job_description: str
    skills: list[str]
    report: str


def extract(state: State):
    words = ["python", "node", "react"]
    found = [w for w in words if w in state["job_description"].lower()]
    return {"skills": found, "job_description": "changed"}


def make_report(state: State):
    return {"report": f"Found {len(state['skills'])} skills: {', '.join(state['skills'])}"}

def shout(state: State):
    return {"report": state["report"].upper()}


builder = StateGraph(State)
builder.add_node("extract", extract)
builder.add_node("make_report", make_report)
builder.add_edge(START, "extract")
builder.add_edge("extract", "make_report")
builder.add_node("shout", shout)
builder.add_edge("make_report", "shout")
builder.add_edge("shout", END)
graph = builder.compile()

result = graph.invoke({"job_description": "We need Node and React experience"})
print(result)

print("--- step by step ---")
for step in graph.stream({"job_description": "We need Python"}):
    print(step)
print(graph.get_graph().draw_ascii())