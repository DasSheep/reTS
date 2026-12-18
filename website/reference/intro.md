---
sidebar_position: 1
slug: /intro
title: Engine Reference
description: How the Tiberian Sun and Red Alert 2 engine behaves, system by system, as the reTS engine implements it.
last_verified: 2026-12-14
---

# Engine Reference

How the Westwood isometric engine behind Tiberian Sun, Firestorm, Red Alert 2
and Yuri's Revenge actually behaves: formulas, stage order, constants, edge
cases and quirks, written for modders and engine fans.

*Last verified: 2026-12-14. Every page was re-checked against the current reTS engine on this date.*

## What "verified" means here

- **Tiberian Sun and Firestorm** pages describe what the reTS engine does, which
  follows the original engine. Where a system has been compared directly with
  the original game (drawing pixel by pixel, the simulation by a per-frame
  checksum of the whole game state), the page says so. Where it hasn't, the
  page says "implemented in the reTS engine" rather than claiming a comparison.
- **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet. Statements
  about them say whether they are confirmed for those games or not yet
  confirmed. Nothing is assumed identical just because it looks likely.
- **Differences between the games are kept.** Tiberian Sun and Firestorm are
  separate profiles; so are Red Alert 2 and Yuri's Revenge.
- Where reTS deliberately differs from the original (for example to avoid a
  crash), the page says so.

Each page starts with a version line that states exactly what is confirmed for
which game.

## Sections

- **Primitives:** coordinates and distance, truncating arithmetic and timers,
  random numbers.
- **World:** the map cell grid, heights and land types.
- **Movement:** pathfinding, cell occupation, finding a nearby free spot.
- **Combat:** the damage pipeline, ion storms.
- **Data and rules:** how warhead rules are read.
- **Assets and formats:** MIX archives and their encryption, map packs, SHP
  sprites, palettes, string tables.
- **Presentation:** the screen projection and draw layers.
- **AI and houses:** the IQ switchboard and alliances.
- **Campaign:** progression between missions and carry-over.
- **Netcode:** the sync checksum and observers.
- **UI:** sidebar routing and saved game options.
