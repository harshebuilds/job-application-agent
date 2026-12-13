const API = "http://localhost:4000/api";
const OWNER = "test-owner-12345678";

async function call(method, path, body, owner = OWNER) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", "x-owner-id": owner },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok)
    throw new Error(
      `${method} ${path} -> ${res.status} ${JSON.stringify(data)}`,
    );
  return data;
}

const jd =
  "Full Stack Developer at Acme Corp. Required: JavaScript, React, REST APIs, Kubernetes. Nice to have: Docker, AWS.";

console.log("1. default resume?", (await call("GET", "/resume")).is_default);

const first = await call("POST", "/runs", { job_description: jd });
console.log("2. paused:", first.status, "| application:", first.application_id);

const final = await call("POST", `/runs/${first.thread_id}/resume`, {
  requirements: first.requirements,
});
console.log("3. completed:", final.status);
console.log(
  "   match:",
  final.match.checks.map(
    (c) => `${c.covered ? "YES" : "NO "} ${c.requirement}`,
  ),
);

const list = await call("GET", "/applications");
console.log(
  "4. list:",
  list.map((a) => `${a.role_title} @ ${a.company} [${a.status}]`),
);

const patched = await call("PATCH", `/applications/${first.application_id}`, {
  status: "applied",
});
console.log("5. status now:", patched.status);

try {
  await call(
    "GET",
    `/applications/${first.application_id}`,
    undefined,
    "someone-else-9999",
  );
} catch (e) {
  console.log("6. other owner blocked:", e.message);
}

try {
  await call("PATCH", `/applications/${first.application_id}`, {
    status: "banana",
  });
} catch (e) {
  console.log("7. bad status:", e.message);
}

// Comment this out first if you want to look at the data in Atlas.
// await call("DELETE", `/applications/${first.application_id}`);
// console.log("8. deleted");
