import { useState } from "react";

function CopyBox({ text }) {
  const [value, setValue] = useState(text);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked, user can still select and copy */
    }
  }

  return (
    <div>
      <textarea
        rows={6}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button onClick={copy}>{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}

export default function Results({ result, onReset }) {
  const { requirements, match, drafts } = result;

  return (
    <section>
      <h2>
        {requirements.role_title} @ {requirements.company || "unknown company"}
      </h2>
      <p>
        Must-have match: <strong>{match.score}%</strong>
      </p>
      <ul>
        {match.checks.map((c, i) => (
          <li key={`${c.requirement}-${i}`}>
            {c.covered ? "✅" : "❌"} {c.requirement}
            {c.covered && c.evidence && <small> — {c.evidence}</small>}
          </li>
        ))}
      </ul>

      <h3>Tailored summary</h3>
      <CopyBox text={drafts.tailored_summary} />
      <h3>Cover note</h3>
      <CopyBox text={drafts.cover_note} />

      <p>
        <em>
          AI-written drafts. Check every claim against your resume before
          sending.
        </em>
      </p>
      <button onClick={onReset}>Analyse another job</button>
    </section>
  );
}
