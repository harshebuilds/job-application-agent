const API = "http://localhost:4000/api";

for (let i = 1; i <= 4; i++) {
  const res = await fetch(`${API}/runs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-owner-id": "limit-test-1234",
    },
    body: "{}",
  });
  console.log(i, res.status, JSON.stringify(await res.json()));
}
