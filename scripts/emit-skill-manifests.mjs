#!/usr/bin/env node
// emit-skill-manifests.mjs — read skills/*/SKILL.md (single authored source)
// and emit parallel per-surface skill manifests, one per agent surface this
// extension sits beside, each carrying the package version so a consumer can
// tell which build a manifest came from. Idempotent: same input -> same
// bytes on every run (no timestamps, deterministic ordering).
import {
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  statSync,
} from "node:fs";
import { join } from "node:path";

const cwd = process.cwd();
const skillsDir = join(cwd, "skills");

const SURFACES = [
  ".claude-plugin",
  ".codex-plugin",
  join(".gemini", "commands"),
  ".opencode",
  join(".agents", "plugins"),
];

function parseSkillFile(id, file) {
  const raw = readFileSync(file, "utf8");
  if (!raw.startsWith("---")) {
    throw new Error(`${file}: missing frontmatter`);
  }
  const end = raw.indexOf("---", 3);
  if (end === -1) {
    throw new Error(`${file}: unclosed frontmatter`);
  }
  const frontmatter = raw.slice(3, end);
  const nameMatch = /^name:\s*(.+)$/m.exec(frontmatter);
  const descMatch = /^description:\s*(.+)$/m.exec(frontmatter);
  if (!nameMatch || !descMatch) {
    throw new Error(`${file}: frontmatter missing name/description`);
  }
  return {
    id,
    name: nameMatch[1].trim(),
    description: descMatch[1].trim(),
    source: `skills/${id}/SKILL.md`,
  };
}

function loadSkills() {
  if (!existsSync(skillsDir)) return [];
  return readdirSync(skillsDir)
    .filter((entry) => statSync(join(skillsDir, entry)).isDirectory())
    .sort()
    .map((id) => parseSkillFile(id, join(skillsDir, id, "SKILL.md")));
}

function readVersion() {
  const pkg = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
  return pkg.version;
}

const version = readVersion();
const skills = loadSkills();

if (skills.length === 0) {
  console.error("No skills found under skills/*/SKILL.md — nothing to emit.");
  process.exit(1);
}

const manifest = {
  version,
  generatedBy: "scripts/emit-skill-manifests.mjs",
  source: "skills/",
  skills,
};

const manifestJson = `${JSON.stringify(manifest, null, 2)}\n`;

for (const surface of SURFACES) {
  const dir = join(cwd, surface);
  mkdirSync(dir, { recursive: true });
  const outFile = join(dir, "skill-manifest.json");
  writeFileSync(outFile, manifestJson, "utf8");
  console.log(`wrote ${join(surface, "skill-manifest.json")}`);
}
