---
name: plan-product
description: >-
  **ORCHESTRATOR SKILL** — Creates and maintains Model v2 product definitions, Ubiquitous Language glossaries, domain concepts, feature guides, actor use cases, and phased development plans.
  Use this skill when the user asks to "plan this product", "define the product", "write product requirements", "draft a PRD", "create a product roadmap", "define a domain concept", "capture a macro-flow", "plan a feature", "create feature guide", "document a use case", "map actor workflows", "sequence development plan", "order delivery steps", or "upgrade planning docs".
  INVOKES: scripts/init/init.mjs, scripts/migration/migrate.mjs, scripts/validation/validate-docs.mjs.
  DO NOT USE FOR: implementing source code, editing repo files directly, technical slice planning / code review / debugging (dev-delivery), coding standards (dev-standards), learnings (dev-learnings), PR/release shipping (dev-ship), or plugin authoring (plugin-builder).
---

# Plan Product

> [!IMPORTANT] Scope Directive
> Unified facade for Model v2 product planning (`docs/product.md`, `docs/GLOSSARY.md`, `docs/concepts/`, `docs/features/`, `docs/plans/development-plan.md`), dispatching to `references/workflow-*.md`, [`references/guide-configuration-and-paths.md`](references/guide-configuration-and-paths.md), and `scripts/` ([`init.mjs`](scripts/init/init.mjs), [`migrate.mjs`](scripts/migration/migrate.mjs), [`validate-docs.mjs`](scripts/validation/validate-docs.mjs)). Does NOT own source implementation/debugging/PR review (`dev-delivery`), coding/CodeGraph standards (`dev-standards`), learnings (`dev-learnings`), PR/release shipping (`dev-ship`), or plugin authoring (`plugin-builder`).

## Canonical Numbering Contract (v2)

| Pattern | Canonical Name | Scope | Path |
| :--- | :--- | :--- | :--- |
| **`C-nn`** (`C-01`) | Concept ID | Domain model or cross-feature macro-flow (`kind: domain-model \| flow`) | `docs/concepts/c-nn-short-slug.md` |
| **`F-gg.nn`** (`F-01.02`) | Feature ID | Feature group `gg` (`00` = Foundation) + sequential feature `nn` | `docs/features/f-gg.nn/feature.md` |
| **`UC-gg.nn.uu`** (`UC-01.02.01`) | Use Case ID | Actor workflow `uu` under parent `F-gg.nn` | `docs/features/f-gg.nn/uc-gg.nn.uu-short-slug.md` |
| **`DP-pp.ss`** (`DP-01.03`) | Development Plan Step ID | Delivery phase `pp` + ordered step `ss` targeting `UC-gg.nn.uu` or `F-gg.nn` | `docs/plans/development-plan.md` |

## Command Fast-Paths & Triage Matrix

Dispatch immediately by slash command or user intent (default broad/ambiguous requests like `"help me plan my app"` to `workflow-product.md`):

| User Intent / Command | Target Workflow | Runbook |
| :--- | :--- | :--- |
| `/plan-product`, define product, audience, glossary, feature inventory, tech context | Product Discovery & Inventory | [`references/workflow-product.md`](references/workflow-product.md) |
| `/plan-concept`, define domain model or cross-feature macro-flow (`C-nn`) | Concept & Macro-Flow Spec | [`references/workflow-concept.md`](references/workflow-concept.md) |
| `/plan-feature`, define or split a feature, boundaries, acceptance checks (`F-gg.nn`) | Feature Specification | [`references/workflow-feature.md`](references/workflow-feature.md) |
| `/plan-use-case`, map actor workflow, entry route, failures, process tree (`UC-gg.nn.uu`) | Use Case Specification | [`references/workflow-use-case.md`](references/workflow-use-case.md) |
| `/plan-development`, sequence delivery steps (`DP-pp.ss`), `- Verify:` checkpoints | Development Plan Sequencing | [`references/workflow-development-plan.md`](references/workflow-development-plan.md) |
| `/plan-maintain`, upgrade legacy v1 / `docs/roadmap.md` to v2, repair references | Maintenance & Upgrade | [`references/workflow-maintain.md`](references/workflow-maintain.md) |

## Core Operating Invariants

