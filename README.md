<p align="center">
  <img src="docs/images/rets-wordmark-compact.png" alt="reTS" width="220">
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
and *Yuri's Revenge*, the games Westwood Studios created between 1999 and 2001. It
runs the original games from your own game data, and offers two ways to play them:

- **Classic** aims to match the originals exactly: the same rules, the same timing,
  the same quirks.
- **Modern**, now in preview, plays the same rules and art with new menus, touch
  controls, a simulation that uses all processor cores, and a GPU renderer.

| Tiberian Sun | Red Alert 2 |
|---|---|
| <img src="docs/images/tiberian-sun-grand-canyon-disruptor-assault.png" alt="GDI Disruptors attack a Nod base in Tiberian Sun, drawn by reTS"> | <img src="docs/images/red-alert-2-anytown-amerika-allied-base.png" alt="An Allied base in Red Alert 2, drawn by reTS"> |

## Where it stands

| | Tiberian Sun and Firestorm | Red Alert 2 and Yuri's Revenge |
|---|---|---|
| Overall | Playable from the menus to the score screen | Early preview: some parts are missing, and play can differ from the original |
| Skirmish, campaigns, movies | Yes | Yes |
| Saving, random maps | Yes | Yes |
| Network play | Yes, in the browser too | On the desktop only |
| Internet lobby | Yes | Not yet |
| Mods | Yes, [see below](#mods) | Not yet |
| Modern mode | Preview: skirmish | Not yet |

There is no desktop download yet. Desktop builds and the engine source are to be
published in this repository. The [status page](https://rets.dassheep.tech/status) has the
current figures, the [roadmap](https://rets.dassheep.tech/roadmap) what comes next, and the
[devblog](https://rets.dassheep.tech/devblog) what changed lately.

## What you need

- **Your own game data.** reTS ships no game code or assets. Tiberian Sun and
  Firestorm were made freeware by EA in 2010. Red Alert 2 and Yuri's Revenge are
  sold in the Command & Conquer collections.
- **For the browser version:** a current browser with WebGPU, on a computer, tablet or phone.
- **For the desktop builds, once they are out:** a 64-bit PC or Mac with Windows 10 or
  later, macOS 14 or later, or Linux.

## Playing in your browser

Open **[rets-web.dassheep.tech](https://rets-web.dassheep.tech)**, pick a
game, choose **Add game data** and say where your copy comes from, then press
**Play**. The game data stays in your browser's storage on your device and is not
uploaded. The page can be installed as an app and then starts without a network connection.

- **Modern**, on the start page of Tiberian Sun and Firestorm, opens the preview of
  Modern mode: menus over a live battle, and skirmishes on the new simulation. Phones and
  tablets get a screen made for thumbs. Campaigns, saved games and network games run on the
  Classic engine in either mode.
- **Network games** of Tiberian Sun and Firestorm go through reTS's own server, from the
  original's network and Internet menus. The World Domination Tour runs there too.

The [players' guide](https://github.com/DasSheep/reTS/wiki/For-players) has the details.

### Mods

The start page has a **Mods** section for Tiberian Sun and Firestorm. Add a mod from an
archive, or download a listed one from its author's own server; reTS hosts no mods.
Programs inside a mod are never run. reTS has the features of Vinifera 1.1.0.0 and the
changes of ts-patches built in, and says so when a mod needs something else. Few mods have
been tried so far.

## Playing a desktop release

Desktop builds are not published yet. When they are:

1. Download the build for your system from
   [Releases](https://github.com/DasSheep/reTS/releases) and unpack it anywhere.
2. Start `rets-game` with the path to your game's folder. For Tiberian Sun that is
   the folder that holds `TIBSUN.MIX`; Firestorm is used automatically when its
   files are in the same folder. For Red Alert 2 it is the folder that holds
   `RA2.MIX`, and for Yuri's Revenge the one that also holds `RA2MD.MIX`.

```sh
rets-game "C:\Games\Tiberian Sun"
rets-game "C:\Games\Red Alert 2" --game ra2
rets-game "C:\Games\Red Alert 2" --game yr
```

| Option | Effect |
|---|---|
| `MAP.MAP` | Start straight into that map instead of the menu\* |
| `--game ts` / `--game firestorm` | Start on that game's own menu |
| `--game ra2` / `--game yr` | Play Red Alert 2 or Yuri's Revenge |
| `--skirmish` | Open the skirmish setup instead of the main menu |
| `--size WxH` | Window size (default 1024x768) |
| `--speed 0..6` | Game speed\* |
| `--seed N` | Fixed random seed, for repeatable games |
| `--mute` / `--no-sound` | Silence the sound, or leave the sound device alone |
| `--modern` | Play skirmishes of Tiberian Sun and Firestorm on the Modern simulation\* |
| `--picture software` / `--picture gpu` | Choose who draws the battlefield: the original's drawing or the graphics card |
| `--hud-scale X`, `--zoom Y` | Scale the interface and the battlefield separately\* |

\* Tiberian Sun and Firestorm only.

The [wiki](https://github.com/DasSheep/reTS/wiki/Running-the-game) describes more options.

## Building from source

The engine source is not published yet, so these steps don't work today. They apply once
it is in this repository.

reTS is a Rust workspace. The toolchain version is pinned in
`rust-toolchain.toml` so the simulation compiles to identical floating-point
code on every machine; `rustup` picks it up automatically.

1. Install [Rust](https://rustup.rs) with rustup.
2. Install the platform packages:
   - **Windows:** Visual Studio Build Tools with the "Desktop development with
     C++" workload.
   - **macOS:** the Xcode command line tools (`xcode-select --install`).
   - **Linux:** a C toolchain, `pkg-config` and the ALSA and udev headers
     (Debian/Ubuntu: `sudo apt install build-essential pkg-config libasound2-dev libudev-dev`).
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
(Tiberian Sun) and `RETS_RA2_DIR` (Red Alert 2 and Yuri's Revenge)
environment variables and are skipped when these are not set.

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
  `git clone https://github.com/DasSheep/reTS.wiki.git`.
- **Website:** its source has a [repository of its own](https://github.com/DasSheep/reTS-website).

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
