import { fromLines, toLines } from "../lib/lines";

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
    <div>
      <label htmlFor="name">Name</label>
      <input id="name" value={form.name} onChange={set("name")} />

      <label htmlFor="skills">Skills (one per line)</label>
      <textarea
        id="skills"
        rows={6}
        value={form.skills_text}
        onChange={set("skills_text")}
      />

      <h3>Experience</h3>
      {form.experience.map((job, i) => (
        <fieldset key={i}>
          <legend>Job {i + 1}</legend>
          <label>Title</label>
          <input
            value={job.title}
            onChange={(e) => setJob(i, "title", e.target.value)}
          />
          <label>Company</label>
          <input
            value={job.company}
            onChange={(e) => setJob(i, "company", e.target.value)}
          />
          <label>Duration</label>
          <input
            value={job.duration}
            onChange={(e) => setJob(i, "duration", e.target.value)}
          />
          <label>What you did (one point per line)</label>
          <textarea
            rows={4}
            value={job.highlights_text}
            onChange={(e) => setJob(i, "highlights_text", e.target.value)}
          />
          <button onClick={() => removeJob(i)}>Remove this job</button>
        </fieldset>
      ))}
      <button onClick={addJob}>Add a job</button>

      <label htmlFor="projects">Projects (one per line)</label>
      <textarea
        id="projects"
        rows={3}
        value={form.projects_text}
        onChange={set("projects_text")}
      />

      <label htmlFor="education">Education (one per line)</label>
      <textarea
        id="education"
        rows={2}
        value={form.education_text}
        onChange={set("education_text")}
      />
    </div>
  );
}
