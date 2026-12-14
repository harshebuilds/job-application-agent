import { useEffect, useState } from "react";
import { api } from "./api";

const PATHS = ["/health", "/health/agent", "/health/db", "/resume"];

export default function App() {
  const [checks, setChecks] = useState(null);

  useEffect(() => {
    async function run() {
      const results = await Promise.allSettled(PATHS.map((p) => api("GET", p)));
      setChecks(
        PATHS.map((path, i) => ({
          path,
          ok: results[i].status === "fulfilled",
          detail:
            results[i].status === "fulfilled"
              ? results[i].value
              : results[i].reason.message,
        })),
      );
    }
    run();
  }, []);

  const resume = checks?.find((c) => c.path === "/resume" && c.ok)?.detail;

  return (
    <main
      style={{ maxWidth: 640, margin: "2rem auto", fontFamily: "system-ui" }}
    >
      <h1>Job Application Assistant</h1>
      <h2>Connection check</h2>
      {checks === null ? (
        <p>Checking...</p>
      ) : (
        <ul>
          {checks.map((c) => (
            <li key={c.path}>
              {c.ok ? "✅" : "❌"} {c.path}
              {!c.ok && <small> ({c.detail})</small>}
            </li>
          ))}
        </ul>
      )}
      {resume && (
        <p>
          Resume: {resume.profile.name} (
          {resume.is_default ? "sample" : "yours"})
        </p>
      )}
    </main>
  );
}
