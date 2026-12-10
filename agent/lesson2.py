from pydantic import BaseModel, Field
from langchain_ollama import ChatOllama


class JobRequirements(BaseModel):
    role_title: str = Field(description="Job title only, without the company name")
    company: str = Field(description="Company name, or empty string if not stated")
    must_have_skills: list[str] = Field(description="Short skill names, not sentences")
    nice_to_have_skills: list[str] = Field(description="Short skill names, not sentences")


llm = ChatOllama(model="qwen3:8b", temperature=0, reasoning=False)
structured_llm = llm.with_structured_output(JobRequirements)

job_description = """
Backend Engineer at Acme Corp.
You will build REST APIs with Node.js and MongoDB.
Required: 2+ years of JavaScript, experience with REST APIs, Git.
Nice to have: Docker, AWS, experience with LLM applications.
"""

prompt = f"""Extract the hiring requirements from the job description below.

Rules:
- role_title is the job title only. Put the company in the company field.
- Skills must be short names like "JavaScript", "REST APIs", "Git".
  Do not write sentences. Put years of experience in no skill field.
- must_have_skills are required skills. nice_to_have_skills are optional ones.
- Only use what the text says. Do not invent skills.

JOB DESCRIPTION:
{job_description}
"""

result = structured_llm.invoke(prompt)
print(result)