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
- [ ] Agent: structured output
- [ ] Agent: LangGraph flow with human approval
- [ ] FastAPI service
- [ ] Express API + MongoDB
- [ ] React frontend
- [ ] Deployment

## Decisions and lessons

(Filled in as I build.)

- Temperature 0 for extraction, because the output must be repeatable.
