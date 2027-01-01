import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { GROUPS, affectedGroups, buildFingerprints } from "./fingerprint.mjs";
import { canReuseProof, expectedProof, readValidProof, validProof } from "./proof.mjs";

const context = { node: "24.24.0", go: "1.27.5", runnerImageVersion: "1", cacheEpoch: "v1" };
const rec = (path, oid = "a".repeat(40), mode = "100644") => ({ path, oid, mode });
const base = [
  rec("README.md"), rec("app/page.tsx"), rec("app/api/diagnosis/route.go"),
  rec("app/api/diagnosis/route_test.go"), rec("internal/diagnosis/diagnosis.go"),
  rec("formal/attempts/Attempt.tla"), rec("openspec/specs/diagnosis/spec.md"),
  rec("tests/e2e/diagnosis.spec.ts"), rec("package-lock.json"),
  rec(".github/workflows/ci.yml"), rec(".ael/architecture.k"),
];
const diff = (before, after, ctx = context) => {
  const a = buildFingerprints(before, context);
  const b = buildFingerprints(after, ctx);
  return GROUPS.filter(group => a[group] !== b[group]);
};
const change = path => base.map(r => r.path === path ? rec(path, "b".repeat(40), r.mode) : r);

test("identical inputs and known documentation do not invalidate a successful check", () => {
  assert.deepEqual(diff(base, [...base].reverse()), []);
  assert.deepEqual(diff(base, change("README.md")), []);
  assert.deepEqual(diff(base, [...base, rec(".agents/skills/example/SKILL.md")]), []);
  assert.deepEqual(diff(base, [...base, rec(".claude/skills/example", "b".repeat(40), "120000")]), []);
});
test("changed Go domain invalidates Go, AEL, HTTP, browser but not unrelated checks", () => {
  assert.deepEqual(diff(base, change("internal/diagnosis/diagnosis.go")), ["go","ael","http","e2e"]);
  assert.deepEqual(diff(base, change("app/api/diagnosis/route_test.go")), ["go", "ael"]);
});
test("UI, isolated E2E, model and spec files trigger their own groups", () => {
  assert.deepEqual(diff(base, change("app/page.tsx")), ["types","ael","http","e2e"]);
  assert.deepEqual(diff(base, change("tests/e2e/diagnosis.spec.ts")), ["types","e2e"]);
  assert.deepEqual(diff(base, change("formal/attempts/Attempt.tla")), ["model"]);
  assert.deepEqual(diff(base, change("openspec/specs/diagnosis/spec.md")), ["openspec"]);
  assert.deepEqual(diff(base, change(".ael/architecture.k")), ["ael"]);
});
test("dependency changes, global CI policy, unknown new inputs and removals invalidate conservatively", () => {
  assert.deepEqual(diff(base, change("package-lock.json")), ["types","http","e2e"]);
  assert.deepEqual(diff(base, change(".github/workflows/ci.yml")), GROUPS);
  assert.deepEqual(diff(base, [...base, rec("unknown-config.json")]), GROUPS);
  assert.deepEqual(diff(base, base.filter(r => r.path !== "app/page.tsx")), ["types","ael","http","e2e"]);
  assert.deepEqual(diff(base, [...base, rec("app/alias.ts", "a".repeat(40), "120000")]), GROUPS);
  assert.deepEqual(diff(base, base, { ...context, go: "1.27.6" }), GROUPS);
  assert.deepEqual(diff(base, base, { ...context, cacheEpoch: "v2" }), GROUPS);
  assert.deepEqual(affectedGroups("docs/new-runtime-data.md"), GROUPS);
  assert.deepEqual(affectedGroups("components/ui/button.tsx"), ["types","ael","http","e2e"]);
  assert.deepEqual(affectedGroups("postcss.config.mjs"), ["types","http","e2e"]);
  assert.deepEqual(affectedGroups("CLAUDE.md"), []);
});
test("cache proof accepts only a matching successful identity, rejects invalid/absent proofs", () => {
  const fingerprint = "a".repeat(64);
  const value = expectedProof("go", fingerprint);
  assert.equal(validProof(value, "go", fingerprint), true);
  assert.equal(validProof({ ...value, result: "failure" }, "go", fingerprint), false);
  assert.equal(validProof({ ...value, schema: 0 }, "go", fingerprint), false);
  assert.equal(validProof(value, "go", "b".repeat(64)), false);
  assert.equal(validProof(value, "e2e", fingerprint), false);
  const temp = mkdtempSync(join(tmpdir(), "ci-proof-test-"));
  try {
    const file = join(temp, "proof.json");
    assert.equal(readValidProof(file, "go", fingerprint), false);
    writeFileSync(file, "{broken");
    assert.equal(readValidProof(file, "go", fingerprint), false);
    writeFileSync(file, JSON.stringify(value));
    assert.equal(readValidProof(file, "go", fingerprint), true);
    assert.equal(canReuseProof("true", file, "go", fingerprint), true);
    assert.equal(canReuseProof("false", file, "go", fingerprint), false);
    assert.equal(canReuseProof("", file, "go", fingerprint), false);
    assert.equal(canReuseProof("true", file, "go", fingerprint, false), false);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("job plan schedules only misses, gate rejects unexpected skip and failure", async () => {
  const { planJobs, verifyGate } = await import("./plan.mjs");
  const allHit = Object.fromEntries(GROUPS.map(g => [g, "true"]));
  assert.deepEqual(planJobs(allHit), {
    unit_matrix: '["none"]', unit_required: false, build_required: false, http_required: false, e2e_required: false,
  });
  const onlyModel = planJobs({ ...allHit, model: "false" });
  assert.equal(onlyModel.unit_matrix, '["model"]');
  assert.equal(onlyModel.build_required, false);
  const onlyBrowser = planJobs({ ...allHit, e2e: "" });
  assert.equal(onlyBrowser.unit_required, false);
  assert.equal(onlyBrowser.build_required, true);
  assert.equal(onlyBrowser.http_required, false);
  assert.equal(onlyBrowser.e2e_required, true);
  const flags = { check: "false", build: "true", http: "false", e2e: "true" };
  const results = { check: "skipped", build: "success", http: "skipped", e2e: "success" };
  assert.equal(verifyGate("success", results, flags), true);
  assert.equal(verifyGate("success", { ...results, e2e: "skipped" }, flags), false);
  assert.equal(verifyGate("success", { ...results, e2e: "failure" }, flags), false);
  assert.equal(verifyGate("cancelled", results, flags), false);
  assert.equal(verifyGate("success", results, { ...flags, build: "" }), false);
});
