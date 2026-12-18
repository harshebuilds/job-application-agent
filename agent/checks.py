import json
import re

CLAIM_WORDS = [
    "deploy", "scalable", "robust", "seamless", "proven", "high-quality",
    "streamline", "infrastructure", "ci/cd", "best practices", "passionate",
    "innovative",
]


def _claims_text(resume: dict) -> str:
    """Text that actually supports claims: skills, highlights, projects, education.
    Employer names, titles and JSON keys don't count as support."""
    parts = list(resume.get("skills", [])) + list(resume.get("projects", []))
    parts += list(resume.get("education", []))
    for job in resume.get("experience", []):
        parts += job.get("highlights", [])
    return " ".join(parts).lower()


def find_draft_issues(drafts: dict, resume: dict, gaps: list[str]) -> list[str]:
    text = f"{drafts['tailored_summary']} {drafts['cover_note']}".lower()
    resume_text = json.dumps(resume).lower()
    claims_text = _claims_text(resume)
    issues = []

    # Employer names and job titles are facts, not claims: ignore them in the claim-word scan.
    scan_text = text
    for job in resume.get("experience", []):
        for name in (job.get("company", ""), job.get("title", "")):
            if name:
                scan_text = scan_text.replace(name.lower(), " ")

    # 1. Skills the candidate lacks must not appear.
    for skill in gaps:
        pattern = rf"(?<![a-z0-9]){re.escape(skill.lower())}(?![a-z0-9])"
        if re.search(pattern, text):
            issues.append(f"mentions '{skill}', which the candidate does not have")

    # 2. Numbers (years, counts) must come from the resume.
    for number in sorted(set(re.findall(r"\d+", text))):
        if number not in resume_text:
            issues.append(f"uses the number {number}, which is not in the resume")

    # 3. Claim words must be backed by what the resume says the person did.
    for word in CLAIM_WORDS:
        if word in scan_text and word not in claims_text:
            issues.append(f"uses '{word}', which the resume does not support")

    return issues