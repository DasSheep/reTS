---
sidebar_position: 4
title: Code conventions
description: "The rules the reTS engine code follows: naming, module layout, determinism, performance, how original-game quirks are kept and cited, error handling and lint settings."
last_verified: 2026-12-14
---

# Code conventions

These are the conventions that hold in the native engine today. The main rules
are: be faithful and cite it, be deterministic, avoid allocation in hot paths,
and prefer a test or lint to a written rule. Where a rule is enforced by a tool
the tool is named.

## Layout

| Crate | Responsibility |
|---|---|
| `rets-engine` | The native engine: rules, world, simulation, drawing, menus. Plain Rust state, no window, no I/O beyond reading game files. The determinism path. |
| `rets-game` | The playable game: window, input, sound device, menus flow, saves. Depends on `rets-engine`. |
| `rets-host` | Drives the same game without a window, for embedding hosts and tests. |
| `rets-control` | The wire protocol and world capabilities used to attach an MCP client to a running game. |
| `rets-engine-mcp` | The MCP server. See [the MCP gateway](/docs/ai/mcp-gateway). |
| Support crates | `rets-formats`, `rets-video`, `rets-mapgen`, `rets-authoring`, `rets-net` and others for file formats, video, tools and networking. |

The full map is in [Architecture](/docs/architecture/overview). Inside
`rets-engine`, each source file under `src/` is a flat module named for the
system it ports (`fog`, `bridge`, `house`, `astar`, and so on) and is declared
in `lib.rs`. Integration tests live in `crates/rets-engine/tests/`.

The legacy emulated stack (`rets-sim`, `rets-quirks`, `rets-rules`,
`rets-frontend` and the classic client) was retired on 2026-12-13 and must not
be reintroduced.

## Naming

- Standard Rust style: `snake_case` functions and modules, `UpperCamelCase`
  types, `SCREAMING_SNAKE_CASE` constants.
- Type names follow the original game's vocabulary so that a behaviour can be
  found in the original and in the Rust by the same name (for example house,
  building and cell types, `Rules`, `World`). Functions are plain Rust names;
  the original's class name is not used as a function prefix.
- A function or type documents what it is in the game's terms in one line.
  Comments state constraints and provenance, not narration of the next line or
  history (that is the commit message).

## Determinism

The simulation must give bit-identical results on every machine. The rules:

- **Pinned compiler.** `rust-toolchain.toml` pins an exact Rust version.
- **No hash-order iteration in simulation.** `HashMap` and `HashSet` are banned
  by `clippy.toml` (`disallowed-types`); simulation state is iterated in storage
  order. Non-simulation tooling may opt out at a single site with a justified
  `#[allow]`. The engine crate currently uses neither.
- **No platform math.** `sin`, `cos`, `tan`, `exp`, `ln`, `log2`, `log10`,
  `powf`, `cbrt` and friends on `f32` and `f64` are banned by `clippy.toml`
  because they bind to the system math library and can differ between
  platforms. Use the engine's own table-based versions (`fastmath`) which
  reproduce the original's results. `sqrt` is allowed: it is exactly rounded.
- **Randomness only from the engine's generators** (`random.rs`), in the same
  order and count of draws as the original. A function that consumes draws
  documents its draw contract.
- **No wall-clock time in game logic.** Time enters through the main loop's tick
  counter (`mainloop`), never `Instant` or `SystemTime` inside simulation code.
- **Float to integer conversions** truncate where the original does, in the same
  order. Reordering "equivalent" arithmetic can change the integer.

The per-frame game checksum (see [Testing](/docs/guides/testing)) is how
drift is detected.

## Performance

The game must run at full speed on modest hardware. Do not allocate per frame
in hot paths: reuse buffers, keep scratch space in the owning struct, and
prefer fixed arrays and slices in per-frame code. Presentation code reads
simulation state and never writes it, and presentation state is never part of
the game checksum.

## Quirks and citations

The engine matches the original game, including quirks that affect gameplay. A
quirk is ported inline, in the code that implements the behaviour, not behind
an unexplained branch or a global toggle. Three kinds of comment record this:

| Comment | Meaning |
|---|---|
| Citation line (before the item) | Each ported behaviour carries a citation to the original behaviour it reproduces. The coverage tracker reads these. |
| `Deviation:` | The engine deliberately differs from the original, with the reason (for example, to avoid a crash or because a host service replaces a piece of the original program). |
| `Source-gap:` | A known omission, with the reason. The tracker counts the item as partial. |

The citation is mandatory for ported behaviour: CI fails a pull request in which
a new or modified engine source file carries neither a citation nor a
`Source-gap:` note, and the tracker lists any citation that names nothing it
knows. Constants need provenance too; no bare magic numbers.

## Error handling

- Loading game data returns `Result`. The common error type in the engine
  boundary is a `String` message that names the missing file or field, and
  `rets-game` uses `Box<dyn Error>` at the program edge. There is no `anyhow`
  or `thiserror` dependency.
- A missing optional file is not an error: the engine skips it, as the
  original does (for example, a missing film).
- `panic!`, `unwrap` and `expect` are acceptable only for internal
  invariants. Anything that comes from the user's files or the network must be
  handled.
- `unsafe` is rare: about ten occurrences in `rets-engine`. Each needs a reason.

## Formatting and lint

```sh
cargo fmt --all
cargo clippy --release --workspace --all-targets -- -D warnings
```

- The code is formatted with `rustfmt`. Do not reformat lines you did not
  change.
- Clippy must give zero warnings in the scope you changed, including test code.
  Where a lint fights a deliberate choice (a formula written out to keep its
  provenance, for example), use a targeted `#[allow]` with a one-line reason,
  never a blanket allow.
- Edition 2021, workspace resolver 2.

## Tests

Every change in behaviour comes with a test. Prefer a mechanical guard (a test
or lint) to a written rule. Boundary values are worth deriving twice
independently. See [Testing](/docs/guides/testing).

## Saved games

Types that go into a saved game derive `Keep` (`rets-engine-derive`). Adding a
field to such a type changes the saved game; review it as a format change.

## Capabilities for the MCP server

A new inspectable system is added as one capability in `rets-engine-mcp` (or
`rets-control` for world operations) with a real description and input schema,
never as a new top-level MCP tool. See [the MCP gateway](/docs/ai/mcp-gateway#adding-a-capability).
