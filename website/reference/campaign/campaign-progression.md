---
sidebar_position: 1
title: Campaign progression, mission win, and the variable store
description: >-
  How a won campaign mission picks the next mission, what state carries across, and the global and local variables that campaign scripting reads and writes. Verified: the variable store is implemented in the reTS engine for Tiberian Sun; the win-to-next-mission flow is documented from the original game and is not yet implemented. Red Alert 2 and Yuri's Revenge are not in the engine yet.
last_verified: 2026-12-14
---

# Campaign progression, mission win, and the variable store

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun** — the variable
store (global and local flags, the `[VariableNames]` reader, set/clear,
trigger events, timer reset) is implemented in the reTS engine. The win flow
(next-mission choice, carry-over of money, flags and timer) is described from
the original game and is **not yet implemented in
the reTS engine**. **Firestorm** — same flow and code; the only difference
found is the map-select file name. **Red Alert 2 and Yuri's Revenge** — not in
the reTS engine yet (planned milestone M5); the original game shows the same
flow with the differences listed in the last section, not yet confirmed in
play. Nothing here has been compared against the original game running side by
side.*

This page covers the moment a campaign mission is won: how the next mission is
chosen, what survives into it, and the two arrays of named on/off flags
campaign scripting uses. It does not cover the map-room's pictures, music and
voice, or the wider trigger system beyond the cases that touch the flags.

## What happens when a mission is won

Not yet implemented in the reTS engine (the engine currently ends a campaign
game at the win itself). In the original, winning a mission runs these steps in
order:

1. In a multiplayer game: show the multiplayer score screen and stop. None of
   the campaign steps below run.
2. Play the scenario's win movie.
3. Unless the replay of a recorded game is running: show the score screen
   (skipped by `SkipScore=yes`), then the post-score movie and the pre-map-select
   movie if the mission names them.
4. `OneTimeOnly=yes`: the game ends here (back to the menu).
5. `EndOfGame=yes`: play the campaign's final movie, roll the credits, end the
   game.
6. Otherwise choose the next mission (next section), store the carry-over
   state, advance the scenario counter, load the next mission and apply the
   carry-over state to it.

The one-time-only check runs before the end-of-game check; if both are set, the
campaign ends without credits.

All of these keys are in the mission's `[Basic]` section.

## Choosing the next mission

Two ways, selected by `SkipMapSelect=`:

- **`SkipMapSelect=no` (default): the map-room.** The player sees the
  map-select screen and clicks a destination. This is a full presentation
  (movie, overlays, targets, text, sound) and is not described here.
- **`SkipMapSelect=yes`: automatic.** The engine takes `NextScenario=`, or
  `AltNextScenario=` when **global variable 1 is set**, and looks for it among
  the options of the current stage.

Both ways end the same: the chosen mission's file name becomes the next scenario
and the current stage number is updated.

### Automatic resolution

1. Load the map-select file fresh and build the list of stages for the player's
   side.
2. If the current stage number is not a valid stage, fail. The next scenario
   name is not touched.
3. Blank the next scenario name.
4. Walk the current stage's options in order. For each option, find the stage it
   names; if that stage's `Scenario=` equals the wanted file name (case
   ignored), make it the next scenario, set the stage number to that stage, and
   stop.
5. If nothing matched, the name stays **blank**: a wrong `NextScenario=` does not
   fall back to the previous value, it clears it. The game then reports that it
   cannot start the selection.

So an unknown current stage keeps the old name, while an unmatched key clears it.

### The map-select file

One file per game and side is read; the side's section holds the stage list.

| Game | File |
| --- | --- |
| Tiberian Sun | `MAPSEL.INI` |
| Firestorm | `MAPSEL01.INI` (the add-on number, two digits) |
| Red Alert 2 | `MAPSEL.INI` (not yet confirmed) |
| Yuri's Revenge | `MAPSELMD.INI` (not yet confirmed) |

