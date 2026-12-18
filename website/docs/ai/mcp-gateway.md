---
sidebar_position: 3
title: The MCP capability gateway
description: "The four fixed MCP tools of the reTS engine server, the discover, describe, run flow, sessions, attaching to a running game, and the current capability catalog by area."
last_verified: 2026-12-14
---

# The MCP capability gateway

The reTS engine can be inspected and driven by AI agents and other tools over
the Model Context Protocol (MCP). This page describes the server
(`rets-engine-mcp`): its four fixed tools, how a call flows, how sessions work,
and the catalog of capabilities behind the tools, as of 2026-12-14. The source is
pre-release (see [Build from source](/docs/guides/build-from-source)), so there
is no prebuilt server yet.

*Last verified against the current engine: 2026-12-14. The catalog covers
Tiberian Sun and Firestorm; Red Alert 2 and Yuri's Revenge are not in the engine
yet.*

## Four tools, not one per system

The obvious design gives every engine system its own MCP tool. That does not
scale: every advertised tool's schema is sent to the client when a session
starts, whether or not it is used, so the startup cost grows with the engine.
An earlier version of the project reached about five dozen tools and roughly
157,000 characters of tool definitions before any work happened.

The gateway instead advertises four fixed tools and loads everything else on
demand. Adding a capability does not grow the startup cost, because a
capability's schema loads only when a caller asks for it by name.

| Tool | Arguments | What it does |
|---|---|---|
| `find_capabilities` | `query` (text), `area` (filter), both optional | Search the catalog by intent or area. Every query word must appear in the name, area or summary. Returns `{count, capabilities:[{name, area, summary}]}`. |
| `describe_capability` | `name` (required) | Return one capability's `summary`, `documentation` and `input_schema` (JSON Schema). |
| `run_capability` | `name` (required), `arguments` (object), `session` (string, default `main`) | Run one capability. The result is structured JSON with labelled fields. Errors come back as tool errors with a message. |
| `verify_spec` | none | Run the engine's known-answer checks and report `passed`, `total`, `all_pass` and each check. |

## Transport

The server speaks newline-delimited JSON-RPC 2.0 over stdin and stdout (MCP
stdio, protocol version 2024-11-05). It handles `initialize`, `tools/list`,
`tools/call` and `ping`. Build it with `cargo build --release -p rets-engine-mcp`
and register the binary as a stdio server in your MCP client.

The server finds the game data from the `RETS_TS_DIR` environment variable. A
`game_dir` argument to `load_scenario` overrides it for the session. Without a
game folder, capabilities that need content return an error that says so.

## The discover, describe, run flow

**1. Discover** by intent:

```json
{ "name": "find_capabilities", "arguments": { "query": "cell" } }
```

**2. Describe** the one capability you intend to call:

```json
{ "name": "describe_capability", "arguments": { "name": "cell_info" } }
```

**3. Run** it, after a scenario is loaded:

```json
{ "name": "run_capability", "arguments": { "name": "load_scenario", "arguments": { "map": "DUEL.MAP" } } }
```

Then call `cell_info` with the arguments its schema gives.

## Sessions

The server holds named sessions. A session owns the mounted game data and, once
loaded, a world, its renderer, named snapshots and optionally a whole headless
game or an attachment to a running game. Calls that name no `session` go to
`main`. A named session is created the first time it is used.

| Capability | Purpose |
|---|---|
| `session_list` | The named sessions and what each holds. |
| `session_close` | Close one named session and free its world. |
| `sync_compare` | Diff this session's game checksum against another session's, part by part and term by term. |

## Attaching to a running game

A desktop game started with `--control FILE` creates an attachment file with a
loopback-only port and a token, and removes it on exit. Nothing listens unless
the flag is given. `live_attach` reads that file and connects; after that,
the world capabilities run inside the live game. Reads never change it. Orders go
through the game's event queue like a player's input, and debug edits are
counted and refused in network games. The `live_*` capabilities hold and step
the game's clock. See [Running the game](/docs/guides/running).

