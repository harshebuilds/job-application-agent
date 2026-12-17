import { useState } from "react";
import { api } from "../api";
import { fromForm, toForm } from "../components/RequirementsEditor";

export function useAnalysisFlow() {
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
  const canApprove = Boolean(
    requirements &&
    requirements.role_title &&
    requirements.must_have_skills.length +
      requirements.nice_to_have_skills.length >
      0,
  );

  return {
    step,
    jobDescription,
    setJobDescription,
    form,
    setForm,
    result,
    error,
    canApprove,
    analyse,
    approve,
    reset,
  };
}
