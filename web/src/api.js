const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

// Fallback if localStorage is blocked (private mode, etc.)
const memoryId = crypto.randomUUID();

function getOwnerId() {
  try {
    let id = localStorage.getItem("owner_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("owner_id", id);
    }
    return id;
  } catch {
    return memoryId;
  }
}

export async function api(method, path, body) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-owner-id": getOwnerId(),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Cannot reach the server. It may be waking up, try again in a minute.",
    );
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}
