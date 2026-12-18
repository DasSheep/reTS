---
sidebar_position: 3
title: Game loop and determinism
description: How the reTS main loop is timed (16 ms ticks and the game-speed frame timer), the order of one logic frame, the random generators, the per-frame state checksum, the determinism rules the code follows, and how results are compared with the original game.
last_verified: 2026-12-14
---

# Game loop and determinism

The engine must produce the same game state on every machine and every operating system, and the same state as the original game, frame for frame. This page explains the timing model, what one logic frame does in order, where randomness comes from, how the state checksum is built, and the rules the code follows to stay deterministic. Related reference pages: [random number generator](/reference/primitives/random-number-generator), [fixed-point math and frame time](/reference/primitives/fixed-point-math-and-frame-time), sync checksum.

## Timing: ticks and frames

| Term | Meaning | Where |
|---|---|---|
| Tick | A 16 ms step of the system clock: `ticks = elapsed_ms / 16` (62.5 per second; the original treats it as 60 but its integer division gives 62.5). | `rets_engine::mainloop::TICK_MS`, `ticks()` |
| Pass | One run of the main loop (`Game::pass`): input, scrolling, drawing, and a logic frame if one is due. The window schedules at most one pass per tick. | `rets-game` |
| Frame | One step of the simulation (`World::frame` increments by one). | `rets_engine::world` |
| Game speed | Ticks per frame, 0 to 6, default 3 (the options slider shows `6 - speed`). Speed 3 is one frame per 48 ms, about 20.8 frames per second. Speed 0 means no waiting. | `Options.game_speed` in `SUN.INI` |

`FrameTimer::begin_frame(tick, game_speed)` decides whether a frame runs: it returns true when `tick` has reached the due tick and then sets the next due tick to `tick + game_speed`. A slow frame is not made up for by fast ones. In a network game the pace is `60 / frame_rate`, set so that all machines run at the speed the slowest can keep. A solo game stands still while the window is not focused; a network game does not.

The picture of a frame is drawn before that frame's logic runs, as in the original. A pass with no due frame and no change draws nothing.

## One logic frame

`World::logic_ai(frames)` runs `frames` logic frames (the game passes 1). Each frame is `frame_logic` followed by the order queue and `end_frame`:

1. Prepare: refresh anims carried by objects, update ghost buildings, re-sort the ground layer by Y.
2. Tags and triggers.
3. Shroud and fog.
4. Map growth: ambient light, ice growth and solidification, veinholes, tiberium growth and spread.
5. Teams (scripts and missions of AI teams).
6. Effects: spotlights, lasers, ion storm, EMP pulses, terrain deformation, flashes.
7. Objects: walk the logic list in order, calling the per-kind update (vehicle, infantry, aircraft, building, projectile, animation, terrain, particle system, wave, voxel animation, building light). The list order is the order objects were submitted; an object that removes itself during the walk causes the next one to wait a frame, as in the original.
8. After objects: unselect unseen objects, move flashes, ion blasts, alpha shapes, crates.
9. Factories (production), then houses (including computer-player thinking).
10. Orders: `queue_ai` executes the player orders scheduled for this frame (in a network game, the orders agreed by all machines).
11. `end_frame`: radar events, win/loss check (the frame ends the game here if the outcome is set), `frame += 1`, deferred deletion of particle systems, dead objects and tags.

If the game has ended (`end.outcome` is set), no further frames run. The list above is the order in `crates/rets-engine/src/world.rs`; a profiler hook (`FrameProbe`) marks each stage's end for the MCP profiling capability.

## Randomness

There is no global random state. Generators are fields of the world, seeded from the scenario seed (`SessionSetup.seed`; `--seed` on the game command line).

| Generator | Type | Used for |
|---|---|---|
| `scen_rng` | `Random2Class` (lagged table generator) | Everything that affects simulation outcomes; also the last term of the state checksum. |
| `non_critical_rng` | `Random2Class` | Cosmetic and presentation draws (tile variations, glow). Seeded identically but never feeds the checksum. |
| `rmg_rng` | `Random2Class` | The random-map generator's own stream. |
| `RandomClass` | Linear congruential, 15 significant bits | The simple range generator the original also has. |
| `Random3Class` | Hash-mixing generator | Seeds the table generator. |

