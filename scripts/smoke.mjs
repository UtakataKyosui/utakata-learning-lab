import assert from "node:assert/strict";

const base = process.env.TEST_ORIGIN ?? "http://localhost:3000";
let loaded = false;
for (let i = 0; i < 30; i++) {
  try {
    const res = await fetch(base, {signal: AbortSignal.timeout(1000)});
    if (res.ok) {loaded = true; break;}
  } catch {}
  await new Promise(resolve => setTimeout(resolve, 1000));
}
assert(loaded, "Next.js could not start");
const q = await fetch(base + "/api/diagnosis", {signal: AbortSignal.timeout(10000)});
assert.equal(q.status, 200);
const questions = await q.json();
assert.equal(questions.length, 3);
assert(!("correctIndex" in questions[0]));
const grade = await fetch(base + "/api/diagnosis", {
  method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:"db-atomicity",answer:1}),signal:AbortSignal.timeout(10000)
});
assert.equal(grade.status, 200);
assert.equal((await grade.json()).correct,true);
const invalid = await fetch(base + "/api/diagnosis", {
  method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:"db-atomicity"}),signal:AbortSignal.timeout(10000)
});
assert.equal(invalid.status,400);
console.log("Production HTTP smoke: page, Go GET, POST, invalid POST passed");
