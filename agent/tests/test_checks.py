from checks import find_draft_issues

RESUME = {
    "skills": ["Node.js", "MongoDB"],
    "experience": [{"highlights": ["Built REST APIs", "Led a team of 3 developers"]}],
}

INNOVATIVE = {
    "skills": [],
    "experience": [{"title": "Engineer", "company": "Innovative Apps", "highlights": ["Built APIs"]}],
}


def draft(text):
    return {"tailored_summary": text, "cover_note": ""}


def test_clean_draft_has_no_issues():
    assert find_draft_issues(draft("Built REST APIs with Node.js."), RESUME, ["Kubernetes"]) == []


def test_flags_a_skill_the_candidate_lacks():
    issues = find_draft_issues(draft("Experienced with Kubernetes."), RESUME, ["Kubernetes"])
    assert any("Kubernetes" in i for i in issues)


def test_flags_an_invented_number():
    issues = find_draft_issues(draft("4 years of experience."), RESUME, [])
    assert any("4" in i for i in issues)


def test_allows_a_number_that_is_in_the_resume():
    assert find_draft_issues(draft("Led a team of 3 developers."), RESUME, []) == []


def test_flags_an_unsupported_claim_word():
    issues = find_draft_issues(draft("Delivered scalable deployments."), RESUME, [])
    assert any("scalable" in i for i in issues)

def test_employer_name_is_not_a_claim():
    assert find_draft_issues(draft("Worked at Innovative Apps."), INNOVATIVE, []) == []


def test_the_adjective_is_still_flagged_even_with_that_employer():
    issues = find_draft_issues(draft("Delivered innovative solutions at Innovative Apps."), INNOVATIVE, [])
    assert any("innovative" in i for i in issues)