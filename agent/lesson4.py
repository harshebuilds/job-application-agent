from langchain_ollama import ChatOllama
from schemas import (
    Experience,
    JobRequirements,
    MatchResult,
    ResumeProfile,
)

requirements = JobRequirements(
    role_title="Full Stack Developer",
    company="Acme Corp",
    must_have_skills=["Express", "Typescript", "Vue", "JavaScript", "React", "REST APIs", "Kubernetes"],
    nice_to_have_skills=["Docker", "AWS", "Rust"],
)

resume = ResumeProfile(
    name="Jane Doe",
    skills=["Node.js", "MongoDB", "LangGraph", "REST APIs", "Git", "Docker", "AWS"],
    experience=[
        Experience(
            title="Frontend Developer",
            company="Tech Solutions",
            duration="Jan 2020 - July 2022",
            highlights=[
                "Developed and maintained web applications using React and Node.js",
                "Implemented REST APIs and integrated with MongoDB databases",
            ],
        ),
        Experience(
            title="Backend Engineer",
            company="Innovative Apps",
            duration="Aug 2022 - Sept 2024",
            highlights=[
                "Designed and implemented scalable backend systems using Node.js and MongoDB",
                "Led a team of junior developers and conducted code reviews",
            ],
        ),
    ],
    projects=["E-commerce Platform", "Real-time Chat Application"],
    education=["BSc Computer Science, University of Technology (2016 - 2020)"],
)

llm = ChatOllama(model="qwen3:8b", temperature=0, reasoning=False)
matcher = llm.with_structured_output(MatchResult)

prompt = f"""Compare the candidate's resume to the job requirements.

Rules:
- Make one check for EVERY skill in must_have_skills and nice_to_have_skills.
- covered is true if the resume shows the skill directly, OR shows a technology
  that necessarily requires it. Examples: React or Node.js requires JavaScript;
  Express requires Node.js. In that case the evidence must be the words that
  imply it.
- A merely related skill is NOT a match. Node.js does not imply Kubernetes,
  and AWS does not imply Docker.
- evidence should be the full resume line that proves it, not just the skill name. If not covered, evidence is an empty string.
- A different skill is not a match. Do not guess.

REQUIREMENTS:
{requirements.model_dump_json(indent=2)}

RESUME:
{resume.model_dump_json(indent=2)}
"""

result = matcher.invoke(prompt)

for check in result.checks:
    mark = "YES" if check.covered else "NO "
    print(f"{mark}  {check.requirement}  <-  {check.evidence!r}")

# Score in plain Python: share of must-haves covered
must = set(requirements.must_have_skills)
must = {s.strip().lower() for s in requirements.must_have_skills}
must_checks = [c for c in result.checks if c.requirement.strip().lower() in must]
covered = sum(1 for c in must_checks if c.covered)
expected = len(requirements.must_have_skills) + len(requirements.nice_to_have_skills)
if len(result.checks) != expected:
    print(f"WARNING: expected {expected} checks, got {len(result.checks)}")

score = round(100 * covered / len(must)) if must else 0
print(f"\nMust-have score: {covered}/{len(must)} = {score}%")