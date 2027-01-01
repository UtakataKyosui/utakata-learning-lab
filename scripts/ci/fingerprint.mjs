import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const GROUPS = ["policy", "go", "types", "ael", "openspec", "model", "http", "e2e"];
const SCHEMA = 1;
const all = () => [...GROUPS];
const proseOnly = new Set([
  "README.md", "AGENTS.md", "CLAUDE.md", "PRODUCT.md", "DESIGN.md",
  "docs/ROADMAP.md", "docs/design-workflow.md", "docs/security-threat-model.md",
  "docs/ci-verification.md", "docs/shadcn-ui.md",
]);

export function isDocumentation(path) {
  return proseOnly.has(path) || path.startsWith("third_party/") ||
    path.startsWith(".agents/skills/") || path.startsWith(".claude/skills/");
}

// Start with a closed list of known boundaries. A new/unknown input invalidates ALL checks.
// Directories declared prose-only must not be used as runtime content or test fixtures.
export function affectedGroups(path) {
  if (isDocumentation(path)) return [];
  if (path.startsWith(".github/") || path.startsWith("scripts/ci/") ||
    path === "package.json" || path === ".gitignore" || path === ".node-version") return all();
  if (path.startsWith(".ael/")) return ["ael"];
  if (path.startsWith("openspec/")) return ["openspec"];
  if (path.startsWith("formal/") || path === "scripts/check-model.sh") return ["model"];
  if (path.startsWith(".harness/") || path === "scripts/bootstrap-harness.sh") return ["ael", "openspec", "model"];
  if (path === "scripts/smoke.mjs") return ["http"];
  if (path === "playwright.config.ts" || path.startsWith("tests/e2e/")) return ["types", "e2e"];
  if (path === "package-lock.json" || path === "next.config.ts" || path === "tsconfig.json" || path === "postcss.config.mjs") return ["types", "http", "e2e"];
  if (/^(go\.(mod|sum|work|work\.sum))$/.test(path) || path.startsWith("vendor/")) return ["go", "ael", "http", "e2e"];
  if (path.startsWith("app/api/") || path.startsWith("internal/")) {
    if (path.endsWith("_test.go")) return ["go", "ael"];
    if (path.endsWith(".go")) return ["go", "ael", "http", "e2e"];
    // Embed files, fixtures and newly introduced languages at API/domain boundaries.
    return all();
  }
  if (path.startsWith("app/") || path.startsWith("public/") || path.startsWith("components/ui/") || path === "lib/utils.ts" || path === "components.json") return ["types", "ael", "http", "e2e"];
  return all();
}

export function buildFingerprints(records, context) {
  const sorted = [...records].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  // A runtime symlink/submodule can reference files outside its nominal boundary.
  // Treat such a change as an unsupported topology and fail closed: all tracked inputs
  // are included in every group's hash. Project skill symlinks are explicitly doc-only.
  const broad = sorted.some(r => (r.mode === "120000" || r.mode === "160000") && !isDocumentation(r.path));
  return Object.fromEntries(GROUPS.map(group => {
    const relevant = sorted.filter(r => broad || affectedGroups(r.path).includes(group))
      .map(({ path, mode, oid }) => [path, mode, oid]);
    const input = JSON.stringify([SCHEMA, group, context, relevant]);
    return [group, createHash("sha256").update(input).digest("hex")];
  }));
}

export function indexRecords() {
  const raw = execFileSync("git", ["ls-files", "--stage", "-z"], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  return raw.split("\0").filter(Boolean).map(entry => {
    const tab = entry.indexOf("\t");
    const [mode, oid, stage] = entry.slice(0, tab).split(" ");
    if (tab < 0 || stage !== "0" || !/^[0-9a-f]{40,64}$/.test(oid)) throw Error("Incomplete or unresolved Git index");
    return { mode, oid, path: entry.slice(tab + 1) };
  });
}

// The planner does not install the application toolchains just to check cache
// hits. Execution jobs validate their actual toolchain and runner against this
// planned environment before recording a successful proof.
export function plannedContext() {
  const node = readFileSync(".node-version", "utf8").trim();
  const go = readFileSync("go.mod", "utf8").match(/^go (\d+\.\d+\.\d+)$/m)?.[1];
  if (!/^\d+\.\d+\.\d+$/.test(node) || !go) throw Error("Pin exact Node and Go versions");
  return {
    os: process.platform,
    arch: process.arch,
    node,
    go,
    runnerImage: process.env.ImageOS ?? "local",
    runnerImageVersion: process.env.ImageVersion ?? "local",
    cacheEpoch: process.env.CI_RESULT_CACHE_EPOCH ?? "v1",
  };
}

export function contextFingerprint(context) {
  return createHash("sha256").update(JSON.stringify(context)).digest("hex");
}

function output(name, value) {
  console.log(`${name}: ${value}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

function main() {
  const context = plannedContext();
  const contextKey = contextFingerprint(context);
  if (process.argv[2] === "--assert-env") {
    if (process.argv[3] !== contextKey) throw Error("Runner context changed since planning; re-run CI");
    if (process.versions.node !== context.node) throw Error("Node differs from planned version");
    if (process.argv[4] === "go") {
      const actual = execFileSync("go", ["version"], { encoding: "utf8" }).trim();
      if (!actual.startsWith(`go version go${context.go} `)) throw Error("Go differs from planned version");
    }
    console.log("Execution environment matches planned fingerprint");
    return;
  }
  const fingerprints = buildFingerprints(indexRecords(), context);
  output("context", contextKey);
  for (const [group, fingerprint] of Object.entries(fingerprints)) output(group, fingerprint);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
