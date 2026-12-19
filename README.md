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
- [x] Agent: requirement matching
- [x] Agent: LangGraph basics (state, nodes, edges)
- [x] Agent: LangGraph flow with human approval
- [x] Agent: draft node, split into modules
- [x] FastAPI service
- [x] Express API proxying to the agent
- [x] MongoDB Atlas connection and models
- [x] Express API: resume and application routes
- [x] API protection: rate limits, security headers, keepalive workflow (written; tested after deployment)
- [x] React app setup: API client and anonymous owner id
- [x] React: new-application flow with human approval step
- [x] React: resume page (paste and parse, edit, save, reset to sample)
- [x] React: MUI theme and restyled pages
- [x] React: applications list, detail page, status changes, delete
- [x] Hosted model: Groq provider, switchable by environment variable
- [x] Agent hardening: friendly errors, output retries, draft checker loop
- [x] Persistent runs: MongoDB checkpointer and self-cleaning demo data
- [ ] Deployment

## Run the agent locally

```bash
cd agent
python -m venv .venv
.venv\Scripts\Activate.ps1        # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
ollama pull qwen3:8b              # Ollama must be running
uvicorn main:app --reload         # docs at http://localhost:8000/docs
```

## Run the API locally

```bash
cd api
npm install
cp .env.example .env              # then edit values
npm run dev                       # http://localhost:4000/api/health
```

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
- **Matching returns evidence, not just yes/no.** Every "covered" must quote the resume text that proves it. Easy to spot invention, and the UI can show why.
- **Score is computed in Python, not by the LLM.** Models are bad at arithmetic and give different numbers each run. The model decides covered/not, code does the maths.
- **Strict matching undercounted.** React did not count as JavaScript. Fix: allow clear implications (React requires JavaScript) plus "does not imply" examples (Node.js does not imply Kubernetes). Tested with Express, TypeScript, Vue: all correctly NO.
- **Never compare model output to my own data by exact string.** The model changed "TypeScript" casing. Normalise with `.strip().lower()` first.
- **LangGraph = shared state + nodes + edges.** A node is a plain function that returns only the keys it changed. LangGraph merges that patch into the state.
- **`graph.get_graph().draw_ascii()` draws the flow as text.** Handy for the README architecture section.
- **Human-in-the-loop uses `interrupt()` plus a checkpointer.** The graph pauses after extraction, the user edits the requirements, and the resumed run matches against the edited list, not the model's original.
- **A paused run is found by its `thread_id`.** Resuming with a different id starts a fresh, empty run and crashes. The API must store the id from the first call and send it back on the second.
- **Code before `interrupt()` re-runs on resume**, so it must have no side effects (no saving, no sending).
- **Small local models invent plausible details in drafts even when told not to.** On qwen3:8b, hard facts held (skills the candidate lacks never appeared), but soft claims leaked ("deployment", "infrastructure management"), and an explicit banned-words list was ignored. Mitigations: test a larger hosted model, add a code-side check with retry, and always let the user edit the draft.
- **Code decides the facts, the LLM writes the words.** The draft prompt gets `covered` and `gaps` lists computed in Python, so the model never decides what the candidate has.
- **Small local models invent plausible details in drafts even when told not to.** On qwen3:8b, hard facts held (skills the candidate lacks never appeared), but soft claims leaked ("deployment", "infrastructure management"), and an explicit banned-words list was ignored. Mitigations: test a larger hosted model, add a code-side check with retry, and always let the user edit the draft.
- **One file, one job.** `schemas.py` (data shapes), `llm.py` (which model), `graph.py` (the flow). The model is chosen by an environment variable, so the live demo can swap to Groq without code changes.
- **Paused runs are lost when the agent restarts.** The checkpointer (`MemorySaver`) lives in RAM, and a restart returns 404 for any saved `thread_id`. A persistent checkpointer is needed because the free host sleeps and restarts.
- **FastAPI validates requests with the same Pydantic classes** used for the LLM output. Bad input gets a 422 before any code runs.
- **FastAPI generates a test UI at `/docs`** from the code, so endpoints can be tried without extra tools.
- **Errors from a dependency show up as a raw 500.** With Ollama off, the agent returned a generic 500 with a long traceback. The cause is on the last lines of the traceback. Later the API should return a clear 503.
- **Express is the only public door.** The agent URL and its secret key live in the API's environment, so the frontend can never call the agent directly.
- **Validate at the edge.** Express checks required fields and size limits before spending a slow LLM call, so a bad request costs nothing.
- **Translate upstream errors.** Agent unreachable → 503, unknown paused run → 404, any other agent failure → 502. The client never sees a raw traceback.
- **Express 5 forwards errors from async handlers on its own,** so no try/catch wrapper is needed.
- **One contract end to end.** The API keeps the agent's snake_case field names, so no translation layer sits between them.
- **`mongodb+srv://` needs a DNS SRV lookup, and Node can fail it even when the OS resolves it fine** (`querySrv ECONNREFUSED` while `nslookup` works). Node uses its own resolver for SRV. Fix: set public DNS servers for Node in dev (`DNS_SERVERS`), or use Atlas's standard non-SRV connection string. Not needed on the hosted server.
- **Atlas connection errors tell you which layer failed.** `bad auth` = wrong credentials (fast, explicit). `Could not connect to any servers` after a timeout = IP not allowed in Network Access. Setting `serverSelectionTimeoutMS` makes the second fail in 10 seconds instead of hanging.
- **Anonymous per-browser `owner_id` plus a placeholder resume.** Visitors can try the demo instantly with a sample resume, and anything they save is scoped to their own id, so strangers never see each other's applications.
- **Mongoose schemas enforce what MongoDB doesn't.** An invalid status (`banana`) is rejected by the `enum` before it reaches the database.
- **Results that are always read together are embedded in the application document** (requirements, match, drafts), not stored in separate collections.
- **Never commit connection strings.** The real URI lives only in `.env`, and `.env.example` holds placeholders.
- **Every query is scoped by `owner_id`.** Filtering by `_id` alone would let anyone who guesses an id read or delete another visitor's application. A wrong owner gets the same 404 as a missing item.
- **Express decides which resume the agent sees.** The client never sends a resume with a run, so a browser can't feed the agent someone else's data, and ownership of a run is checked before any LLM time is spent.
- **An application is created when the run pauses and completed when it finishes.** A user who walks away at the approval step still has a `draft` with the extracted requirements.
- **Two layers of rate limiting.** A per-IP hourly limit stops one person hammering the LLM routes, and a global daily cap stops many IPs together from using up the free Groq quota. Limits run before validation, so even invalid requests cost the caller.
- **Behind a proxy, `trust proxy` must match the number of proxies you control.** Off, every visitor shares one rate-limit bucket. Set too high (or `true`), a forged `X-Forwarded-For` header lets an attacker dodge the limit.
- **Free tiers sleep.** Render stops after ~15 min idle, and Atlas can pause an unused cluster. A scheduled GitHub Actions job calls `/api/health/db` twice a week to wake the API and make a real database call.
- **CORS is not rate limiting.** It only restricts browsers, so scripts ignore it. The limits do the real protecting.
- **Frontend env vars are public.** Vite bakes `VITE_*` values into the JavaScript the browser downloads, so only the public API URL goes there. Keys (Groq, agent secret) live only in the backends.
- **The API URL is set per host at build time.** Locally it comes from `web/.env`; on Vercel it's a project setting. Changing it needs a redeploy. If it's missing, the site falls back to `localhost` on the visitor's own machine and fails.
- **Requests that spend LLM quota start only from click handlers, never from `useEffect`.** React's StrictMode runs effects twice in development.
- **The UI steps mirror the agent's states.** `input → running → review → finishing → done` match the graph: `POST /runs` runs until `interrupt()`, and `POST /runs/:id/resume` continues with the user's edited requirements. Only one step renders at a time, so a user can't approve before extraction finishes or start two runs.
- **The match score is computed in the API from the matcher's output, not by the LLM.** It's the share of must-have skills covered, and a skill the model skipped counts as not covered.
- **Form state and data state are different things.** A textarea that re-parses its content on every keystroke eats the user's newlines. The form keeps raw text, and the cleaned arrays are built only on Approve.
- **Vite only parses JSX in `.jsx` files.** Components live in `.jsx`, plain modules in `.js`.
- **Known gap:** reloading mid-review loses the screen (the state lives in React), though the draft application stays saved.
- **LLM output is reviewed by a human before anything is saved.** Both the extracted job requirements and the parsed resume are shown in editable form first. Only the user's explicit Save or Approve writes data.
- **Page state is lost when you navigate away.** A page component's state dies when the router unmounts it, so an in-progress review disappeared on tab switch. Fix: lift the flow state above the router.
- **Skill matching is an LLM judgment, not string comparison,** so `nodejs` matches `Node.js`. Only the scoring step uses exact (case-insensitive) comparison, and it only compares job-side names. Abbreviations are the risk, so the prompt lists examples (JS = JavaScript, k8s = Kubernetes).
- **The demo says plainly that stored data isn't private.** Saved resumes sit on the server under an anonymous id.
- **Lifting state up keeps an in-progress review alive across pages.** The flow state lives in a custom hook (`useAnalysisFlow`) called in `App`, above the router, so switching tabs doesn't unmount it. Pages receive it as props and only draw it.
- **Logic and presentation are separated.** The hook has no UI and the page has no API calls, so restyling needed no logic changes.
- **UI libraries drop shortcuts between versions.** In the MUI version used here, layout props like `justifyContent` belong in `sx`, and only `direction` and `spacing` are real `Stack` props. Elements like `<legend>` only work inside their intended parent (`<fieldset>`).
- **Status is never shown by colour alone.** Chips carry text ("Covered", "Gap"), so the meaning doesn't depend on seeing the colour.
- **The saved application has the same shape as a fresh result,** so the detail page reuses the results component unchanged.
- **The anonymous `owner_id` is the only credential.** Anyone holding it can read and change that data. That's acceptable for a no-login demo, which is why the UI says stored data isn't private.
- **Abandoned runs show as "Unfinished".** A run stopped at the approval step is saved as a draft with no match, and the list says so instead of hiding it.
- **The server validates status values too,** even though the dropdown only offers valid ones. The frontend can be bypassed, the API can't.
- **One function chooses the model.** `get_llm()` reads `LLM_PROVIDER`, so the graph, prompts and API are identical for local Ollama and hosted Groq. Switching is an environment change, not a code change.
- **Hosted model: ~20x faster, same reasoning quality, drafts still leak.** On the same job and resume, a 3-call analysis took 79s locally (qwen3:8b) and 4s on Groq (gpt-oss-120b). Extraction and matching gave identical results, but drafts from both contained unsupported claims ("scalable deployments", "proven ability"). A bigger model reduced them (6 flagged words down to 3) without removing them.
- **Pick hosted models from your own account's model list, not the docs.** The docs listed a Llama model my key couldn't use. The API's `supported_features` field (e.g. `structured_outputs`) says what a model can do.
- **Free-tier limits drive the demo's design.** On `openai/gpt-oss-120b` the free plan allows 10 requests/min, 100/day, 8K tokens/min and 200K/day. One analysis is 3 model calls, so about 33 analyses a day for all visitors combined. The app has a per-IP hourly limit, a global daily cap, and a "run it locally" message when the cap is hit.
- **Keys live only in `.env` and host settings.** `.env` is gitignored and `.env.example` holds placeholders.
- **The draft checker had two blind spots I found by testing it.** It searched the whole resume as JSON, so JSON keys and employer names counted as "support" for claim words. Fix: only skills, highlights, projects and education count as support, and employer names and job titles are removed from the draft before scanning. Fixing one blind spot can create a false alarm (flagging a real employer name), so each change gets a test.
- **Provider failures become clear messages.** The agent classifies rate limits (429), bad keys or unreachable models (503) and unexpected errors, and Express passes the first two through as readable text. Anything unexpected stays a generic 502, so internals never leak.
- **Retry only malformed output, never rate limits.** A retry on a format error is cheap and usually works. A retry on a 429 would burn the quota.
- **Three layers against invented claims: prompt, code check, human review.** A deterministic checker scans each draft for skills the candidate lacks, numbers not in the resume, and unsupported claim words. If it finds problems, a conditional edge sends the graph back to `draft` with the problems listed, capped at 2 attempts. Leftover issues are shown to the user as warnings, not hidden.
- **Testing the checker found two blind spots:** JSON keys and employer names counted as "support" for claim words. Fixing one can create a false alarm (flagging a real employer name), so every change got a test. The checker is pure functions, so the tests need no model.
- **The checker has limits.** It can't catch claims that aren't on its word list, or paraphrased inventions. A local 8B model often repeats flagged words on the retry. That's why the user review layer stays.
- **A retry costs quota.** A draft retry makes a run 4 model calls instead of 3.
- **Paused runs live in MongoDB, not RAM.** A run waiting for the user's approval is a checkpoint. With the in-memory saver, a restart or a Render sleep lost it. With `MongoDBSaver`, any process can resume any thread. Without `MONGODB_URI` the agent falls back to `MemorySaver`, so local dev needs no database.
- **The demo cleans up after itself.** Three layers: finished runs delete their own checkpoints (`delete_thread`, best-effort), checkpoints expire after 1 day (the saver's TTL index on `created_at`), and visitor data (resumes, applications) expires after 7 days (a TTL index on `updated_at`). Gotcha: changing a TTL value later means dropping the old index, because Mongo won't change `expireAfterSeconds` on an existing index.
- **A run is about 8–11 checkpoint documents.** One per graph step. That is normal, and it is why the TTL matters on a 512 MB free cluster.
- **State that survives navigation can go stale.** The flow state lives in `App`, so after an application was deleted, "New application" still showed its finished result. I fixed it with an `onDeleted` callback. The deeper fix is one source of truth: results shown only by the detail page, loaded from the server.
