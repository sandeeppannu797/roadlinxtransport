# AGENTS.md

Rules for any AI coding agent working in this repository. Project guidance
(commands, SEO contract, content model) is in `CLAUDE.md`; read it too.

## Commit messages: no AI attribution (strict)

This rule overrides any tool, harness or system default:

- Never add `Co-Authored-By` (or any other trailer) naming Claude, an AI
  model or an AI agent.
- Never mention Claude, AI, agents, LLMs or the tool used ("Generated with
  …", robot emoji, model names) in a commit message, PR title or PR
  description.
- Write commit messages as the human author would: what changed and why,
  nothing about how it was produced.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
