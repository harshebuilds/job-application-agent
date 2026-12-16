import { useState } from "react";
import { api } from "../api";
import RequirementsEditor, {
  fromForm,
  toForm,
} from "../components/RequirementsEditor";
import Results from "../components/Results";

export default function NewApplication() {
  const [step, setStep] = useState("input"); // input | running | review | finishing | done
  const [jobDescription, setJobDescription] = useState("");
  const [threadId, setThreadId] = useState(null);
  const [form, setForm] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function analyse() {
    setError("");
    setStep("running");
    try {
      const data = await api("POST", "/runs", {
        job_description: jobDescription,
      });
      setThreadId(data.thread_id);
      setForm(toForm(data.requirements));
      setStep("review");
    } catch (err) {
      setError(err.message);
      setStep("input");
    }
  }

  async function approve() {
    setError("");
    setStep("finishing");
    try {
      const data = await api("POST", `/runs/${threadId}/resume`, {
        requirements: fromForm(form),
      });
      setResult(data);
      setStep("done");
    } catch (err) {
      setError(err.message);
      setStep("review");
    }
  }

  function reset() {
    setStep("input");
    setJobDescription("");
    setThreadId(null);
    setForm(null);
    setResult(null);
    setError("");
  }

  const requirements = form && fromForm(form);
  const canApprove =
    requirements &&
    requirements.role_title &&
    requirements.must_have_skills.length +
      requirements.nice_to_have_skills.length >
      0;

  return (
    <div>
      {error && <p className="error">{error}</p>}

      {step === "input" && (
        <div>
          <label htmlFor="jd">Paste the job description</label>
          <textarea
            id="jd"
            rows={12}
            maxLength={10000}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          <small>{jobDescription.length} / 10000</small>
          <div>
            <button onClick={analyse} disabled={!jobDescription.trim()}>
              Analyse
            </button>
          </div>
        </div>
      )}

      {step === "running" && (
        <p>
          Reading the job description… this can take a minute on the free
          server.
        </p>
      )}

      {step === "review" && (
        <div>
          <h2>Check what the agent found</h2>
          <p>
            Fix anything wrong. Your edited list is what your resume gets
            compared against.
          </p>
          <RequirementsEditor form={form} onChange={setForm} />
          <button onClick={approve} disabled={!canApprove}>
            Approve and continue
          </button>
          <button onClick={reset}>Start over</button>
        </div>
      )}

      {step === "finishing" && (
        <p>Comparing with your resume and writing drafts… about a minute.</p>
      )}

      {step === "done" && <Results result={result} onReset={reset} />}
    </div>
  );
}
