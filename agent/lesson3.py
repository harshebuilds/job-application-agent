from pydantic import BaseModel
from langchain_ollama import ChatOllama


class Experience(BaseModel):
    title: str
    company: str
    duration: str
    highlights: list[str]


class ResumeProfile(BaseModel):
    name: str
    skills: list[str]
    experience: list[Experience]   # a list of Experience objects
    projects: list[str]
    education: list[str]


llm = ChatOllama(model="qwen3:8b", temperature=0, reasoning=False)
structured_llm = llm.with_structured_output(ResumeProfile)

resume_text = """
Name: Jane Doe,
Skills: Node.js, MongoDB, LangGraph, REST APIs, Git, Docker, AWS
Experience: 1. Frontend Developer at Tech Solutions (Jan 2020 - July 2022): Developed and maintained web applications using React and Node.js. Implemented REST APIs and integrated with MongoDB databases. Collaborated with cross-functional teams to deliver high-quality software solutions.
2. Backend Engineer at Innovative Apps (Aug 2022 - Sept 2024): Designed and implemented scalable backend systems using Node.js and MongoDB. Developed RESTful APIs and optimized database queries for performance. Led a team of junior developers and conducted code reviews to ensure best practices.
Projects: E-commerce Platform, Real-time Chat Application, Data Visualization Dashboard
"""

prompt = f"""Extract a structured profile from the resume below.

Rules:
- Copy facts exactly as written. Do NOT add skills, jobs or projects that are not in the text.
- Skills must be short names like "Node.js", "MongoDB", "LangGraph", not sentences.
- If a section is missing, return an empty list.
- highlights are short bullet points about what the person did in that role.

RESUME:
{resume_text}
"""

result = structured_llm.invoke(prompt)
print(result.model_dump_json(indent=2))