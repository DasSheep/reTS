---
sidebar_position: 2
title: House alliances — the diplomacy relation
description: >-
  How a house decides whether another house is an ally, how an alliance is formed and broken, the "can't ally your last enemy" rule and the AI "paranoid" coalition. Verified: Tiberian Sun (implemented in the reTS engine). Red Alert 2 and Yuri's Revenge: differences noted for those games, not in the engine yet.
last_verified: 2026-12-14
---

# House alliances — the diplomacy relation

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun** — implemented in
the reTS engine (alliance bitmask, forming, breaking, the eligibility rule, the
paranoid coalition, the trigger and network wires). **Firestorm** — same code
path as Tiberian Sun; no Firestorm-specific difference is known. **Red Alert 2
and Yuri's Revenge** — not in the reTS engine yet (planned milestone M5); the
differences listed below are confirmed for those games and are not yet
confirmed in play. Nothing on this page has been compared against the original
game running side by side.*

This page covers how a house stores and tests "is that house my ally", how an
alliance is formed and broken, the rule that can refuse a new alliance, the
mechanic that makes computer houses band together against humans, and the
places that trigger a diplomacy change. It does not cover diplomacy strategy or
how the AI uses its anger score.

## The relation: a directional bitmask

Each house keeps its allies as one 32-bit mask, one bit per house, indexed by
the house's slot in the game's house list. The relation is **directional**:
"A considers B an ally" is a bit in A's mask and says nothing about B's mask. A
mutual alliance is two separate facts that happen to both be true.

The test is a plain bit check with two special cases: a house is always its
own ally, and the "no house" index is never anyone's ally.

Each house also carries a second copy of the mask in its scenario "control"
block. It is written only while a scenario is being set up (see the quirk
below).

## Forming an alliance: `Make_Ally` is one-sided

Forming an alliance sets only the **caller's** bit for the target. Order of
events:

1. If the eligibility rule (below) refuses, nothing happens.
2. The caller's bit for the target is set and the caller's threat map is
   recalculated.
3. The caller's accumulated anger toward the target is cleared.
4. If the caller's current enemy was the target, the enemy is dropped.
5. While a scenario is loading, the control copy of the mask gains the bit too,
   and the routine stops here.
6. Otherwise (a game in progress):
   - If the caller is a human player, `[AI] Paranoid=` is on (default yes) and
     the target is not a passive house, the computer houses go "paranoid"
     (below).
   - Every object the caller owns that is currently targeting something now
     belonging to an ally drops that target.
   - If `[AudioVisual] AllyReveal=` is on (default yes) and the new ally is the
     local player, everything the caller owns reveals the area around it to the
     player.
   - In a multiplayer game, when the caller is human and the target is not
     passive, an "has allied" message is shown; if the caller is the house the
     local player controls, the "alliance formed" announcement plays.

## Breaking an alliance: `Make_Enemy` is two-sided

Unlike forming, breaking is **not** refused by the eligibility rule. Steps:

1. In a multiplayer game, if either house is a passive (multiplayer-passive)
   house, the call does nothing at all.
2. The caller's anger toward the target goes up by one. This happens before the
   code checks whether they were allied.
3. Only if the caller was allied to the target:
   - The caller's bit for the target is cleared and its threat map recalculated.
   - If the target had reciprocated, the target's bit for the caller is cleared
     as well, its threat map is recalculated, and the target is angered **at
     itself** by one. That self-anger has no lasting effect beyond making it
     look for a new enemy.
   - In a multiplayer game outside scenario setup, when the caller is human, an
     "is at war" message is shown, plus the "alliance broken" announcement if
     the caller is the house the local player controls.

### Quirk: breaking an alliance during setup wipes the control mask

When a scenario is being set up, breaking an alliance is meant to clear the one
bit in the caller's control mask. The original game uses a logical "not" where a
bit-wise one was intended, so it ANDs the whole control mask with zero and
**clears every bit**. The reciprocal side is written correctly and clears only
its one bit. The reTS engine reproduces this. It only matters if a trigger or
script breaks an alliance while the scenario is still loading.

## The eligibility rule: you cannot ally your last enemy

In order, the first test that fires decides:

| Order | Test | Result |
| --- | --- | --- |
| 1 | The caller is already allied to the target (this includes itself) | Refused |
| 2 | A scenario is being set up | Allowed, no further checks |
| 3 | The caller is defeated | Refused |
| 4 | Count the houses that are neither defeated nor passive, and how many of those the caller already treats as allies (itself included); allying the target would leave the caller allied to every one of them | Refused |

Rule 4 is "you cannot ally your last enemy". In a strict one-on-one game a
house can never ally its only opponent. Passive houses (neutral/special) and
defeated houses are ignored in the count.

## The paranoid coalition

A "paranoid" sweep makes every computer house that is not defeated ally with
every other house that is not human and not defeated, and break with every
human house. Each house swept is flagged paranoid. The sweep ignores the passive
flag.

It runs when:

- a human player forms an alliance (see step 6 above), with `[AI] Paranoid=`
  on; or
- a computer house whose IQ equals the rules' maximum IQ is defeated, with
  `[AI] Paranoid=` on.

(The original also runs it when a human's slot is handed to the computer while
replaying a recording; the reTS engine has no recordings yet.)

## What triggers a diplomacy change

| Source | What it does | In the reTS engine |
| --- | --- | --- |
| A house's `Allies=` key in the scenario | Read when the house loads: the house first allies with itself (no effect), then with each listed house. During setup nothing is refused except an existing ally. If the key is absent, the house keeps whatever its `Allies` already held. | Yes |
| Special house in multiplayer | At the end of multiplayer setup every house and the special house ally with each other, in both directions. | Yes |
| Trigger actions `Make Ally` / `Make Enemy` | The action runs the change in **both directions** between the trigger's house and the named house. | Yes |
| Network "ally" event | Toggles: if the sender already counts the named house as an ally it breaks the alliance, otherwise it forms one. | Yes |
| Clan squads (online play) | Two lists of player names; every human named in the same list is allied with every other in that list. | Not yet implemented in the reTS engine |

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (planned milestone M5). The reference
the two games show the same alliance bitmask, forming and breaking
steps, eligibility rule and the same control-mask quirk, with these
differences (not yet confirmed by play):

- In multiplayer, no house may ally with a house of the Civilian side
  (an extra refusal after test 1).
- Forming and breaking take an "announce" flag; the paranoid sweep calls them
  with it off. The announcements differ ("alliance formed", "enemy alliance
  formed" when the local player is not part of it, "requesting alliance" while
  the other side has not answered, "alliance broken").
- The player's sight is lifted off the map while an alliance changes and
  restored afterwards, so shroud is recomputed for the new allies. The
  "ally reveal" step of Tiberian Sun is not in the Make-Ally routine.
- Forming only triggers the paranoid sweep in a multiplayer game, and the sweep
  itself only runs when the rules allow alliances (or the game mode asks for
  it).
- Computer houses also run the sweep when they start building a base or find a
  base centre in a multiplayer game.

Whether Yuri's Revenge differs from Red Alert 2 here is not yet confirmed.
