const norm = (s) => s.trim().toLowerCase();

// Share of must-have skills the resume covers. Code does the maths, not the LLM.
export function computeScore(requirements, match) {
  const must = new Set(requirements.must_have_skills.map(norm));
  const covered = match.checks.filter(
    (c) => must.has(norm(c.requirement)) && c.covered,
  ).length;
  return must.size ? Math.round((100 * covered) / must.size) : 0;
}
