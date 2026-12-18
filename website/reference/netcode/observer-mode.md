---
sidebar_position: 2
title: Observer mode
description: >-
  What the Red Alert 2 and Yuri's Revenge multiplayer observer (spectator) does: the lobby slot, how start positions, starting units and scoring treat it, and the interface differences. Not in the reTS engine yet; Tiberian Sun and Firestorm have no observer. Described for those games; parts not yet confirmed.
last_verified: 2026-12-14
---

# Observer mode

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** —
no observer mechanism exists in these games, and none
is implemented in the reTS engine. **Red Alert 2 and Yuri's Revenge** — not in
the reTS engine yet (planned milestone M5). Everything below is read from the
those games and is not yet confirmed in play; items marked
"Yuri's Revenge only" are in that game only. Nothing on this page has
been compared against the original game running side by side.*

*Not yet implemented in the reTS engine.*

Red Alert 2 and Yuri's Revenge let a player join a multiplayer match as an
observer: a participant who watches and owns no army. Tiberian Sun and
Firestorm have nothing like it. This page covers how
an observer is chosen and how the rest of the game treats one. It does not cover
the pictures and pixel layout of the lobby and interface.

## Choosing to observe

The multiplayer lobby has an **Observer** entry for a player slot. A slot taken
as observer is shown with:

- the country entry "Observer" (country value -3) and no choice of country;
- the grey observer colour (colour value 8) in the colour list;
- the observer team (team value 4 in the team list; the game stores an
  observer's team as -1 internally);
- the start position "Random" alone (position value 8 in the list), since an
  observer takes no starting position of its own.

The rest of the lobby treats any slot with team -1 as an observer when it fills
drop-down lists, checks colours and counts players.

## What the game does differently for an observer

All of this is confirmed for Red Alert 2 and Yuri's Revenge unless noted.

| Area | Behavior |
| --- | --- |
| Start position | The first house placed gets a random start cell. Every later house gets the free cell farthest from the cells already taken. An observer takes no cell of its own: it is shown a start cell (a random one if it is placed first) and the next house placed gets that same cell. Yuri's Revenge also records which house took each cell. |
| Starting units | The starting-unit money (unit count times the average cost of start-eligible units and infantry) is handed out to every house except passive houses and observers. Observers get nothing. |
| Teams | The lobby builds a dedicated team for observers first, then one team per player slot. |
| End-of-match scoreboard | Houses that are passive or the observer are left out. A house that was not defeated is the winner, and its score is raised: with `s` the accumulated score, the shown score is a random number between `s/2` and `s`, plus `s/2`, plus `s` (so between about 2 and 2.5 times `s`). |
| Defeat messages | The "player defeated" message and the "you have lost" voice are not played for the observer. |
| Diplomacy panel | The observer's row is drawn in light grey with the observer flag. When the local player is the observer, the alliance check boxes are hidden. |
| Credits readout (Yuri's Revenge only) | Instead of money, the observer sees the elapsed game time as hours:minutes:seconds, and the money-tick sound is not played. The clock is capped at 99 hours. |
| Sidebar (Yuri's Revenge only) | The observer panel uses its own artwork: one picture per side (Allied, Soviet, Yuri) and one per country, with an observer palette. |

## Watching after you lose ("ObiWan" state)

A different state, not tied to the lobby, applies to a player who has been
defeated in a multiplayer game. When your own house is defeated the game:

- stops you chatting to individual players (messages go to everyone);
- reveals the whole map and turns the radar on;
- closes the planning mode, clears your map beacons and disables placing
  beacons;
- disables the alliance and give-up check boxes on the diplomacy panel, and
  shows give-up as ticked;
- stops recalculating radar availability and spy-satellite state for you;
- lets you see through fog of war (nothing is reported as fogged).

The defeat messages and voice for you are skipped if you were also the observer.
In Yuri's Revenge, other defeated houses also get full vision.

## Not yet confirmed

- Where the original game marks a house as "the observer house" for the tests
  above is not yet confirmed (the places that read it are), so it is not yet
  confirmed how a lobby observer slot becomes that house.
- Whether an observer survives saving and loading is not known.
- Most interface behaviors above are described for Yuri's Revenge; whether Red
  Alert 2 matches them in every detail is not yet confirmed.
