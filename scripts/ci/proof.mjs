import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { GROUPS } from "./fingerprint.mjs";

export function expectedProof(group, fingerprint) {
  if (!GROUPS.includes(group) || !/^[a-f0-9]{64}$/.test(fingerprint)) throw Error("Invalid CI proof identity");
  return { schema: 1, group, fingerprint, result: "success" };
}

export function validProof(value, group, fingerprint) {
  const wanted = expectedProof(group, fingerprint);
  return value !== null && typeof value === "object" &&
    Object.entries(wanted).every(([key, expected]) => value[key] === expected);
}

export function readValidProof(file, group, fingerprint) {
  try {
    return validProof(JSON.parse(readFileSync(file, "utf8")), group, fingerprint);
  } catch {
    return false;
  }
}

export function canReuseProof(cacheHit, file, group, fingerprint, trusted = true) {
  return trusted && cacheHit === "true" && readValidProof(file, group, fingerprint);
}

function main() {
  const [command, group, fingerprint] = process.argv.slice(2);
  const wanted = expectedProof(group, fingerprint);
  if (!process.env.RUNNER_TEMP) throw Error("RUNNER_TEMP must be set");
  const file = join(process.env.RUNNER_TEMP, "learning-lab-proof", `${group}.json`);
  if (command === "clear") {
    rmSync(file, { force: true });
  } else if (command === "record") {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(wanted) + "\n", { flag: "w", mode: 0o600 });
  } else if (command === "verify") {
    // A partial match, stale marker, corrupt marker or missing cache is a miss.
    const verified = canReuseProof(process.env.CACHE_HIT, file, group, fingerprint, process.env.CI_TRUSTED_PROOF_SCOPE === "true");
    console.log(`${group}: ${verified ? "reuse verified success" : "run check (no matching successful proof)"}`);
    if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `verified=${verified}\n`, { flag: "a" });
    if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${group}: ${verified ? "✅ cached success" : "🔄 run required"}\n`, { flag: "a" });
  } else {
    throw Error("Expected clear, record, or verify");
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
