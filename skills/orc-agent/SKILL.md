---
name: orc-agent
description: Cost-aware autonomous coding loop for VS Code. Plans, edits files, and runs terminal commands to complete a described task, routing each step to the cheapest capable model (Anthropic, OpenAI, Gemini, DeepSeek, or local) and escalating only when quality or a tool failure demands it.
---

# ORC Agent

## Purpose

Runs a described coding task to completion inside a VS Code workspace:
plans the steps, edits files, and executes terminal commands, per-step
routed to the cheapest capable model rather than a single fixed model
for the whole task.

## When to use

- The user wants a task planned and executed, not just answered.
- Multi-step or multi-file changes where cost/token spend across steps
  should be minimized without sacrificing quality on the steps that
  need it.

## Entry points (VS Code commands)

- `ORC: Open Agent Chat` — open the autonomous agent panel (Plan / Act
  modes).
- `ORC: Route & Send Prompt` — route a single prompt to the cheapest
  capable model.
- `ORC: Analyze Selected Text as Prompt` — use the editor selection as
  the prompt or context.

## Tools available to the agent

`read_file`, `list_dir`, `search` (auto), `edit_file` (diff-approved),
`run_terminal` (per-action approved) — all workspace-jailed. Plan mode
is read-only; Act mode edits/runs only with per-action approval.

## Source of truth

This file is a condensed pointer for agent surfaces. The canonical
description lives in [README.md](../../README.md) (§ "The ORC Agent"
and § "Commands") — update there first, then reflect changes here.