Both draws and the number of draws matter: the original and the port must consume the same numbers for the same purposes, in the same order. Computing the checksum itself advances `scen_rng` once, as in the original, so `crc_now()` exists as a variant that works on a copy and leaves the world alone.

## The per-frame state checksum

`World::compute_game_crc` builds a 32-bit checksum of where everything stands. Each term is added with the rotate-left-by-one-and-add rule (`add_crc`). Terms, in order:

1. every infantry: position (tenths of the x and y leptons packed in one word) plus facing;
2. every vehicle: position plus body facing plus turret facing;
3. every building: position plus facing (in creation order);
4. the objects of the underground, ground, air and top layers: position plus a type number;
5. the logic list: position plus type number;
6. one number drawn from `scen_rng`.

The result is stored per frame in a 256-entry history (`CRC_HISTORY`, indexed by `frame & 255`). In a network game each machine sends its checksum with its frame header; a mismatch stops the game as out of sync. A recording (`--record`) stores every frame's checksum, so playback tells at which frame it first diverged (`--play` prints "not as recorded from frame N on"). The diagnostics call `crc_terms` hands out each added value with its part and object, so two drifting runs can be diffed to the first term that differs.

## Determinism rules the code follows

| Rule | How it is enforced |
|---|---|
| Pinned toolchain | `rust-toolchain.toml` pins Rust 1.97.0 with clippy and rustfmt, so every machine compiles with identical float code generation. |
| No host maths in simulation | `clippy.toml` bans libm-bound functions (`sin`, `cos`, `tan`, `exp`, `ln`, `powf`, `cbrt` and the like, for `f32` and `f64`). Trigonometry comes from embedded tables (`fastmath`), whose bits are stored in the source because the host `sin` is not correctly rounded everywhere. `sqrt` and `mul_add` are allowed because IEEE makes them exact. |
| Original floating-point rounding | The original runs the floating-point unit rounding toward zero at double precision. Rust cannot change the rounding mode, so `chop` computes each step to nearest, recovers the exact error and steps back when the answer went away from zero. Values kept from frame to frame or truncated to integers go through it. |
| Fixed iteration order | `HashMap` and `HashSet` are banned by `clippy.toml` for simulation state. Scans walk typed lists in storage order; the logic list order is gameplay. Ordered maps (`BTreeMap`) are used where a keyed lookup is needed. |
| Stable handles | Object slots are never reused, so stale handles resolve to nothing, never to a different object. |
| Overflow checks | `overflow-checks` and `debug-assertions` stay on in dev and test profiles, so arithmetic that would wrap silently in release is caught in tests; deliberate wrapping uses explicit `wrapping_*` calls. |
| No wall clock or global state in the world | The world advances only by frame count; time enters through the tick passed into `Game::pass`. |
| Headless | The world needs no window or sound device; tests and tools drive `World` directly. |

Documented differences from the original are marked `Deviation:` in the source with the reason; for example the original goes as fast as it can at speed 0 while `rets-game` paces one pass per tick unless `--speed 0` is given.

## How comparisons with the original work

Equivalence is tested against an installed copy of the original game; the tests skip when none is configured.

| Check | Method |
|---|---|
| Whole missions | The original ran missions with a given seed and nobody at the mouse, logging every number drawn from the scenario generator and the state checksum on every frame. The tests in `crates/rets-engine/tests/retail_missions.rs` run the same missions for 2999 frames at game speed 2 and compare the generator's final state and a digest of all the per-frame checksums. |
| Multiplayer | `tests/network.rs` runs several machines in one process over a line that delays, loses, duplicates and reorders packets and requires that they run the same game. |
| Drawing | Terrain of whole temperate missions is compared with captures from the original pixel for pixel; other drawing is checked case by case in tests such as `tests/live_draw.rs`, which can keep the pictures when `RETS_SHOTS` names a directory. |
| File formats | `tests/mix_equivalence.rs` and `tests/ini_equivalence.rs` check the archive and INI readers against known results. |

The environment variable `RETS_TS_DIR` names the installed Tiberian Sun / Firestorm folder those tests use. Without it they skip, so a plain `cargo test` needs no game files.

Platform results: the engine, game and host tests pass on macOS ARM64 and on Linux ARM64; with the original's data present they show that the simulation on a host equals the original's and therefore every other host's.
