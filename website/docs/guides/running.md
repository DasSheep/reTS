---
sidebar_position: 2
title: Running the game
description: "How to start rets-game against an installed Tiberian Sun or Firestorm folder, every command-line option, the environment variables used by tools and tests, and where settings and saves are written."
last_verified: 2026-12-14
---

# Running the game

`rets-game` opens a window over the native engine and plays Tiberian Sun and
Firestorm from your own game folder. This page lists what the folder must
contain, every command-line option the program accepts, the environment
variables read by the tools and tests, and where the game writes files.

reTS ships no game assets. You need your own install of Tiberian Sun
(optionally with Firestorm). Red Alert 2 and Yuri's Revenge are not in the
engine yet. See [Status](/status).

## The game folder

The first argument is the folder that holds the installed game: the folder with
`TIBSUN.MIX`. The engine mounts archives from it in the original game's startup
order.

| Needed | Files |
|---|---|
| Required archives | `TIBSUN.MIX`, `LOCAL.MIX`, `CONQUER.MIX`, `MULTI.MIX`, `SOUNDS.MIX`, `SCORES.MIX`, `CACHE.MIX`, plus the theater archives for the map being played |
| Menus and text | `LANGUAGE.DLL`, `GMENU.MIX` |
| Firestorm | `EXPAND01.MIX` and the other `EXPAND*.MIX`, `SOUNDS01.MIX`. Without them only Tiberian Sun is available. |
| Optional | `PATCH.MIX`, `SCORES01.MIX`, `MAPS*.MIX`, `MOVIES*.MIX` (films). A missing film is skipped. |

If a required archive is missing, the engine reports it by name. The game
reads `SUN.INI` from the same folder for the player's options.

## Command line

```text
rets-game <game dir> [MAP.MAP] [--size WxH] [--seed N] [--speed 0..6]
          [--solo | --skirmish] [--game ts|firestorm] [--hidden]
          [--mute | --no-sound] [--frames N] [--record FILE | --play FILE]
          [--port N] [--at ADDRESS[:PORT]]... [--control FILE]
```

The game folder is required and must come first. A second argument that does
not start with `--` is taken as a map name. Any unrecognised option prints the
usage line and exits.

| Option | Value | Meaning |
|---|---|---|
| `<game dir>` | path | The installed game folder. |
| `MAP.MAP` | map file name | Start that map directly instead of the menu. |
| `--size` | `WxH` | Screen size in pixels. Minimum `640x400`. Default: the size in `SUN.INI`, otherwise `1024x768`. |
| `--seed` | integer | Random seed for the game. |
| `--speed` | `0` to `6` | Game speed; values outside the range are clamped. With a map given it sets the game speed. `0` runs as fast as possible. |
| `--solo` | none | Treat the map as a solo (campaign style) game. |
| `--skirmish` | none | Start with the skirmish setup instead of the main menu. With a map, run it as a skirmish. |
| `--game` | `ts` or `firestorm` | Begin on that game's own menu instead of the choice between the two. |
| `--hidden` | none | Keep the window off the desktop. Used for automated runs; the program exits when the game played ends. |
| `--mute` | none | Open the sound device but play silence. |
| `--no-sound` | none | Leave the sound device alone. |
| `--frames` | integer | Stop after N game frames and print frame timing statistics. |
| `--record` | file | Keep a recording of the last game played. |
| `--play` | file | Play a recording back (Escape ends it). Combine with `--speed 0` for fastest. |
| `--port` | integer | This program's own network port, for several instances on one machine. |
| `--at` | `ADDRESS[:PORT]` | Name another machine to find. Repeatable; everyone has to name all the others. With only `--at 127.0.0.1:N` instances talk to each other alone. |
| `--control` | file | Create an attachment file so an MCP client can drive the game. Requires the `control` feature (on by default). |

Examples:

```sh
# Menu, Tiberian Sun and Firestorm choice
rets-game "/path/to/Tiberian Sun"

# Skirmish setup at 1280x960 on the Firestorm menu
rets-game "/path/to/Tiberian Sun" --game firestorm --skirmish --size 1280x960

# Headless timing run of 600 frames
rets-game "/path/to/Tiberian Sun" --hidden --mute --frames 600
```

### Recordings

`--record FILE` writes a recording of the last game played. `--play FILE`
plays it back; at the end the program prints how many frames were played and
whether the playback matched the recording or drifted, and from which frame.

### Frame statistics

With `--frames N`, the program prints the frame rate, how long each frame took,
the spread between frames, and how late the window woke up for each pass
(median, 99th percentile and longest).

## Environment variables

The game itself reads no environment variables. The variables below are read by
the MCP server, the examples and the tests.

| Variable | Read by | Meaning |
|---|---|---|
| `RETS_TS_DIR` | integration tests, `rets-engine-mcp` | The Tiberian Sun or Firestorm folder. Tests that need game data are skipped when it is unset. The MCP server uses it as its game folder. |
| `RETS_SHOTS` | some `rets-engine` tests | A folder in which tests write screenshots. |
| `RETS_NET_FRAMES` | `rets-engine` network test | Number of frames to play; has a default. |
| `RETS_ALL_FILMS` | `rets-engine` VQA test | When set, checks every film instead of a sample. |
| `RETS_LOADOUT_PNG` | `rets-engine` loadout test | Path to write a picture. |
| `RETS_MAPGEN_TS_ROOT`, `RETS_MAPGEN_RA2_ROOT` | `rets-mapgen` tests | Game folders for random map generator tests. |
| `RETS_RA2_ROOT`, `RETS_FS_ROOT`, `RETS_FFMPEG` | `rets-video` tests | Game folders and an optional ffmpeg path for video decoder tests. |
| `RETS_NO_FIRESTORM`, `RETS_SESSION`, `RETS_SHROUD`, `RETS_NO_TILE_SHADOWS`, `RETS_LIST_*`, `RETS_PICK`, `RETS_PLACE`, `RETS_CREATE_*` and others | `render_map` example | Switches of the `render_map` developer example. Read `crates/rets-engine/examples/render_map.rs` for the full list. |

## Where files go

The game keeps its files in the game folder, as the original does:

| File | What |
|---|---|
| `SUN.INI` | Player options (screen size, sound and game settings). Read at startup; option changes are kept in it. |
| `*.SED` | Saved random-map setups. |
| `KEYBOARD.INI` | Custom hotkeys, if the player changed them. |
| `HALLFAME.DAT` | The hall of fame. |
| `SAVE*.SAV` | Saved games (a file name like `SAVE1A2B.SAV`). |

There is no separate per-user settings directory in the desktop game, so the
game folder must be writable if you want saves and options to persist.

## Other developer programs

`cargo run --release -p rets-engine --example render_map -- <game dir> <map> <out.png>`
renders a map to a PNG without a window. The MCP server is described under
[the MCP gateway](/docs/ai/mcp-gateway).