## What is in the catalog

Capabilities are grouped by `area`. Use `find_capabilities` for the live list;
this table is the catalog on 2026-12-14.

| Area | Capabilities | What they do |
|---|---|---|
| session | `load_scenario`, `scenario_summary`, `step`, `snapshot`, `restore`, `session_list`, `session_close` | Load a map from the game data (or a file) into a world, optionally as a skirmish with computer players and starting units. Summarise it. Advance it by game frames with the checksum after each. Keep and restore in-memory snapshots. |
| content | `file_info`, `list_archives`, `ini_query` | Where a game file resolves (loose or in an archive, with offset and size), the mounted archives in order, and queries on any INI file or the loaded map. |
| assets | `shape_info`, `palette_info`, `tile_set_info`, `movie_info`, `mix_entries`, `string_lookup` | Inspect sprite sets, palettes, terrain tile sets, movie headers (optionally one frame as a PNG), archive entries and strings by number. |
| rules | `rules_types` | The loaded rules' types of one kind (building, unit, infantry, aircraft, overlay, terrain, smudge, anim, house), or one by name. |
| world | `list_objects`, `object_info`, `house_info`, `cell_info`, `game_crc`, `run_anim_frames` | Placed objects, one object, one house, everything about one map cell, the current game checksum, and advancing animations. |
| combat | `damage_preview` | Damage of a warhead against an armor at a distance, with the values used. See the [damage pipeline](/reference/combat/damage-pipeline). |
| production | `can_build` | Whether a house can build a type: tech level, prerequisites, construction yard and build limit. |
| orders | `order` | Give a player's order (move, attack, stop, deploy, sell, repair, produce, place, super weapon, and others) through the event queue. |
| debug | `debug` | Debug edits such as money, revealing the map, spawning an object or damaging one. Counted in saves and recordings. |
| render | `render_view` | Draw the current view (terrain, overlays, objects, optional shroud) to a PNG file. |
| sync | `crc_parts` | The game checksum taken apart: each part's sum and count, optionally every term with its object. |
| diagnostics | `profile_steps`, `tape_compare`, `sync_compare` | Time each stage of the main loop over some frames, compare two recordings for the first differing frame, and diff checksums between sessions. |
| shell | `shell_start`, `shell_input`, `shell_step`, `shell_frame` | Run the whole game headless (menus, input, frames) or play a recording, send input, step by ticks, and write the last picture to a PNG. |
| live | `live_attach`, `live_detach`, `live_status`, `live_hold`, `live_resume`, `live_step`, `live_frame` | Attach to a running game and observe, hold, step and capture it. |
| authoring | `voxel_authoring`, `subtitle_authoring`, `load_screen_authoring` | Asset authoring kernels shared with the project's tools: voxel documents, Red Alert 2 and Yuri's Revenge movie subtitles, and load screen kits. |
| vinifera | `vinifera_aircraft`, `vinifera_emp_type` | Inspect experimental overrides in the style of the Vinifera mod project. Off unless a scenario enables them. |

## `verify_spec`

A fast trust check that always stays a direct tool. It checks the engine's
checksum, cipher and key code against known answers. When a game folder is
configured it also checks that the archives mount, `RULES.INI` reads and the
stock map `DUEL.MAP` loads. The full comparison against the original game runs
in the engine's test suite, not here. See [Testing](/docs/guides/testing).

## Adding a capability

A new engine system never becomes a new top-level tool. It is added to the
catalog with a name, an area, a one-line summary, documentation and an input
schema, and it returns a structured breakdown of what it computed. World
capabilities live in `rets-control` and are written once for both headless
sessions and attached games; a capability that only the server can do (assets,
authoring, sessions) lives in `rets-engine-mcp`. Tests check that every schema
parses and that the advertised tool surface stays constant. Handlers call
engine functions and shape the answer; they do not hold a second copy of engine
logic.
