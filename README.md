# Job Application Assistant

Paste a job description. An AI agent extracts the requirements, you approve or
edit them, then it compares them to your resume and drafts a tailored summary
and cover note. Applications and their status are saved.

> Work in progress. Built from scratch as a learning project.

## Stack (planned)

- Frontend: React
- API: Node + Express + MongoDB
- Agent: Python + FastAPI + LangGraph
- Models: local Ollama for development, Groq for the live demo

## Status

- [x] Agent: first LLM call
- [x] Agent: structured output
- [x] Agent: resume extraction
- [ ] Agent: requirement matching
- [ ] Agent: LangGraph flow with human approval
- [ ] FastAPI service
- [ ] Express API + MongoDB
- [ ] React frontend
- [ ] Deployment

## Decisions and lessons

- **Structured output.** Pydantic schemas turn LLM text into real, validated objects, so the rest of the app works with data instead of paragraphs.
- **The schema sets the shape, the prompt sets the content.** With local models via Ollama, field descriptions may be ignored, so extraction rules and format examples go in the prompt itself.
- **Every piece of info needs a field.** The model put the company name into `role_title` until I added a separate `company` field.
- **Temperature 0 for extraction**, because the output must be repeatable.
- **Qwen3 "thinking" mode is too slow for simple extraction locally** (a run took ~30 min on a partly-CPU setup). Disabling it (`reasoning=False`) made the same task take seconds.
- **Resume extraction needs a "do not invent" rule.** A made-up skill on a job application is the worst failure, so the prompt says to copy facts exactly, and I check outputs against the source text.
- **Temperature 0 gave identical output across repeated runs** on the same resume. That's close to deterministic, but not guaranteed across hardware or providers.
- **Missing sections return empty lists, not invented data.** Removing Education from a test resume gave `[]`, which confirmed that the "do not invent" prompt rule works. Resume parsing takes under a minute locally on a partly-CPU setup; hosted models will be much faster.
- **Matching has to read the experience highlights, not just the skills list.** In my test resume, React appeared in a job's highlights but not in the Skills line, so a skills-only comparison would wrongly report it as a gap.
