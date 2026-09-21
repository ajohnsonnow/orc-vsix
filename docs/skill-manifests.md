# Agent skill manifests (one source, many surfaces)

ORC's agent workflow is authored once, at
[`skills/orc-agent/SKILL.md`](../skills/orc-agent/SKILL.md), and
[`scripts/emit-skill-manifests.mjs`](../scripts/emit-skill-manifests.mjs)
emits it as a parallel `skill-manifest.json` into each agent surface
this extension sits beside:

- `.claude-plugin/skill-manifest.json`
- `.codex-plugin/skill-manifest.json`
- `.gemini/commands/skill-manifest.json`
- `.opencode/skill-manifest.json`
- `.agents/plugins/skill-manifest.json`

so whichever coding agent a contributor is using can discover what ORC
ships without reading extension source. Every emitted manifest carries
a `version` field (read from `package.json` at emit time) so a
consumer can tell which build a manifest came from.

## Running it

```bash
node scripts/emit-skill-manifests.mjs
```

The emitter is plain Node (no new dependencies), reads every
`skills/*/SKILL.md`, and is idempotent — the same source produces
byte-identical output on every run (no timestamps, deterministic
ordering). It is **not** wired into `npm run compile`,
`vscode:prepublish`, `prepare`, or any other lifecycle script; it's a
standalone dev-time convenience you run manually after editing
`skills/`.

## Adding a skill

1. Create `skills/<id>/SKILL.md` with a frontmatter block containing
   `name:` and `description:` (see `skills/orc-agent/SKILL.md` for
   the shape).
2. Run `node scripts/emit-skill-manifests.mjs`.
3. Commit the source file and the regenerated manifests together.

## Supply-chain caution

Each additional per-surface directory is a place a coding agent will
look for instructions and trust what it finds — that's the point of
the feature, and also its risk. More manifests means more
third-party-skill surface to vet: apply the same npm-grade scrutiny
(review before trusting, verify provenance, don't blindly sync from an
upstream you haven't read) to _each_ surface individually, not just to
the single authored source in `skills/`. A manifest that looks
additive in one surface's directory is still executable-adjacent
instructions in whichever agent reads that directory.

This pattern is modeled on
[addyosmani/agent-skills](https://github.com/addyosmani/agent-skills)
(MIT), which ships the same workflows in parallel per-surface
directories.
