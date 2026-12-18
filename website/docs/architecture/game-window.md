---
sidebar_position: 6
title: Game window
description: What the rets-game crate and binary do - the exact command-line options, the menu shell, input mapping, the sound device, recording and playback, network play, the --control attachment, and the headless Game API used by tests.
last_verified: 2026-12-14
---

# Game window

`crates/rets-game` is the playable game: a desktop window over `rets-engine`. The crate has two parts. The library (`src/lib.rs`) is "a game in play without its window": what one pass of the main loop does with the mouse, the clock and the picture. The binary (`src/main.rs`) is the window, the sound device and the command line. Tests and embedding hosts drive the library directly.

## Running it

```
cargo run --release -p rets-game -- <game dir> [MAP.MAP] [options]
```

`<game dir>` is the folder of an installed Tiberian Sun or Firestorm (see [Content loading](/docs/architecture/content-loading)). The binary needs the `window` feature, which is on by default; the `control` feature (also default) builds in `--control`.

### Command-line options

The usage string in `main.rs` is exactly:

```
usage: rets-game <game dir> [MAP.MAP] [--size WxH] [--seed N] [--speed 0..6] [--solo | --skirmish]
  [--game ts|firestorm] [--hidden] [--mute | --no-sound] [--frames N]
  [--record FILE | --play FILE] [--port N] [--at ADDRESS[:PORT]]... [--control FILE]
```

| Argument | Meaning |
|---|---|
| `<game dir>` | Required, first. The game folder. Without it the usage text is printed as an error. |
| `MAP.MAP` | Optional, second, must not start with `--`. A map name (from the archives) or a file path. Without it the game starts at the menu. |
| `--size WxH` | Screen size in pixels. Minimum 640x400. Without it the size kept in the folder's `SUN.INI` is used, else 1024x768. |
| `--seed N` | Random seed for the game (default 0 when a map is given). |
| `--speed 0..6` | Game speed in ticks per frame; clamped to 0..6. Default comes from the options (3). `0` runs as fast as possible; with `--play` it plays a recording as fast as it can. See [Game loop and determinism](/docs/architecture/game-loop-and-determinism). |
| `--solo` | With a map: a campaign-style (normal) game. |
| `--skirmish` | With a map: a skirmish game. Without a map: opens the skirmish setup instead of the main menu. |
| `--game ts` / `--game firestorm` | Start on that game's own menu instead of the choice between the two. Any other value is a usage error. |
| `--hidden` | Keep the window off the desktop; the program exits when a game has been played. |
| `--mute` | Open the sound device but give it silence. |
| `--no-sound` | Do not open a sound device. |
| `--frames N` | End after N game frames and print timings: the frame times, how evenly frames came, and how late the window woke. |
| `--record FILE` | Keep a recording of the last game played. |
| `--play FILE` | Play a recording back (Escape ends it) and report at the end how many frames were played and whether the game matched the recording. |
| `--port N` | This program's own network port (default 1234), for several instances on one machine. |
| `--at ADDRESS[:PORT]` | A machine beyond the local network. Repeatable. Everyone has to name all the others. With only `--at 127.0.0.1:N` instances find each other alone. |
| `--control FILE` | Open an MCP endpoint described by an attachment file, so an MCP client can attach to the running game. Off unless given. Errors if the build lacks the `control` feature. |

Any unknown option, a missing value or a malformed number ends the program with the usage text or the parse error.

At start the binary prints how long the map or menu took to load.

## The shell

`Shell` (`src/shell.rs`) is what the window is busy with. It is a state machine; each pass calls `Shell::pass(tick, mouse)` and the shell hands the state its input.

| Stage | What it shows |
|---|---|
| Front | The menu pages before a game: main menu, campaign choice, skirmish setup, network setup, credits, options, load list, films. |
| Play | A game in progress (a `Game`). |
| Pause | The game stands still behind a dialog: options, controls, sound, leaving. |
| Held | A network game that is waiting for another player, has drifted out of sync, or cannot go on. |
| Restate | The mission's orders, read again. |
| Films, Loadout, Map, Mission, Score, Credits | Between missions and after a game: movies, the dropship screen, the choice of the next mission, the mission score and the multiplayer score. |
| Replay | A recording being played back. |
| Ending, Leaving, Over | How the game ended, the player leaving, exit. |

