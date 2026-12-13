const API = "http://localhost:4000/api";

async function post(path, body) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(data)}`);
  return data;
}

const resume = {
  name: "Jane Doe",
  skills: ["Node.js", "MongoDB", "REST APIs", "Docker", "AWS"],
  experience: [
    {
      title: "Frontend Developer",
      company: "Tech Solutions",
      duration: "Jan 2020 - July 2022",
      highlights: ["Developed web applications using React and Node.js"],
    },
  ],
  projects: [],
  education: [],
};

const first = await post("/runs", {
  job_description:
    "Full Stack Developer at Acme Corp. Required: JavaScript, React, REST APIs, Kubernetes. Nice to have: Docker, AWS.",
  resume,
});
console.log("STATUS:", first.status, "| thread:", first.thread_id);
console.log("REQUIREMENTS:", first.requirements);

// Pretend the user approved without edits
const final = await post(`/runs/${first.thread_id}/resume`, {
  requirements: first.requirements,
});
console.log("STATUS:", final.status);
console.log(
  "MATCH:",
  final.match.checks.map(
    (c) => `${c.covered ? "YES" : "NO "} ${c.requirement}`,
  ),
);
console.log("SUMMARY:", final.drafts.tailored_summary);
