---
sidebar_position: 1
slug: /intro
last_verified: 2026-12-15
---

# Introduction

**reTS** is a standalone engine, written in Rust, for the isometric games
[Westwood Studios](/credits) created: **Tiberian Sun**, **Firestorm**, **Red Alert 2** and **Yuri's Revenge**.
It runs the original games from the player's own game data, and aims to match
them exactly: the same rules, the same timing, the same quirks.

*Last verified against the current engine and release state: 2026-12-15.*

:::tip Play it in your browser
Tiberian Sun and Firestorm can be played in a browser at
[rets-web.dassheep.tech](https://rets-web.dassheep.tech), with your own game
data. There is no desktop download yet, and the engine source is not yet
published. See [For players](/docs/users/overview).
:::

## What exists today

- **A native engine for Tiberian Sun and Firestorm.** Map drawing, objects on
  the map and the game simulation are done and checked against the original
  game: drawing pixel by pixel, the simulation by comparing the full game state
  on every frame of the same recorded matches. The simulation is being checked
  again, with longer games played against the original.
- **The classic games, playable.** Skirmish and both campaigns from the
  original menus to the score screen, with the sidebar, radar, voices, music
  and movies, saving and loading, random maps, and network play by IP address
  (not yet in the browser).
- **Play in a browser.** The same engine runs in a web browser at
  [rets-web.dassheep.tech](https://rets-web.dassheep.tech).
- **Touch screens and any window size** are being added: touch controls for
  phones and tablets, and a sidebar whose size is set apart from the
  battlefield's.
- **Red Alert 2 and Yuri's Revenge have started** on the same engine. See the
  [Roadmap](/roadmap).

## What makes reTS different

- **Accuracy is the bar.** A system counts as done only when it matches the
  original game. Gameplay-affecting quirks are kept, not fixed.
- **Standalone.** No original executable and no compatibility layer; the
  engine reads the game's own data files.
- **One engine, distinct games.** Tiberian Sun, Firestorm, Red Alert 2 and
  Yuri's Revenge share what they really share, and keep their real differences.
- **Modern mode comes after fidelity.** Larger maps, more players and multicore
  simulation are planned on top of the faithful engine, as a separate option.

## How these docs are organised

This site is the project's documentation, written for human developers and for
LLM agents alike.

| You want to… | Start here |
|---|---|
| Play reTS | [For players](/docs/users/overview) |
| Build the engine | [Build from source](/docs/guides/build-from-source), then [Running](/docs/guides/running) |
| Understand how it is put together | [Architecture overview](/docs/architecture/overview) |
| Know exactly how the engine behaves | [Engine Reference](/reference/intro) |
| Contribute | [Contributing](/docs/guides/contributing), [Conventions](/docs/guides/conventions), [Testing](/docs/guides/testing) |
| Mod the games | [For modders](/docs/modders/overview) |
| Work on reTS with an AI agent | [Using these docs](/docs/ai/using-these-docs), [MCP gateway](/docs/ai/mcp-gateway) |
| Follow progress | [Status](/status), [Roadmap](/roadmap), [Devblog](/devblog) |

For agents: [/llms.txt](pathname:///llms.txt) indexes every page,
[/llms-full.txt](pathname:///llms-full.txt) holds them all in one file, any page
is available as markdown by adding `.md` to its URL, and
[/status.json](pathname:///status.json) is the current status as data.
