---
sidebar_position: 3
title: The randomizer - deterministic sequences
description: >-
  The engine's deterministic pseudo-random generators: the table generator behind gameplay draws, its seeding, the ranged draw, and which streams exist. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine and compared with the original); Red Alert 2 and Yuri's Revenge confirmed only, not in the engine yet.
last_verified: 2026-12-14
---

# The randomizer: deterministic sequences

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** are implemented in the reTS engine. Every draw of the scenario stream (frame, caller, range) was compared with the original over 3,000 frames of each of seven missions (five Tiberian Sun, two Firestorm) and none differed; the per-frame game checksum, which includes the generator, also matched on every compared frame. **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5); the same three generators with the same constants and range algorithm are confirmed for them. Their save/load handling and in-memory layout are not yet confirmed.*

Every deterministic decision the engine makes (scatter, miss chance, crate contents, tie-breaks) comes from a small seedable pseudo-random generator whose output is a pure function of its seed and the number of draws taken since. Give it the same seed and take the same number of values, on any machine, and you get the same numbers. That reproducibility is what the lockstep multiplayer model and replays rely on.

There is no INI tag for this. The randomizer is an internal primitive, not a moddable field; it shows up only through the systems that draw from it.

## Three generators

The engine defines three generators; only the second matters for the simulation.

| Generator | State | Bits per draw | Used for |
|---|---|---|---|
| Linear congruential | one 32-bit seed | 15 | small UI effects such as the in-game message font |
| **Lagged XOR table** | 250 words plus two cursors | 32 | all gameplay and non-critical randomness |
| Hash mixer | a seed and a counter | 32 | only to fill the table of the lagged XOR generator |

The linear congruential generator updates `seed = seed * 0x41C64E6D + 12345` (32-bit wrap) and returns bits 10 to 24 of the new seed.

## Two streams per game

A running game owns **two independent** lagged XOR generators, both seeded from the same value at the start of a scenario and diverging as soon as their consumers draw at different rates:

- The **scenario stream** is the gameplay stream: it must stay identical on every peer. Combat, scatter, animation delays, reinforcement and trigger randomness, and the like draw from it.
- The **non-critical stream** serves things that may differ between machines without affecting the simulation, such as picking a clear-terrain tile variation, a sound variant, and some idle animation choices. (Some of these, such as terrain variations, still advance it during scenario load, so its position is part of the checked state.)

Because the two are drawn from independently, their sequences are not interchangeable. The scenario stream also advances once during scenario load, when the load screen's background is picked, before the map INI is read; the reTS engine replays that and the later load-time draws (houses, veins, object creation) in the original order so that the stream is in the same position when play starts.

## Seeding and internal shape

The lagged XOR generator holds a table of **250** 32-bit words and **two** cursors into it. Construction with a seed:

1. The hash mixer is started from the seed with a counter of 0, and its first 250 outputs fill the table in order.
2. The first cursor is set to **0** and the second to **103**.

The hash mixer produces each output from the seed and an incrementing counter through four rounds of squaring and XOR mixing with fixed constants (it uses four constants from each of two tables). Its exact arithmetic is not reproduced here; it matters only for filling the table.

If no seed is given the constructor uses seed 0. The scenario seed comes from the session setup: single-player and skirmish games pick a random seed, multiplayer takes it from the connection setup, and loading a saved game or playing back a recording supplies it from the saved data.

## Drawing a raw value

A raw draw is a lagged-XOR step:

1. XOR the word at the second cursor into the word at the first cursor, in place.
2. The updated word is the result.
3. Advance **both** cursors by one, wrapping each to 0 when it reaches 250.

Because the second cursor leads the first by 103, each step folds the word 103 positions ahead into the current one.

## Ranged draws

A ranged draw returns an integer in an **inclusive** `[min, max]` interval, built on the raw draw by rejection sampling:

1. If `min == max`, return `min` without consuming a draw.
2. If `min > max`, swap them.
3. `span = max - min`. Build a mask covering every bit up to the highest set bit of `span`.
4. Take a raw draw, AND it with the mask. If the result is greater than `span` (a signed comparison), draw again; otherwise return the result plus `min`.

Details worth stating exactly:

- Equal endpoints consume no draw; reversed endpoints are silently swapped.
- Masking is to the bit width of the span, and over-range values are rejected and redrawn, so the distribution is flat with no modulo bias, but the number of raw draws per call varies.
- The same routine serves all three generators, with the highest candidate bit set by each generator's bits per draw (15, 32, 32).
- A span that uses all 32 bits produces a zero mask (the original's shift count wraps), so such a range always returns `min`. Normal game ranges are nowhere near this.

## Cross-version notes

Red Alert 2 and Yuri's Revenge are confirmed to use the same three generators with the same bit counts, the same table size and cursor start values, and the same ranged-draw algorithm. Differences in how those games lay the object out in memory, or whether their save games restore the generator, are not yet confirmed; the reTS engine does not handle those games yet.

## What this page does not claim

- The hash mixer's constants and the exact bit-level mixing are not published here.
- Save/load: how a saved game restores the two streams is not covered by the reTS engine yet and is not stated here.
- Which systems draw from which stream beyond the examples above.
- Anything about Red Alert 2 or Yuri's Revenge behavior in play.

## Corrections

If you can falsify a claim on this page against *Tiberian Sun*, *Firestorm*, *Red Alert 2*, or *Yuri's Revenge* behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
