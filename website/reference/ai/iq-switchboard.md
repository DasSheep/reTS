---
sidebar_position: 1
title: The [IQ] switchboard
description: >-
  The rules-file [IQ] block that assigns a difficulty rung to each autonomous AI behavior, the per-house IQ value compared against it, and which behaviors read each rung. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine, except two rungs). Red Alert 2 and Yuri's Revenge: not in the engine yet, differences noted for those games.
last_verified: 2026-12-14
---

# The [IQ] switchboard

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** —
implemented in the reTS engine, with two rungs not yet wired (`ContentScan`,
`Aircraft`; see below). Both games use the same code path; no Firestorm-specific
difference is known. **Red Alert 2 and Yuri's Revenge** — not in the reTS engine
yet (planned milestone M5); the original game shows the same block and the
same readers, with the small differences listed at the end, not yet confirmed
in play. Nothing here has been compared against the original game running side
by side.*

`[IQ]` in the rules file is the AI-autonomy ladder. Each house has an IQ number;
each autonomous computer behavior has a rung in `[IQ]`; a behavior is allowed
for a house whose IQ is at or above the rung. This page covers the block, how
the house IQ is set, and which behavior reads which rung. It does not cover what
a behavior does once allowed.

## The eleven keys and their built-in defaults

If the rules file has no `[IQ]` section, every rung keeps its built-in default.
If the section exists, each missing key also keeps its default. The engine's
defaults (what a rules file that omits a key gets) are:

| Key | Default | Behavior |
|-----|--------:|----------|
| `MaxIQLevels` | 5 | highest IQ level; also the IQ given to computer houses in multiplayer and skirmish |
| `SuperWeapons` | 4 | computer fires its super weapons |
| `Production` | 5 | computer starts building a base on its own |
| `GuardArea` | 4 | newly produced units start in guard-area mode |
| `RepairSell` | 3 | computer may repair or sell damaged buildings |
| `AutoCrush` | 2 | computer units crush enemies they can run over |
| `Scatter` | 3 | units scatter from incoming threats |
| `ContentScan` | 4 | a transport's cargo counts toward its target value |
| `Aircraft` | 4 | (no reader; see below) |
| `Harvester` | 3 | computer replaces lost harvesters |
| `SellBack` | 2 | computer may sell buildings (compared with tech level, see below) |

The shipped `RULES.INI` of each game sets its own values; mods can change them.
This page does not list the shipped values.

## How a house gets its IQ

- The house section's `IQ=` key (default 0) is read when the house loads.
  A value **above** `MaxIQLevels` is reset to **1**, not clamped to the cap.
  Values in range, including 0, are kept.
- In multiplayer and skirmish, each computer house is then set to
  `MaxIQLevels`, so it clears every rung. Human slots keep what they were given.
- A house also keeps a copy of its IQ in its scenario control block (written
  when the house loads from the scenario).

## What each rung gates

All checks are "house IQ >= rung" unless noted.

| Rung | Effect in the reTS engine |
|------|---------------------------|
| `Production` | A computer house (not human) that is not yet building a base starts building, and is marked started and alerted, once its IQ reaches the rung. |
| `SuperWeapons` | The computer's super-weapon logic runs when the game is not a campaign (any multiplayer or skirmish game), **or** the IQ reaches the rung. So in skirmish and multiplayer this rung never blocks anything. |
| `GuardArea` | A unit or soldier whose house IQ is below the rung gets plain Guard instead of Guard Area, unless it has the guard-area veteran ability (vehicles). Vehicles in a team always get plain Guard. |
| `RepairSell` | The outer gate of the building repair/sell decision: below the rung the house does neither. Also requires the building not to be under construction or being sold. |
| `AutoCrush` | A computer-owned crusher only picks crushing a target when its house IQ reaches the rung; it never crushes on Hard difficulty or a disguised spy. Human-controlled units are not gated by IQ: they need the auto-crush rule or type flag instead, which the reTS engine does not ask yet. |
| `Scatter` | A unit scatters from a threat when its house IQ reaches the rung, or it has the scatter ability. Elite veterancy, the "no kidding" case and the general scatter rule scatter them regardless. |
| `Harvester` | Gate on the computer's decision to queue another harvester, together with: Tiberium not short, house not human, and refineries (times 1 in campaign or on Hard, times 2 otherwise) outnumbering harvesters. |
| `SellBack` | **Not an IQ comparison.** The sell-back test compares the house's *tech level* with this rung, adds a random roll of 0-50 against the tech level, and also needs the building to be ticked off, untagged, not a building factory, below the "red" health threshold, and (outside campaign) allowed to sell. It only runs when the house has too little money to repair. |
| `ContentScan` | **Not yet implemented in the reTS engine.** In the original, a transport's cargo counts toward its value when the difficulty's `ContentScan=` flag is on or the house IQ reaches this rung. |
| `Aircraft` | **No reader.** Read from the file but nothing in the Tiberian Sun or Firestorm engine uses it, despite the comment in the shipped file. |

## Other places that set IQ directly

- A defeated computer house whose IQ equals `MaxIQLevels` makes the computer
  houses go "paranoid" (see [House alliances](/reference/ai/house-alliances)).
- Playing back a recording turns a human slot over to the computer at
  `MaxIQLevels`; the reTS engine has no recordings yet.

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (planned milestone M5). The reference
both games have the same eleven keys with the same built-in defaults
and the same readers for production, super weapons, repair/sell, sell-back
(tech level, not IQ), guard-area, crush, scatter, content scan and harvester,
and likewise no reader for `Aircraft`. Differences seen (not yet
confirmed in play):

- A second harvester path: when the house has no refinery type to build, or in
  the alternate branch, the limit comes from per-difficulty rules
  (harvesters per refinery, slave-miner number) instead of the refinery
  count, with the same IQ gate.
- Vehicle guard-area also honors a per-type "default to guard area" flag.

Whether Red Alert 2 and Yuri's Revenge differ from each other here is not yet
confirmed.
