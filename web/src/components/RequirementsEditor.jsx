const toLines = (arr) => arr.join("\n");
const fromLines = (text) => [
  ...new Set(
    text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];

// API data -> form state (skills become plain text, one per line)
export function toForm(requirements) {
  return {
    role_title: requirements.role_title,
    company: requirements.company,
    must_text: toLines(requirements.must_have_skills),
    nice_text: toLines(requirements.nice_to_have_skills),
  };
}

// form state -> API data (what we send back on approve)
export function fromForm(form) {
  return {
    role_title: form.role_title.trim(),
    company: form.company.trim(),
    must_have_skills: fromLines(form.must_text),
    nice_to_have_skills: fromLines(form.nice_text),
  };
}

export default function RequirementsEditor({ form, onChange }) {
  const set = (key) => (e) => onChange({ ...form, [key]: e.target.value });

  return (
    <div>
      <label htmlFor="role">Role title</label>
      <input id="role" value={form.role_title} onChange={set("role_title")} />

      <label htmlFor="company">Company</label>
      <input id="company" value={form.company} onChange={set("company")} />

      <label htmlFor="must">Must-have skills (one per line)</label>
      <textarea
        id="must"
        rows={6}
        value={form.must_text}
        onChange={set("must_text")}
      />

      <label htmlFor="nice">Nice-to-have skills (one per line)</label>
      <textarea
        id="nice"
        rows={4}
        value={form.nice_text}
        onChange={set("nice_text")}
      />
    </div>
  );
}
