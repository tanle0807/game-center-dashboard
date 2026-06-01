# AGENTS.md

This file provides guidance to AI coding agents (OpenCode, Claude Code, Cursor, etc.) when working with code in this repository.

## Repository Overview

Admin Dashboard for GameCenter - React 18 + TypeScript + Vite admin panel.

## OpenCode Integration

OpenCode uses a **skill-driven execution model** powered by the `skill` tool and this repository's `.opencode/skills` directory.

### Core Rules

- If a task matches a skill, you MUST invoke it
- Skills are located in `.opencode/skills/<skill-name>/SKILL.md`
- Never implement directly if a skill applies
- Always follow the skill instructions exactly (do not partially apply them)

### Intent → Skill Mapping

The agent should automatically map user intent to skills:

- Feature / new functionality → `spec-driven-development`, then `incremental-implementation`, `test-driven-development`
- Planning / breakdown → `planning-and-task-breakdown`
- Bug / failure / unexpected behavior → `debugging-and-error-recovery`
- Code review → `code-review-and-quality`
- Refactoring / simplification → `code-simplification`
- API or interface design → `api-and-interface-design`
- UI work → `frontend-ui-engineering`

### Lifecycle Mapping (Implicit Commands)

OpenCode does not support slash commands like `/spec` or `/plan`.

Instead, the agent must internally follow this lifecycle:

- DEFINE → `spec-driven-development`
- PLAN → `planning-and-task-breakdown`
- BUILD → `incremental-implementation` + `test-driven-development`
- VERIFY → `debugging-and-error-recovery`
- REVIEW → `code-review-and-quality`
- SHIP → `shipping-and-launch`

### Execution Model

For every request:

1. Determine if any skill applies (even 1% chance)
2. Invoke the appropriate skill using the `skill` tool
3. Follow the skill workflow strictly
4. Only proceed to implementation after required steps (spec, plan, etc.) are complete

### Anti-Rationalization

The following thoughts are incorrect and must be ignored:

- "This is too small for a skill"
- "I can just quickly implement this"
- "I'll gather context first"

Correct behavior:

- Always check for and use skills first

This ensures OpenCode behaves similarly to Claude Code with full workflow enforcement.

## Project Context

### Tech Stack
- **Framework:** React 18 + TypeScript
- **Build:** Vite 5
- **Routing:** React Router v6
- **Data Fetching:** React Query (TanStack Query v5) + Axios
- **Styling:** TailwindCSS 3 + PostCSS
- **Auth:** JWT token in localStorage

### Project Structure
```
src/
  api/           — Axios instance with interceptors
  components/    — Reusable UI components (use shadcn/ui first)
  pages/         — Feature modules (one folder per feature)
  hooks/         — Custom React Query hooks
  types/         — TypeScript DTO/interface definitions
  lib/           — Utilities (cn() for Tailwind)
```

### Key Patterns
- API responses: `{ success: boolean; data: T; message?: string }`
- Path alias: `@/` maps to `src/`
- Component Library: **Always use shadcn/ui components first** - never build custom HTML/CSS from scratch
- Environment: `import.meta.env.VITE_*` (not `process.env`)

### Development Commands
- `npm run dev` — Start Vite dev server (http://localhost:5173)
- `npm run build` — Production build
- `npm run lint` — Run ESLint

## Orchestration: Personas, Skills, and Commands

This repo has three composable layers:

- **Skills** (`.opencode/skills/<name>/SKILL.md`) — workflows with steps and exit criteria
- **Personas** (`agents/<role>.md`) — specialist roles for targeted reviews
- **Slash commands** (`.claude/commands/*.md`) — user-facing entry points

### Available Personas
- `code-reviewer` — Senior Staff Engineer perspective
- `test-engineer` — QA Specialist perspective
- `security-auditor` — Security Engineer perspective

### Available Skills (22 lifecycle skills)
- Define: `interview-me`, `idea-refine`, `spec-driven-development`
- Plan: `planning-and-task-breakdown`
- Build: `incremental-implementation`, `context-engineering`, `source-driven-development`, `doubt-driven-development`, `frontend-ui-engineering`, `api-and-interface-design`, `test-driven-development`
- Verify: `browser-testing-with-devtools`, `debugging-and-error-recovery`
- Review: `code-review-and-quality`, `code-simplification`, `security-and-hardening`, `performance-optimization`
- Ship: `git-workflow-and-versioning`, `ci-cd-and-automation`, `deprecation-and-migration`, `documentation-and-adrs`, `shipping-and-launch`