In the side's section (`GDI` or `Nod` in Tiberian Sun) the keys `1`, `2`, ...
up to `100` each name a stage label, and the first missing number ends the list.
A stage's number is its position in that list, counted from 0. Each stage label
has its own section:

| Key | Meaning |
| --- | --- |
| `Scenario=` | The mission file this stage loads. |
| `0` ... `255` | Options: each names another stage label this stage can lead to. |
| `MapVQ=`, `VoiceOver=`, `ClickMap=`, `Overlays=`, `Targets=`, `Description=`, `Text1` ... `Text7` | Map-room presentation only. There is no `Text0`. |

The stage list is read again from the file each time it is needed; it is not
kept between missions.

## What carries over

Five things pass from the won mission to the next, stored just before the next
scenario starts and applied once it has loaded:

- all **50** global variables;
- the player's spendable money;
- the mission timer;
- the player's difficulty (handicap);
- the stage number.

Applying them, in order: restore the 50 globals; compute the carried money and
give it to the player (it is also added to the house's initial credits); set the
difficulty handicap again; restart the mission timer only if the new mission has
`TimerInherit=yes` and the stored time is above zero; set the stage number.

### Carried money

1. Take the stored spendable money.
2. Multiply by the **new** mission's `CarryOverMoney=` (a decimal; read values
   above 1.0 are limited to 1.0; default 0, so nothing carries unless the
   mission asks).
3. If the new mission's `CarryOverCap=` is not `-1`, limit the result to the cap
   (default 0, so a mission that sets only `CarryOverMoney=` carries 0 unless it
   also sets the cap to `-1`).
4. Truncate toward zero.

## The variable store

Every scenario has two arrays of named flags, each flag one on/off value:

- **Global variables** — 50 slots. Names come from `[VariableNames]` in the
  rules database (`index=name`); values start clear and are set by scripting.
  They are cleared on every scenario start, and reach the next mission only
  through the carry-over step above. The reTS engine does not read the global
  names yet; the numbers work.
- **Local variables** — 50 slots in Tiberian Sun and Firestorm. Names **and**
  initial values come from the mission's own `[VariableNames]`:
  `index=name,value`, where value 0 is off and any other number is on. If the
  value is left out, the slot keeps its current value. The names are cleared at
  every mission load, so a slot not listed has no name.

Both are implemented in the reTS engine.

**Setting a flag.** Setting a flag to the value it already has does nothing.
A real change marks the store as changed for this frame and walks every trigger
that has a global- or local-set/cleared event for that index, restarting its
elapsed-time and random-time timers. It does not fire the trigger by itself;
but in the same frame's trigger pass the flag-changed mark makes the
set/cleared events get tested, and the trigger fires if the event holds.
Out-of-range indexes are ignored.

**Reading a flag.** The trigger events `Global is set`, `Global is clear`,
`Local is set` and `Local is clear` test one flag by index. Reads of an
out-of-range index are an edge case: the original leaves its result variable
uninitialized there, so the outcome is whatever happened to be in it; the reTS
engine treats an out-of-range flag as clear.

**Who changes flags.** Trigger actions and team missions each have a set and a
clear for globals, and a set and a clear for locals.

**Saving.** Local variables are written back to the mission's `[VariableNames]`
when a map is saved (only named ones, as `index=name,0/1`); globals are never
written. A global value lasts across missions only through the carry-over step.

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (planned milestone M5). The reference
the original game shows the same win flow, the same carry-over of the same five items with
the same money formula, the same automatic resolution, and 50 globals in both
games. Differences seen, not yet confirmed in play:

- Yuri's Revenge has **100** local variables; Red Alert 2 has 50.
- The map-select file is `MAPSELMD.INI` in Yuri's Revenge (see above).
- The win flow adds RA2/YR-only steps: speech and sound are faded and stopped
  first; and in an online game with a rematch-capable mode the game is set up
  again instead of ending. An extra check (not yet identified) can also end
  the game before the one-time-only test.
