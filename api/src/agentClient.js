import { config } from "./config.js";
import { HttpError } from "./utils.js";

export async function callAgent(path, { method = "POST", body } = {}) {
  let res;
  try {
    res = await fetch(`${config.agentUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.agentApiKey,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(180_000), // LLM calls are slow
    });
  } catch {
    throw new HttpError(503, "Agent service is unreachable or timed out");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 404)
      throw new HttpError(404, data.detail || "Not found");
    throw new HttpError(502, "Agent service returned an error");
  }
  return data;
}
