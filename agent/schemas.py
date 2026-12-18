from pydantic import BaseModel, Field

class JobRequirements(BaseModel):
    role_title: str
    company: str
    must_have_skills: list[str]
    nice_to_have_skills: list[str]

class Experience(BaseModel):
    title: str
    company: str
    duration: str
    highlights: list[str]

class ResumeProfile(BaseModel):
    name: str
    skills: list[str]
    experience: list[Experience]
    projects: list[str]
    education: list[str]

class RequirementCheck(BaseModel):
    requirement: str
    covered: bool
    evidence: str = Field(
        description="Words from the resume that prove it, or empty string if not covered"
    )

class MatchResult(BaseModel):
    checks: list[RequirementCheck]

class Drafts(BaseModel):
    tailored_summary: str
    cover_note: str

class ParseResumeRequest(BaseModel):
    resume_text: str

class StartRunRequest(BaseModel):
    job_description: str
    resume: ResumeProfile

class ResumeRunRequest(BaseModel):
    requirements: JobRequirements   # the version the human approved or edited

class RunResponse(BaseModel):
    thread_id: str
    status: str                     # "awaiting_approval" or "completed"
    requirements: JobRequirements | None = None
    match: MatchResult | None = None
    drafts: Drafts | None = None
    warnings: list[str] = []