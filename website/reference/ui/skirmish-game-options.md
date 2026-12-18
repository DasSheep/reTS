---
sidebar_position: 2
title: Skirmish and LAN game options
description: >-
  What the game remembers from the skirmish and multiplayer setup screens between sessions. Tiberian Sun and Firestorm: only the player's handle, side and colour (plus serial and modem settings) are kept in SUN.INI, and the reTS engine reads the first three. Red Alert 2 and Yuri's Revenge: a full options block per screen, not in the engine yet.
last_verified: 2026-12-14
---

# Skirmish and LAN game options

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** —
the reTS engine reads the player's handle, side and colour from `SUN.INI` for
the skirmish setup screen; it does not write anything back yet. **Red Alert 2
and Yuri's Revenge** — not in the reTS engine yet (planned milestone M5); the
options block described below is confirmed for those games, with the
differences between the two games noted, and is not yet confirmed in play.
Nothing here has been compared against the original game running side by side.*

When you close a setup screen the original games write your choices to their
settings INI, and read them back the next time. What is remembered differs a lot
between the Tiberian Sun and Red Alert 2 generations.

## Tiberian Sun and Firestorm: only the player's identity

The settings file is `SUN.INI`. Closing the skirmish setup screen (whether you
start a game or cancel) saves the multiplayer settings:

| Section | Keys | Meaning |
| --- | --- | --- |
| `[MultiPlayer]` | `Handle`, `Color`, `Side` | The player's name, colour number and side (house name). |
| `[MultiPlayer]` | `PhoneIndex`, `PreferredServer`, `Locale`, `StoreNick`, `LastNickSlot` | Dial-up/online bookkeeping. |
| `[SerialDefaults]`, `[InitStrings]`, `[PhoneBook]` | modem name, port, IRQ, baud, dial method and so on | Serial and modem connection settings. |

The skirmish options themselves are **not** remembered: credits, unit count,
AI players, AI difficulty, tech level, game speed on the screen, the crates, bases, fog,
bridge-destruction, MCV redeploy, short game and engineer toggles all start from
the rules' multiplayer defaults (`[MultiplayerDefaults]` and the rest of
`RULES.INI`) each time. The only exception is the game speed, which is the
general game option `GameSpeed=` in `[Options]` of `SUN.INI`, shared with the
options dialog.

In the reTS engine the skirmish screen reads `Handle`, `Side` (matched against
the house names, first house if missing) and `Color` (0 if missing, limited to
the eight player colours), and `[Options] GameSpeed=` (0 to 6). Writing the
file back is not implemented yet. Firestorm uses the same file and keys; no
difference is known.

## Red Alert 2 and Yuri's Revenge: one options block per screen

Not yet implemented in the reTS engine. Both games
keep one copy of the same options block for each of three setup contexts, in
the game's settings INI (`RA2.INI` for Red Alert 2, `RA2MD.INI` for Yuri's
Revenge):

| Section | Setup context |
| --- | --- |
| `[Skirmish]` | Skirmish against the AI |
| `[LAN]` | Local-network game |
| `[WonlinePref]` | Online lobby |

The player's own handle, colour and side stay in `[MultiPlayer]`, as in
Tiberian Sun.

### The option keys

When a key is missing the value comes from the loaded rules, except `ScenIndex`.

| Key | Type | Value when missing |
| --- | --- | --- |
| `GameMode` | integer | the first multiplayer game mode in the list |
| `ScenIndex` | integer | 0 |
| `GameSpeed` | integer | the rules' game speed |
| `Credits` | integer | the rules' multiplayer starting money |
| `UnitCount` | integer | the rules' multiplayer unit count |
| `ShortGame` | boolean | the rules' short-game setting |
| `SuperWeaponsAllowed` | boolean | the rules' super-weapons setting |
| `BuildOffAlly` | boolean | the rules' build-off-ally setting |
| `MCVRepacks` | boolean | the rules' MCV-redeploy setting |
| `CratesAppear` | boolean | the rules' multiplayer crates setting |

Booleans are written as `yes` and `no`, integers in decimal. Reading and writing
use the same keys in the same order.

### The seven slots

After the scalars come `Slot01` to `Slot07`, each a comma-separated list of
**three integers**. When read, each slot starts from a default and any number
present in the line overwrites its position; absent numbers keep the default:

- the second and third numbers default to -2;
- the first number defaults to 6 for `Slot01` in `[Skirmish]` and 1 for the
  other `[Skirmish]` slots; in `[LAN]` and `[WonlinePref]` it defaults to 2 for
  every slot.

A line with one number sets the first position only; with two, the first two. A
missing key leaves all three at the defaults. The write always emits all three.
There is no `Slot00`. What the three numbers mean is not established; they are
stored and written back unchanged.

### Red Alert 2 against Yuri's Revenge

Same keys, sections and slot rules. Differences seen: the preference
set starts with game speed 0 in Red Alert 2 and 1 in Yuri's Revenge before any
file is read, and Yuri's Revenge forgets its cached INI section before reading
each block. Before any file is read each block starts at 10000 credits, 10
units and all five switches on.

## Why this is not one contract

The Tiberian Sun settings reader has none of the per-screen sections or the
`Slot` keys, so keys from one generation should not be expected in the other's
INI. Both generations also keep serial and modem settings, outside this page.
