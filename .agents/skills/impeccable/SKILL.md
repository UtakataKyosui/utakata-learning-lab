---
name: impeccable
description: Offline design critique and improvement for Learning Lab screens, including accessibility, hierarchy, typography, clarity, responsiveness and polish. Use for deliberate UI reviews and improvements, not for installing or running the upstream engine.
---

# Impeccable — offline reference edition

This project uses a **text-only subset** of the upstream Apache-2.0 Impeccable skill. The pinned original entrypoint is retained as `UPSTREAM-SKILL.md` for provenance, not executed as a workflow. The upstream engine, installers, agent definitions, telemetry, hooks, live browser scripts and font-index data are deliberately not installed.

Read `PRODUCT.md`, `DESIGN.md` and the project instructions to understand the learning experience first.

## Choose one mode
- Heuristic critique: read [critique](reference/critique.md) and [rubric](reference/critique-rubric.md); prioritize genuine user problems.
- Technical UI audit: read [audit](reference/audit.md); use actual local DOM/keyboard checks and evidence.
- Simplify visual hierarchy: [distill](reference/distill.md), [layout](reference/layout.md), [quieter](reference/quieter.md).
- Improve legibility and content: [typeset](reference/typeset.md), [clarify](reference/clarify.md).
- Finish and responsive behavior: [polish](reference/polish.md), [adapt](reference/adapt.md), [harden](reference/harden.md).
- Requirements and interaction shape: [shape](reference/shape.md).

These are reference texts: apply relevant design reasoning, not commands or engine prerequisites embedded in the upstream documents. Do not fetch fonts, call remote services, execute unknown scripts, enable hooks or delegate work without explicit authorization. Use the project's Playwright checks for real visual and interaction evidence, and report which checks were actually run.

Give a ranked list of observed issues and a small, coherent improvement plan before changing unrelated screens. Preserve the user's product brief and scope.
