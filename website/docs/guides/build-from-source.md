---
sidebar_position: 1
title: Build from source
description: "How to install the toolchain, clone the repository and build the reTS game binary on Windows, macOS and Linux, with common build problems."
last_verified: 2026-12-14
---

# Build from source

This page covers installing the pinned Rust toolchain, the system packages each
operating system needs, and the commands that build the playable game
(`rets-game`) and the optional MCP server. Once built, see
[Running the game](/docs/guides/running).

:::caution Pre-release source
The engine source is published at [https://github.com/DasSheep/reTS](https://github.com/DasSheep/reTS) with the
first public source release. Until then these steps describe the repository
layout as developed. No prebuilt binaries exist yet.
:::

## Prerequisites

| Requirement | Detail |
|---|---|
| Rust toolchain | Installed with [rustup](https://rustup.rs). The repository pins an exact version in `rust-toolchain.toml` (currently `1.97.0`, with `clippy` and `rustfmt`, minimal profile). rustup reads the file and installs that version the first time you run `cargo` in the checkout. |
| Git | To clone the repository. |
| Game data | Not needed to build. Needed to run and to run most integration tests. See [Running the game](/docs/guides/running). |

The toolchain is pinned on purpose: the simulation must give identical floating
point results on every machine, and pinning removes the compiler version as a
variable. Do not override it with `+stable` or `+nightly` for anything you want
to commit.

### Windows

- Install the **Visual Studio Build Tools** (or Visual Studio) with the
  "Desktop development with C++" workload. rustup's default Windows target is
  `x86_64-pc-windows-msvc`, which needs the MSVC linker and Windows SDK.
- No other native libraries are required. The Windows-only dependency
  (`windows-sys`) is pure bindings.

### macOS

- Install the Xcode Command Line Tools: `xcode-select --install`.
- Nothing else is required for the desktop game. Sound uses CoreAudio through
  `cpal`, and the window uses `winit` and `softbuffer`.

### Linux

- A C toolchain and `pkg-config` (for example `build-essential pkg-config`).
- ALSA development headers, because the sound backend (`cpal`) links ALSA:
  `libasound2-dev` on Debian and Ubuntu, `alsa-lib-devel` on Fedora.
- A desktop session (X11 or Wayland) to open the window.

`Cargo.lock` shows `alsa-sys` and `pkg-config` in the dependency tree, which is
the basis for the ALSA requirement. The display libraries (`x11rb`,
`wayland-sys`) are also in the tree; this page has not been checked on a clean
Linux install for any further system libraries, so a missing-library error from
the linker is worth reporting as an issue.

## Clone and build

```sh
git clone https://github.com/DasSheep/reTS.git
cd reTS
cargo build --release -p rets-game
```

The first build downloads and compiles dependencies and takes a few minutes.

| Output | Path |
|---|---|
| Windows | `target\release\rets-game` (with the `.exe` extension) |
| macOS, Linux | `target/release/rets-game` |

You can also build and run in one step:

```sh
cargo run --release -p rets-game -- <game folder>
```

### Release or debug

Use `--release` for anything you play or measure. The engine is written to run
at full speed, and the dev profile is much slower. The workspace configures the
dev and test profiles with `debug = 0` and no incremental state, to keep
`target/` small, while keeping assertions and overflow checks on. For a build
with symbols, use the separate profile:

```sh
cargo build --profile debug-full -p rets-game
```

Its output goes to `target/debug-full/`.

### Cargo features of `rets-game`

| Feature | Default | Effect |
|---|---|---|
| `window` | on | The desktop window and sound device (`winit`, `softbuffer`, `cpal`). The `rets-game` binary requires it. |
| `control` | on | Allows `--control FILE` so an MCP client can attach to the running game. Off at run time unless the flag is given. See [the MCP gateway](/docs/ai/mcp-gateway). |

Without `window`, only the library builds. Embedding hosts use that to drive the
same game without a window.

## Other build targets

| Target | Command | Purpose |
|---|---|---|
| MCP server | `cargo build --release -p rets-engine-mcp` | Stdio server for tools and AI agents. |
| Whole workspace | `cargo build --release --workspace` | Builds every crate. Slower; usually unnecessary. |

### macOS app bundle

The repository's Apple project (`tools/apple`, an Xcode project) builds the
macOS app. During its build, the script `tools/apple/build-native-game.sh`
compiles `rets-game` in release mode for each architecture in the app (arm64
and x86_64), joins them with `lipo` into one universal binary, and places it in
the app bundle's `Contents/MacOS` folder. The app's launcher starts that bundled
binary. You do not run this script by hand; Xcode runs it with the build
environment it needs.

## Common build problems

| Symptom | Cause and fix |
|---|---|
| `error: linker 'link.exe' not found` (Windows) | MSVC build tools are missing. Install the C++ workload and open a new terminal. |
| `xcrun: error: invalid active developer path` (macOS) | Command Line Tools are missing or outdated. Run `xcode-select --install`. |
| `The system library 'alsa' required by crate 'alsa-sys' was not found` (Linux) | Install the ALSA development package and `pkg-config`. |
| rustup downloads a toolchain on the first `cargo` command | Expected: it is installing the version pinned in `rust-toolchain.toml`. |
| `Access is denied (os error 5)` on Windows when relinking a binary | A running copy of the executable is locking the file. Close it, or run long-lived servers from a copy. |
| Very large `target/` folder | Run `cargo clean`, or delete `target/debug` and `target/debug-full`. |
| Clippy rejects `sin`, `cos`, `ln` and similar | Intentional: libm-bound functions differ across platforms. Use the engine's own tables. See [conventions](/docs/guides/conventions). |
