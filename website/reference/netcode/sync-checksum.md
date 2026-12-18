---
sidebar_position: 1
title: Multiplayer sync checksum
description: >-
  The game-state digest each peer computes to detect desyncs: the exact fold, the position/facing values, the walk order, and what is deliberately not checksummed. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine and compared with the original game, frame by frame). Red Alert 2 and Yuri's Revenge: not in the engine yet, differences noted for those games.
last_verified: 2026-12-14
---

# Multiplayer sync checksum

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** —
implemented in the reTS engine. The per-frame checksum was compared with the
original game's own for 3,000 frames of each of seven missions (Tiberian Sun
and Firestorm), eleven action scenes and two factory scenes, with no frame
differing. **Red Alert 2 and Yuri's Revenge** — not in the reTS engine yet
(planned milestone M5); the original game shows the same algorithm with one
addition (a sync log), not yet confirmed in play. The network side (sending
and comparing checksums between machines) is not yet implemented in the reTS
engine.*

In a lockstep RTS every machine runs the whole simulation and only commands
cross the network, so the simulations must stay bit-identical. The engine's
tripwire is a 32-bit checksum of the game state, computed every frame and
compared between players. This page documents what goes into it, in which
order, and what is left out.

## When it runs

The checksum is computed once per frame in networked games, before that
frame's orders are queued, and stored in a history of the last 256 frames
(indexed by frame number modulo 256). Solo games (campaign and skirmish) skip
it. Two consequences:

- A solo game has no sync value; a tool that wants one has to compute it from
  the same state.
- Computing it **consumes one draw from the scenario's synchronized random
  number generator** (the last step below), so a networked game's random
  sequence differs from a solo game given the same commands. The checksum is
  part of the simulation, not a passive observer.

## The fold

Each step folds one 32-bit contribution into the accumulator, which starts
at 0:

```text
crc = rotate_left(crc, 1) + contribution        (32-bit, wrapping)
```

(The original writes this as shift left, add the value, add the bit that fell
off the top; the result is the same.) Because of the rotation, both the order
of the objects and each value matter.

## Per-object contribution

Soldiers, vehicles and buildings contribute a packed position plus facing:

```text
contribution = (X / 10) + ((Y / 10) << 16) + facing
```

| Field | Detail |
|-------|--------|
| `X`, `Y` | The object's world position in leptons (256 per cell). Each is divided by 10 with ordinary truncating integer division, so the position is coarsened to 10-lepton steps. |
| `Z` | Not used. Height never enters the checksum. |
| `facing` | The object's current body facing as an 8-bit direction: the 16-bit value rounded to the nearest of 256 steps. |

Vehicles add **two** facings into their single contribution: the body facing
and the turret facing. Any other facing a unit tracks is not included.

## Walk order

The containers are folded in this fixed order; the order of objects inside each
container is part of the result.

1. All infantry, in the order they were created.
2. All vehicles: position + body facing + turret facing.
3. All buildings: position + facing.
4. Every object in each of the map layers, layer by layer. Each contributes its
   packed position plus its **object-kind number** in place of a facing. (The
   reTS engine walks four layers: underground, ground, air, top.)
5. Every object in the logic list, same contribution as step 4.
6. One draw from the scenario's random number generator.

Aircraft, terrain and the other kinds are reached through steps 4 and 5, since
they have no list of their own in the first three steps. Houses are **not** in
the list: no credits, power or other per-house value is checksummed.

The original skips one cosmetic object: the short "move flash" animation shown
when you give a move order (identified by an animation id of -2) is left out of
steps 4 and 5. The reTS engine has no such flash object, so there is nothing to
skip.

## The random draw at the end

The final contribution is one fresh value from the synchronized scenario
generator, which each peer seeds identically. If two machines have drawn a
different number of random values at any point in the past, their generators sit
at different places, and this last draw reveals it even if all positions and
facings agree.

## What is not checked

- No health, credits, power, mission or targeting state. A difference in those
  goes unnoticed until it changes a position, a facing, which objects exist, or
  how many random numbers were drawn, which in a lockstep simulation it
  eventually does.
- No height.
- Positions to 10-lepton and facings to 1/256 turn precision only.

The checksum tells you that simulations have diverged, not where.

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (planned milestone M5). The reference
both games use the same fold, the same walk order (infantry,
vehicles, buildings, layers, logic list, random draw, with no per-house step),
the same move-flash exception and the same 256-frame history. The only
difference found is that after computing the checksum the game also records a
detailed sync log of every house and object for that frame, used when
diagnosing a desync. That log does not enter the checksum. Whether Red Alert 2
and Yuri's Revenge differ from each other here is not yet confirmed.

## Related

- [Damage pipeline](/reference/combat/damage-pipeline) — why exact integer
  truncation order matters to lockstep bit-exactness.
