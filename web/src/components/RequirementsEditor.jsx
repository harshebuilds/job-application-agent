import { toLines, fromLines } from "../lib/lines.js";
import { Stack, TextField } from "@mui/material";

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
    <Stack spacing={2}>
      <TextField
        label="Role title"
        fullWidth
        value={form.role_title}
        onChange={set("role_title")}
      />
      <TextField
        label="Company"
        fullWidth
        value={form.company}
        onChange={set("company")}
      />
      <TextField
        label="Must-have skills (one per line)"
        multiline
        minRows={4}
        fullWidth
        value={form.must_text}
        onChange={set("must_text")}
      />
      <TextField
        label="Nice-to-have skills (one per line)"
        multiline
        minRows={3}
        fullWidth
        value={form.nice_text}
        onChange={set("nice_text")}
      />
    </Stack>
  );
}
