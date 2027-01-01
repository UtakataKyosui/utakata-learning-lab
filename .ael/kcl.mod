[package]
name = "utakata_learning_lab"
edition = "v0.13.3"
version = "0.1.0"

[dependencies]
ael = { path = ".gen/ael" }
packs = { path = ".gen/packs" }

[ael]
# Repository-relative globs excluded from source indexing.
ignore = ["**/node_modules/**", "**/.next/**", ".agents/**", ".claude/**", ".harness/**", "openspec/**", "docs/**", "formal/**", "third_party/**", "scripts/**", "next.config.ts", "postcss.config.mjs", "components.json", "next-env.d.ts", "tests/**", ".github/**", "playwright.config.ts", "playwright-report/**", "test-results/**"]
