---
sidebar_position: 1
title: Using these docs as an LLM agent
description: "Machine-readable entry points for the reTS site (llms.txt, llms-full.txt, per-page markdown, status.json), how verification is stated per game, and a recommended reading order for an agent working on the engine."
last_verified: 2026-12-14
---

# Using these docs as an LLM agent

This site is written for human developers and for LLM agents. This page lists
the machine-readable entry points, the fields of the status data, how to read
the verification statements on each page, and a reading order for an agent
that is going to work on the engine. All entry points are static files on the
site: no API key and no scripting are needed.

## Entry points

| URL | Content |
|---|---|
| `/llms.txt` | Index of every page: title, URL of the markdown version and the one-sentence description from the page's frontmatter. Start here. |
| `/llms-full.txt` | The full text of every page in one file. Large; use it to load everything or to search offline. |
| `<page URL>.md` | Any page as clean markdown: append `.md` to its URL. For example `/docs/intro.md`, `/docs/guides/testing.md` or `/reference/combat/damage-pipeline.md`. |
| `/status.json` | Machine-readable project status, below. |

The `description` on each page is written as a precise single sentence so that
the index is enough to decide which page to open.

## `/status.json`

The same data that drives the [Status](/status) page, generated from the
project's tracker. Fields:

| Field | Type | Meaning |
|---|---|---|
| `asOf` | string (date) | When the data was generated. |
| `tsfs` | object | Progress of the Tiberian Sun and Firestorm port by tracked behaviour. |
| `tsfs.percent` | number | Share of in-scope behaviours that are ported. |
| `tsfs.ported` | number | Behaviours ported and traced to the original behaviour. |
| `tsfs.partial` | number | Behaviours cited but with a recorded gap. |
| `tsfs.inScope` | number | Behaviours the game needs; the denominator. |
| `framesMatched` | number | Frames of recorded original-game matches for which the engine's game checksum matches. |
| `milestones` | array | One entry per milestone, below. |
| `milestones[].id` | string | Milestone id, for example `M4`. |
| `milestones[].title` | string | Short name. |
| `milestones[].blurb` | string | One-line description. |
| `milestones[].state` | string | `open` or `done`. A milestone is done only when its comparisons with the original game match exactly. |
| `milestones[].percent` | number | Share of that milestone's behaviours that are ported. |
| `milestones[].retailChecks` | object | `{exact, total}`: comparisons with the original game that a tool verified exactly, out of those the milestone needs. |
| `milestones[].waitingOn` | string, optional | A prerequisite the milestone is blocked on. |
| `m4Items` | array | The current work list: `{item, state}` for each remaining piece of the playable Tiberian Sun and Firestorm milestone. |

Treat the numbers as counts of claims. "Ported" means the code says it
reproduces a behaviour; "retailChecks exact" is the stronger evidence. Do not
state a milestone is verified because it is ported.

## How pages state verification per game

Engine Reference pages open with a **version line** that says which games a
statement is confirmed for. Read it before relying on the page.

| Wording | Meaning |
|---|---|
| "Tiberian Sun and Firestorm: implemented in the engine" | The engine does what the page describes. |
| "compared with the original" or "pixel exact" or "checksum" | A direct comparison with the original game was made, and the page says what was compared. |
| "implemented ... (no comparison exists yet)" | Implemented, not compared. Do not assume it matches in every case. |
| "Red Alert 2 and Yuri's Revenge: confirmed" | The behaviour is known for those games, but they are not in the engine yet. |
| "not yet confirmed" | Nothing is assumed from similarity to another game. |

Tiberian Sun and Firestorm are separate profiles; so are Red Alert 2 and Yuri's
Revenge. Every page carries `last_verified`; a page whose date is older than the
engine changes it describes may be stale.

## Recommended reading order for an agent working on the engine

1. `/llms.txt`: find pages by description.
2. [Introduction](/docs/intro) and [Status](/status): what exists and what is open.
3. [Architecture](/docs/architecture/overview): crate map and module layout.
4. [Code conventions](/docs/guides/conventions): determinism, citations, lint.
5. [Build from source](/docs/guides/build-from-source), [Running the game](/docs/guides/running) and [Testing](/docs/guides/testing): build, run and verify.
6. The [Engine Reference](/reference/intro) page for the system you will change.
7. [Contributing](/docs/guides/contributing): evidence a change needs.
8. [The MCP capability gateway](/docs/ai/mcp-gateway): inspect a loaded world, step it and read checksums instead of guessing.

Rules of thumb for agents: match the original game, including quirks; do not
introduce nondeterminism; cite the behaviour each change reproduces; never add
game assets or code from the original games; state what you did not verify.
