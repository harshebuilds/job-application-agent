import { fromLines, toLines } from "../lib/lines";
import { Stack, TextField, Typography, Button, Paper } from "@mui/material";

const emptyJob = { title: "", company: "", duration: "", highlights_text: "" };

// API data -> form state
export function toResumeForm(profile) {
  return {
    name: profile.name || "",
    skills_text: toLines(profile.skills || []),
    projects_text: toLines(profile.projects || []),
    education_text: toLines(profile.education || []),
    experience: (profile.experience || []).map((e) => ({
      title: e.title || "",
      company: e.company || "",
      duration: e.duration || "",
      highlights_text: toLines(e.highlights || []),
    })),
  };
}

// form state -> API data
export function fromResumeForm(form) {
  return {
    name: form.name.trim(),
    skills: fromLines(form.skills_text),
    projects: fromLines(form.projects_text),
    education: fromLines(form.education_text),
    experience: form.experience
      .filter((e) => e.title.trim() || e.company.trim())
      .map((e) => ({
        title: e.title.trim(),
        company: e.company.trim(),
        duration: e.duration.trim(),
        highlights: fromLines(e.highlights_text),
      })),
  };
}

export default function ResumeEditor({ form, onChange }) {
  const set = (key) => (e) => onChange({ ...form, [key]: e.target.value });

  const setJob = (index, key, value) =>
    onChange({
      ...form,
      experience: form.experience.map((job, i) =>
        i === index ? { ...job, [key]: value } : job,
      ),
    });

  const addJob = () =>
    onChange({ ...form, experience: [...form.experience, { ...emptyJob }] });
  const removeJob = (index) =>
    onChange({
      ...form,
      experience: form.experience.filter((_, i) => i !== index),
    });

  return (
    <Stack spacing={2}>
      <TextField
        label="Name"
        fullWidth
        value={form.name}
        onChange={set("name")}
      />
      <TextField
        label="Skills (one per line)"
        multiline
        minRows={6}
        fullWidth
        value={form.skills_text}
        onChange={set("skills_text")}
      />

      <Typography variant="h6" sx={{ pt: 1 }}>
        Experience
      </Typography>

      {form.experience.map((job, i) => (
        <Paper variant="outlined" sx={{ p: 2 }} key={i}>
          <Stack spacing={2}>
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Job {i + 1}
              </Typography>
              <Button size="small" color="error" onClick={() => removeJob(i)}>
                Remove
              </Button>
            </Stack>
            <TextField
              label="Title"
              fullWidth
              value={job.title}
              onChange={(e) => setJob(i, "title", e.target.value)}
            />
            <TextField
              label="Company"
              fullWidth
              value={job.company}
              onChange={(e) => setJob(i, "company", e.target.value)}
            />
            <TextField
              label="Duration"
              fullWidth
              value={job.duration}
              onChange={(e) => setJob(i, "duration", e.target.value)}
            />
            <TextField
              label="What you did (one point per line)"
              multiline
              minRows={4}
              fullWidth
              value={job.highlights_text}
              onChange={(e) => setJob(i, "highlights_text", e.target.value)}
            />
          </Stack>
        </Paper>
      ))}

      <Button
        variant="outlined"
        onClick={addJob}
        sx={{ alignSelf: "flex-start" }}
      >
        Add a job
      </Button>

      <TextField
        label="Projects (one per line)"
        multiline
        minRows={3}
        fullWidth
        value={form.projects_text}
        onChange={set("projects_text")}
      />
      <TextField
        label="Education (one per line)"
        multiline
        minRows={2}
        fullWidth
        value={form.education_text}
        onChange={set("education_text")}
      />
    </Stack>
  );
}