Other modules: `front` (menu pages), `saves` and `files` (saved games and the file dialogs), `randmap` (random-map dialog and its settings files), `settings` and `mainopt` (option dialogs), `tape` (recording and playback), `netplay`, `udp` and `held` (network play), `present` (picture to pixels), `device` (sound), `control` (MCP attachment), `systext` and `clock` (Windows system text and file times).

## Input mapping

The window translates `winit` events:

| Input | Effect |
|---|---|
| Mouse move | Position mapped from window pixels back to screen pixels through the same fit used for drawing; leaving the window clears it. |
| Left / right button | `Button::Left` and `Button::Right` to the shell; other buttons are ignored. In game, left selects and commands, right scrolls the view by dragging. |
| Alt | Force-move modifier. |
| Control | Force-attack modifier. |
| Shift | Select (add to selection) modifier. |
| `Q` | Held for queued moves. |
| Keys | Mapped to the Windows virtual-key number that `KEYBOARD.INI` names: letters by what they type, digits, function keys, number pad and punctuation by position, arrows, Home/End, Page keys, Insert/Delete, Enter, Escape, Tab, Space, Backspace. Shift, Control and Alt are added as bits, and a release is flagged. Typed text is also passed on for chat and text fields. |

Key bindings come from `KEYBOARD.INI` (the archive's copy, or the player's copy next to the hall-of-fame file) and can be changed in the hotkey dialog. Losing window focus clears held keys, stops the music and pauses the sound device; a solo or skirmish game stands still while another window is in front, a network game keeps running. The cursor is drawn by the game, so the system cursor is hidden.

## Sound device

`Device` (`src/device.rs`) opens the system's default output with `cpal` and pulls samples from the engine's `Mixer`, which runs at 44.1 kHz. `--mute` keeps the device open but feeds it silence; `--no-sound` opens nothing. If the device is lost the game goes on, its sounds end when they would have, and the device is retried every two seconds; at most 250 ms of sound is made up at once without a device.

## Recording and playback

`--record FILE` writes a file that begins with a saved game and then holds, for every frame, what the player did and that frame's state checksum. `--play FILE` replays it, ignoring the mouse, and reports whether and at which frame the game stopped matching. This is how drift is found (see [Game loop and determinism](/docs/architecture/game-loop-and-determinism)).

## Network play

Games on the local network find each other by broadcast on UDP port 1234 (change with `--port`). `--at` names machines beyond it. Only player orders cross the wire; the lockstep protocol is in `rets_engine::net` and the datagrams in `rets-game::udp`. A game that cannot go on shows the `Held` stage.

## Attaching an MCP client

With `--control FILE` the game serves read queries and player orders through `rets-control` while it runs. A client can hold the game's clock, step it a chosen number of ticks, and release it; the window keeps showing the last picture while held.

## Headless entry (library)

The library does not need a window, which is how tests and `rets-host` use it.

| Item | Use |
|---|---|
| `Game::start(dir, map, screen, setup)` | Load a map from the archives or disk and start a session. `setup` edits the `SessionSetup` (seed, normal game, game speed, players). |
| `Game::start_on(mixer, ...)` | The same, heard through an existing mixer. |
| `Game::start_network(...)` | The game that the players of a network have agreed on. |
| `Game::pass(tick, Mouse)` | One pass of the main loop at a tick; returns a `Pass` saying whether a frame ran, whether the map was redrawn, whether there is something new to present and where to put the mouse. |
| `Game::press`, `release`, `key`, `typed` | Input. |
| `Game::picture()` / `present(out, w, h)` | The finished screen, and writing it as `0x00RRGGBB` pixels. |
| `Shell::new`, `Shell::open_for` | The same menus and stages as the window, without the window. |

The integration tests in `crates/rets-game/tests` (campaign, menu, shell, network, saves, setup, films and others) drive these entry points and skip when `RETS_TS_DIR` is not set.