1. **Zero-Footprint Config, Templates & Telemetry**: Layer `plugin_root` defaults -> `user_home` -> optional opt-in `repo_root` override with opt-in telemetry (`telemetry.enabled: false` default) per [`references/guide-configuration-and-paths.md`](references/guide-configuration-and-paths.md). Never create `.nyssa-ai/plan-product/` or `usage/` unless explicitly requested.
2. **Deterministic Bootstrap & Validation**: Bootstrap missing core `docs/` files with `node "<skill-dir>/scripts/init/init.mjs"` (pass `--unit <apps/...|tools/...>` for monorepos). Validate after edits with `node "<skill-dir>/scripts/validation/validate-docs.mjs"`.
3. **Strict Model v2 Only**: Never operate in dual v1/v2 mode. If `.plan-product/`, `config.version < 2`, `docs/roadmap.md`, `R-pp.ss`/`R-NNN`, or `F-Nxx`/`UC-nnn` paths exist, stop and dispatch to [`references/workflow-maintain.md`](references/workflow-maintain.md) to run `node "<skill-dir>/scripts/migration/migrate.mjs"`.
4. **Preserve User Content**: Merge by section heading (`Merge-by-Heading Preservation`) and keep unmatched sections/notes. Files matching their resolved template byte-for-byte (`Template-Only Detection`) may be initialized without confirmation.
5. **Non-Technical Feature & Use-Case Language**: Write `product.md`, `features.md`, `feature.md`, and `uc-*.md` in plain user-outcome language. Use canonical Title Case action/safeguard feature titles (e.g., `Update Tasks & Projects without Overwriting Personal Notes`); ban plumbing jargon (*Surgical*, *Ingestion*, *Storage*, *Syndication* — *Canonical* is permitted), 1–2 word stubs, and `"Allow users to..."` phrasing. Reserve tech context for `tech-stack.md` and technical delivery decisions for `development-plan.md`.
6. **Ubiquitous Language (`docs/GLOSSARY.md`)**: Read `paths.glossary` before drafting so concepts, features, actors, and plan steps use canonical terms and avoid banned synonyms (`ARCH-NAME`).
7. **Interview, Autonomous Unblock & No Skill-Leak**: Follow Interactive confirmation, Autonomous `Zero-Guessing Sufficiency Gate` (`status: blocked` + `## Open Questions & Blockers`), and Public-Repo No Skill-Leak rules in [`references/guide-configuration-and-paths.md`](references/guide-configuration-and-paths.md).

## Bundled References & Assets

- **Config, 5-Root, Scripts & Modes**: [`references/guide-configuration-and-paths.md`](references/guide-configuration-and-paths.md)
- **Defaults & Schema**: [`assets/config.json`](assets/config.json), [`assets/schema.json`](assets/schema.json)
- **Templates**: [`product.md`](assets/templates/product.md), [`glossary.md`](assets/templates/glossary.md), [`features.md`](assets/templates/features.md), [`tech-stack.md`](assets/templates/tech-stack.md), [`concept.md`](assets/templates/concept.md), [`feature.md`](assets/templates/feature.md), [`use-case.md`](assets/templates/use-case.md), [`development-plan.md`](assets/templates/development-plan.md)

## Examples

- **Bootstrap & validate docs**: Run `node "<skill-dir>/scripts/init/init.mjs"` then `node "<skill-dir>/scripts/validation/validate-docs.mjs"` from `repo_root`.
- **Migrate legacy Model v1 / `roadmap.md`**: Run `node "<skill-dir>/scripts/migration/migrate.mjs"` from `repo_root`, then reconcile via [`references/workflow-maintain.md`](references/workflow-maintain.md).

## Troubleshooting

- **Legacy v1 or `docs/roadmap.md` detected**: Halt planning writes and run `migrate.mjs` via [`references/workflow-maintain.md`](references/workflow-maintain.md) before authoring new Model v2 docs.
- **Unresolved `status: blocked` document**: Interview directly against `## Open Questions & Blockers`, transition to `status: planned` once confirmed, and remove the resolved blockers section.

## Verification

- [ ] Resolved config/templates zero-footprint (`plugin_root` -> `user_home` -> optional `repo_root`) and read templates immediately before writing.
- [ ] Confirmed candidate docs with user (or satisfied Zero-Guessing Sufficiency Gate in autonomous mode, clearing resolved `## Open Questions & Blockers`).
- [ ] Verified canonical feature naming (zero banned plumbing jargon, stubs, or user-story phrasing) and zero leaked tech/skill paths.
- [ ] Ran `node "<skill-dir>/scripts/validation/validate-docs.mjs"`, verified relative links, preserved user sections, and completed the target workflow's `## Verification Checklist`.
- [ ] Reported all created or updated paths to the user.
