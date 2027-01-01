import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const UNIT_GROUPS = ["policy", "go", "types", "ael", "openspec", "model"];

export function planJobs(proofs) {
  const checks = UNIT_GROUPS.filter(group => proofs[group] !== "true");
  const http = proofs.http !== "true";
  const e2e = proofs.e2e !== "true";
  return {
    unit_matrix: JSON.stringify(checks.length ? checks : ["none"]),
    unit_required: checks.length > 0,
    build_required: http || e2e,
    http_required: http,
    e2e_required: e2e,
  };
}

export function verifyGate(planResult, results, required) {
  if (planResult !== "success") return false;
  return ["check", "build", "http", "e2e"].every(key => {
    const flag = required[key];
    if (flag !== "true" && flag !== "false") return false;
    return results[key] === (flag === "true" ? "success" : "skipped");
  });
}

function main() {
  if (process.argv[2] === "gate") {
    const required = Object.fromEntries(["check", "build", "http", "e2e"]
      .map(key => [key, process.env[`REQUIRED_${key.toUpperCase()}`]]));
    const results = Object.fromEntries(["check", "build", "http", "e2e"]
      .map(key => [key, process.env[`RESULT_${key.toUpperCase()}`]]));
    console.log(JSON.stringify({ plan: process.env.RESULT_PLAN, required, results }));
    if (!verifyGate(process.env.RESULT_PLAN, results, required)) {
      throw Error("Missing, failed, cancelled, or unexpectedly skipped required verification");
    }
    return;
  }
  const proofs = Object.fromEntries([...UNIT_GROUPS, "http", "e2e"].map(group => [group, process.env[`PROOF_${group.toUpperCase()}`]]));
  for (const [key, value] of Object.entries(planJobs(proofs))) {
    console.log(`${key}=${value}`);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
