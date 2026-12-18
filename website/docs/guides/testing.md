---
sidebar_position: 3
title: Testing
description: "How reTS tests are organised, the cargo commands that run them with and without installed game data, what the comparison tests check, and how the port coverage tracker is used."
last_verified: 2026-12-14
---

# Testing

reTS tests are ordinary Rust tests plus integration tests that read your
installed game data. This page explains the layout, the commands to run
everything or one test, what the original-game comparison tests verify, and the
coverage tracker that records which behaviours have been ported.

## How tests are organised

| Kind | Location | Needs game data |
|---|---|---|
| Unit tests | `#[cfg(test)]` modules inside `crates/*/src` (the engine has them in about 150 modules) | No |
| Engine integration tests | `crates/rets-engine/tests/*.rs`, one file per system (fog, bridges, triggers, veterancy, network, and so on) | Mostly yes |
| Other crates | `crates/<crate>/tests` for formats, video, map generation and others | Some |
| Tracker tests | `tools/native/test_coverage.py` | No |

Tests are headless and deterministic: no window, no sound device, no wall-clock
time. Expected values are derived from the original game's behaviour and written
with the derivation in a comment, so a reader can re-derive them. A test that
fails shows a disagreement to investigate; do not change an expectation merely to
make it pass.

### Tests that need installed game data

reTS ships no game files. Integration tests that need real maps, rules or art
read the folder named by `RETS_TS_DIR` (an installed Tiberian Sun with Firestorm)
and **skip themselves, passing, when it is not set**. Because skipped tests pass,
a green run without `RETS_TS_DIR` proves much less. Check the output for
"skipping" lines.

```sh
# Linux and macOS
RETS_TS_DIR="/path/to/Tiberian Sun" cargo test --release -p rets-engine

# Windows (PowerShell)
$env:RETS_TS_DIR = "C:\Games\Tiberian Sun"
cargo test --release -p rets-engine
```

Other crates have their own variables, for example `RETS_MAPGEN_TS_ROOT` and
`RETS_MAPGEN_RA2_ROOT` for map generation and `RETS_RA2_ROOT` for video. They
are listed under [Running the game](/docs/guides/running#environment-variables).

## Commands

| Goal | Command |
|---|---|
| All engine tests | `cargo test --release -p rets-engine` |
| One integration test file | `cargo test --release -p rets-engine --test fog` |
| One test by name (substring match) | `cargo test --release -p rets-engine <name>` |
| Show skip messages and prints | add `-- --nocapture` |
| The game crate | `cargo test --release -p rets-game` |
| The MCP server | `cargo test --release -p rets-engine-mcp` |
| Whole workspace | `cargo test --release --workspace` |

A test name filter does not select a package: with `--workspace` or without
`-p`, cargo builds every crate. Name the package you mean.

### Bounded builds on Windows

The project's own Windows workflow runs routine commands through
`tools/cargo-bounded.ps1`, a PowerShell 7 wrapper that measures the build
directory before and after and cleans up if it exceeds a budget (24 GiB by
default). It refuses a Core `test` command that does not name a package or
`--workspace`. For example:

```powershell
pwsh -File tools/cargo-bounded.ps1 -Project Core -CargoArgs test,-p,rets-engine
```

This is a disk-space guard, not a different way of testing. Plain `cargo`
commands run the same tests.

## What the original-game comparison tests check

These tests compare the engine with measurements taken from the original game.
They are the evidence behind the milestone states on [Status](/status).

| Check | What is compared |
|---|---|
| Drawing | The rendered view of a map, pixel by pixel, against pictures captured from the original at the same frame. Covers terrain, overlays, smudges, buildings, vehicles, infantry and aircraft. |
| Whole missions | A mission played with a fixed seed for about 3,000 frames. The state of the random number generator at the end, and the game checksum of every frame, must equal the values recorded from the original. |
| File layer | The engine's archive and INI readers against an independent reference reader on the installed game's own files: every section, key and entry order. |

The capture data used by the pixel and checksum comparisons is not distributed
with the source. Where a comparison is not available to you, the test skips.
A comparison counts as **exact** only when a tool checked it; a visual check is
recorded separately as by-eye.

## Lint and format

```sh
cargo fmt --all
cargo clippy --release --workspace --all-targets -- -D warnings
```

Run clippy on any test code you changed too (`--all-targets`). See
[conventions](/docs/guides/conventions) for the project lint rules.

## The port coverage tracker

`tools/native/coverage.py` is a Python 3 script (standard library only) that
keeps a written record of which original behaviours the engine has ported. Every
ported behaviour carries a citation comment in the Rust; the tracker scans those
citations and classifies each tracked behaviour.

| State | Meaning |
|---|---|
| ported | A citation names it and nothing marks it incomplete. |
| partial | Cited, but the Rust item carries a source-gap note or a stub marker. |
| stubbed | Cited, but the function body is empty or `todo!()`. |
| missing | No citation names it. |
| out-of-scope, unreachable | A recorded decision that the game does not need it, or that it cannot be reached. |

Commands:

```sh
python3 tools/native/coverage.py update          # rescan the Rust and rewrite the generated report
python3 tools/native/coverage.py check           # what CI runs: fail on regressions
python3 tools/native/coverage.py check --strict  # also fail if generated files are stale
python3 tools/native/coverage.py show missing    # list tracked behaviours still missing
python3 tools/native/coverage.py show M4         # one milestone
```

`check` fails when a behaviour that was ported loses its citation, when a
citation names something the tracker does not know, or when a milestone is
marked done while work or comparisons are open. Pull requests that change
citations must include the regenerated report (`update`). The numbers on the
[Status](/status) page come from this tracker. "Ported" is a claim the code
makes about itself; tests and the comparisons above are what prove it.

`python3 -m unittest tools/native/test_coverage.py` runs the tracker's own tests.
