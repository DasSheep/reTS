<p align="center">
  <img src="website/static/img/brand/rets-wordmark-compact.png" alt="reTS" width="220">
</p>

<p align="center">
  <b>The Tiberian Sun and Red Alert 2 engine, rebuilt in Rust.</b><br>
  <a href="https://rets-web.dassheep.tech"><b>Play in your browser</b></a> ·
  <a href="https://rets.dassheep.tech">Website</a> ·
  <a href="https://rets.dassheep.tech/status">Status</a> ·
  <a href="https://rets.dassheep.tech/roadmap">Roadmap</a> ·
  <a href="https://github.com/DasSheep/reTS/wiki">Documentation</a> ·
  <a href="https://github.com/DasSheep/reTS/wiki/Engine-Reference">Engine Reference</a> ·
  <a href="https://rets.dassheep.tech/devblog">Devblog</a>
</p>

**reTS** is a standalone engine for *Tiberian Sun*, *Firestorm*, *Red Alert 2*
and *Yuri's Revenge*, the games Westwood Studios created between 1999 and 2001. It runs the original games from your own game data, and
aims to match them exactly: the same rules, the same timing, the same quirks.
A planned Modern mode adds larger maps, more players and multicore simulation
on top of the same rules and art.

> **Status:** Tiberian Sun and Firestorm are playable: skirmish, both campaigns,
> movies, saving, random maps and network play by IP address. You can
> [play them in your browser](https://rets-web.dassheep.tech) now. Desktop
> builds and the engine source will be published in this repository. Red Alert 2
> and Yuri's Revenge have started on the same engine. See the
> [status page](https://rets.dassheep.tech/status) for live progress.

## What you need

- **Your own game data.** reTS ships no game code or assets. Tiberian Sun and
  Firestorm were made freeware by EA in 2010. Red Alert 2 and Yuri's Revenge are
  sold in the Command & Conquer collections.
- **A 64-bit PC or Mac:** Windows 10 or later, macOS 14 or later, or Linux.

## Playing in your browser

Open **[rets-web.dassheep.tech](https://rets-web.dassheep.tech)**, pick Tiberian
Sun, choose **Add game data** and say where your copy comes from, then press
**Play**. The game data stays in your browser's storage on your device. Network
play is not available in the browser yet. See the
[players' guide](https://github.com/DasSheep/reTS/wiki/For-players).

## Playing a desktop release

Desktop builds are not published yet. When they are:

1. Download the build for your system from
   [Releases](https://github.com/DasSheep/reTS/releases) and unpack it anywhere.
2. Start `rets-game` with the path to your Tiberian Sun installation (the folder
   that holds `TIBSUN.MIX`). Firestorm is used automatically when its files are
   in the same folder.

```sh
rets-game "C:\Games\Tiberian Sun"
```

| Option | Effect |
|---|---|
| `MAP.MAP` | Start straight into that map instead of the menu |
| `--game ts` / `--game firestorm` | Start on that game's own menu |
| `--skirmish` | Open the skirmish setup instead of the main menu |
| `--size WxH` | Window size (default 1024x768) |
| `--speed 0..6` | Game speed |
| `--seed N` | Fixed random seed, for repeatable games |
| `--mute` / `--no-sound` | Silence the sound, or leave the sound device alone |

## Building from source

The engine source is not published yet. These steps apply once it is in this
repository.

reTS is a Rust workspace. The toolchain version is pinned in
`rust-toolchain.toml` so the simulation compiles to identical floating-point
code on every machine; `rustup` picks it up automatically.

1. Install [Rust](https://rustup.rs) with rustup.
2. Install the platform packages:
   - **Windows:** Visual Studio Build Tools with the "Desktop development with
     C++" workload.
   - **macOS:** the Xcode command line tools (`xcode-select --install`).
   - **Linux:** a C toolchain, `pkg-config` and the ALSA headers
     (Debian/Ubuntu: `sudo apt install build-essential pkg-config libasound2-dev`).
3. Build and run the client:

```sh
git clone https://github.com/DasSheep/reTS.git
cd reTS
cargo build --release -p rets-game
cargo run --release -p rets-game -- "/path/to/Tiberian Sun"
```

The binary is `target/release/rets-game` (with `.exe` on Windows). Always
build with `--release` to play; debug builds are far too slow for a full game.

Run the engine tests with:

```sh
cargo test --release -p rets-engine
```

Tests that need installed game data read its location from the `RETS_TS_DIR`
environment variable and are skipped when it is not set.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: reTS
treats the original games' behavior as the specification, so gameplay changes
need evidence, not opinion.

- **Bugs and differences from the original game:** open an
  [issue](https://github.com/DasSheep/reTS/issues) with the map, the steps and,
  if you can, screenshots or a recording from both games.
- **Code:** open a pull request against `main`.
- **Documentation:** the [wiki](https://github.com/DasSheep/reTS/wiki) is the project's documentation for
  developers and AI agents: [build guide](https://github.com/DasSheep/reTS/wiki/Build-from-source),
  [architecture](https://github.com/DasSheep/reTS/wiki/Architecture-overview),
  [Engine Reference](https://github.com/DasSheep/reTS/wiki/Engine-Reference) and
  [notes for AI agents](https://github.com/DasSheep/reTS/wiki/For-AI-agents). Clone it as markdown with
  `git clone https://github.com/DasSheep/reTS.wiki.git`. The website's source is in `website/`.

## Credits

These games are the work of **Westwood Studios**. Founded in Las Vegas in 1985,
Westwood created *Dune II* and *Command & Conquer*, then *Tiberian Sun* (1999),
*Firestorm* (2000), *Red Alert 2* (2000) and *Yuri's Revenge* (2001). Every
rule, timing and quirk reTS reproduces is their design, and the art, music and
voices you see and hear are theirs, loaded from your own copy of the games.
reTS only aims to keep their work running faithfully on today's machines.
Thank you, Westwood. See the [credits page](https://rets.dassheep.tech/credits).

## Legal

reTS is an independent fan project, not affiliated with or endorsed by
Electronic Arts, which published the games, acquired Westwood in 1998 and owns
the series today. Command & Conquer, Tiberian Sun, Firestorm, Red Alert and
Yuri's Revenge are trademarks of Electronic Arts Inc. reTS ships no game code
or assets; you must supply game data from your own copy of the games.
