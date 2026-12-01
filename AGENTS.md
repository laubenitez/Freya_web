<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Skill-gated agent workflow

Only delegate visual frontend work to an agent after loading the `frontend-design` skill in the current session. Only delegate Three.js models, shaders, or motion work after loading the `three-skills` skill.

These are prerequisites, not optional suggestions: do not invoke an agent for either scope without its matching skill, and do not replace a missing skill with a generic agent or a guessed workflow. If the required skill is unavailable, stop that delegated task and ask the user to make it available.

Keep the scopes separate:

- `frontend-design`: page composition, visual system, responsive layout, and accessible UI.
- `three-skills`: Three.js scene setup, 3D product models, and scroll-linked animation.

Preserve the palette and type references in this project: ruby `#7E0F0D`, merlot `#3D0011`, pink `#FFBEC5`, cream `#FFF4EB`, and Bodoni Moda as the closest current Google Fonts substitute for Rosita.

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
