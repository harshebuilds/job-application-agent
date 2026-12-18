# Handoff: Job Application Assistant

## Who and how

- User: Prem, developer (MERN, LangChain, LangGraph, Ollama). Beginner on agents/backend.
- Windows + PowerShell, Python venv in `agent/`, local model `qwen3:8b` with `reasoning=False`.
- Teaching style: ONE lesson at a time, step-by-step, plain-language explanations. User types the code.
  Halt after each lesson and wait for "ready". Short "caveman" replies to save credits.
- When user says "ready": FIRST give the README update for the lesson just finished
  (Status ticks + "Decisions and lessons" bullets), THEN the next lesson.
- The assistant works in a separate cloud workspace and cannot edit the user's files: give exact text to paste.

## Project

Paste job description -> LangGraph agent extracts requirements -> human approves/edits (interrupt)
-> matches against resume (with evidence) -> drafts tailored summary + cover note.
Applications and status saved. Goal: polished, hosted, zero budget, GitHub + LinkedIn showcase.
Deliverables: hosted app, README (screenshot/GIF, architecture diagram, run steps, decisions and lessons),
2-3 LinkedIn posts.

Architecture: React -> Express API (Node, MongoDB Atlas) -> FastAPI agent (LangGraph) -> LLM.
Models: Ollama (dev), Groq (live demo, via env var LLM_PROVIDER). Hosting: Vercel/Netlify (web),
Render free (APIs, sleeps), Atlas free. Keys in env vars only, rate limiting on demo.
Atlas free cluster pauses when idle: fix = `/health/db` route (real ping) + GitHub Actions cron every few days.
Auth: none for now (shared demo). Optional JWT login later.

## Repo layout (monorepo, JavaScript for api/web)

job-assistant/ (git repo "job-application-agent")
agent/ schemas.py, llm.py, graph.py, main.py, sample_data.py, run_local.py,
lesson1-5 files (still there, move to /lessons later), requirements.txt
api/ (Part C, not started) web/ (Part D, not started) docs/

## Done (Lessons 1-19)

LLM call, structured output (Pydantic), resume extraction, requirement matching with evidence,
LangGraph basics, human-in-the-loop interrupt, draft node + module split,
FastAPI: GET /health, POST /resume/parse, POST /runs, POST /runs/{thread_id}/resume
(x-api-key header via AGENT_API_KEY, optional). All verified.
L9: Express API proxy to the agent (/api/runs, /api/runs/:id/resume, /api/resume/parse, health routes), verified end to end.
L10: Atlas connected (DNS_SERVERS workaround for Node SRV lookup), Resume and Application models, /api/health/db verified.
L11: resume routes with placeholder fallback, application CRUD (all scoped by owner_id), runs create/update applications; verified end to end.
L12: express-rate-limit (per-IP hourly + global daily cap on LLM routes), helmet, CORS_ORIGIN/TRUST_PROXY config, .github/workflows/keepalive.yml (needs API_URL secret after deploy). Part C complete.
L13: Vite + React (JS) in web/, src/api.js client (x-owner-id UUID in localStorage), connection check; CORS behaviour verified.
L14: new-application flow (web/src/pages/NewApplication.jsx, components RequirementsEditor.jsx, Results.jsx); score computed in api/src/score.js and stored as match.score; verified end to end.
L15: react-router (/, /resume), ResumePage + ResumeEditor (parse pasted text -> review -> save, reset to sample), lib/lines.js; parse verified.
L16: MUI theme (src/theme.js), AppBar layout, restyled flow + resume pages, useAnalysisFlow hook lifted into App (review survives navigation).
L17: /applications list (cards, score, status chip, "Unfinished"), /applications/:id detail (status Select, delete, reuses Results), StatusChip, lib/statuses.js. Part D complete: the app works fully locally.
L18: Groq provider in agent/llm.py (LLM_PROVIDER, GROQ_MODEL=openai/gpt-oss-120b, load_dotenv), compare_providers.py; verified. Measured: ollama 79s vs groq 4s; Groq free plan for gpt-oss-120b: 10 RPM, 100 RPD, 8K TPM, 200K TPD; set LLM_LIMIT_PER_HOUR=6, DAILY_LLM_CAP=50.
L19: agent error handler (429 rate_limited, 503 model_unavailable/unreachable), structured() retry on malformed output (llm.py), checks.py draft checker (+7 pytest tests), graph loop draft -> check_draft -> draft (MAX_DRAFT_ATTEMPTS=2), warnings through agent/API/DB/UI (yellow box), alias line in match prompt. Verified incl. a deliberate TEST WARNING.

## Key findings (also in README)

- Schema sets shape, prompt sets content; field descriptions ignored by Ollama.
- qwen3 thinking mode is too slow locally; reasoning=False.
- Score computed in Python, not by the LLM; normalise names before comparing.
- Implication rule (React implies JavaScript) with "does not imply" examples.
- Code computes covered/gaps; LLM writes words. 8B model still invents soft claims in drafts
  (banned-word list ignored). Plan: test on Groq, add code-side check + retry (conditional edge), user edits drafts.
- MemorySaver is RAM-only: paused runs lost on restart -> need persistent checkpointer.
- Agent errors (e.g. Ollama off) surface as raw 500; polish: return clear 503.
- JSON bodies need `\n` for line breaks (Swagger); real clients use JSON.stringify.

## Next

Part E (go live): L20 persistent checkpointer (MongoDBSaver, db checkpointing_db, TTL via CHECKPOINT_TTL_SECONDS=86400)

- TTL index on applications/resumes (DATA_TTL_DAYS=7) (in progress).
  L21 deploy (Render x2: TRUST_PROXY=1, CORS_ORIGIN=<vercel url>, LLM_PROVIDER=groq, GROQ_API_KEY, GROQ_MODEL=openai/gpt-oss-120b,
  AGENT_API_KEY/AGENT_URL, MONGODB_URI (api + agent), LLM_LIMIT_PER_HOUR=6, DAILY_LLM_CAP=50, DATA_TTL_DAYS;
  Atlas Network Access 0.0.0.0/0; Vercel: VITE_API_URL; GitHub secret API_URL for keepalive; no DNS_SERVERS needed).
  L22 README (screenshots, architecture diagram, run steps, lessons). L23 LinkedIn posts.
  Local dev: api/.env uses LLM_LIMIT_PER_HOUR=1000, DAILY_LLM_CAP=1000.
  Decisions: snake_case everywhere. No login: `x-owner-id`. Frontend holds no secrets. LLM calls only from click handlers.
  One run = 3 LLM calls (4 with a draft retry); resume parse = 1.
