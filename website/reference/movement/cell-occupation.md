---
sidebar_position: 2
title: Cell occupation and sub-cell spots
description: >-
  How each cell records what stands on it: the object chain and flag byte on the ground and on a bridge deck, the infantry sub-cell spots, the owner stamp, and the graded cell-entry verdict that pathfinding shares. Verified: Tiberian Sun and Firestorm (implemented in the engine). Red Alert 2 and Yuri's Revenge: partly confirmed, not yet in the engine.
last_verified: 2026-12-14
---

# Cell occupation and sub-cell spots

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun** and **Firestorm** are implemented in the reTS engine as described here (no retail capture comparison exists for this system yet). **Red Alert 2** and **Yuri's Revenge** are not in the engine yet (planned milestone M5). For them, the spot indexer, the occupancy flag bits, the owner stamp and its reset rule, and the deck-versus-ground choice were confirmed and match Tiberian Sun; the cell-entry verdicts have not been compared and are not yet confirmed.*

Every cell keeps a record of what is standing on it. Pathfinding, unit placement and movement read it before anything moves, deploys or builds. A cell has two such records: one for the ground, and one for a **bridge deck** over it.

## What each layer holds

- an **object chain**: the objects currently marked on that layer;
- a **flag byte** describing what kinds of thing occupy it;
- an **infantry owner**: the house that owns the infantry standing there (none by default).

A separate cell count, **objects on or beside the cell**, is kept for every cell. A footprint of one cell counts on its eight neighbours and itself; a building counts across its foundation plus a one-cell ring. The path search may leave its subzone corridor wherever this count is not zero, which is how it routes around buildings.

### Chain order

A building is appended to the **end** of the chain; anything else is inserted at the **head**. So the order of marking decides the chain order. The "object at a cell" lookup picks, in this order: an aircraft if one is present; otherwise the unit-or-infantry whose position within the cell is nearest the cell's top corner (the first in the chain wins a tie); otherwise a terrain object.

## Flag byte

| Bit | Meaning |
|---|---|
| 0x01 | spot 0 (centre) |
| 0x02 | spot 1 (never set by infantry, see below) |
| 0x04, 0x08, 0x10 | spots 2, 3, 4 |
| 0x20 | a vehicle is on the cell |
| 0x40 | an aircraft on the ground, or another object with no bit of its own |
| 0x80 | a building footprint cell |

The low five bits are "the spot bits"; the three infantry-usable ones (0x1C) are what most checks look at.

- **Infantry** set the bit of their spot and write their house into the owner field.
- **Vehicles** set 0x20.
- **Landed aircraft** set 0x40. Aircraft that are airborne mark nothing.
- **Buildings** set 0x80 on every foundation cell.
- **Terrain objects** (trees and similar) put themselves in the chain of every cell of their foundation, but set flag bits only on their own cell. The bits come from the type's `TemperateOccupationBits` / `SnowOccupationBits` keys (according to the scenario's theater): bit 1 of the key sets spot 2, bit 2 sets spot 3, bit 4 sets spot 4.

Unmarking clears the same bit the mark set.

## Ground or deck?

An object is put on the deck layer when the cell is under a bridge **and** the object's height is at least the ground height plus the bridge height. Clearing is slightly different for infantry and vehicles: the clear side tests only the height, not whether the cell is under a bridge. So an object standing high over a cell with no bridge sets the ground record but clears the deck record, leaving a stale ground bit. This asymmetry exists in Tiberian Sun and is reproduced in the engine; the original Red Alert 2 / Yuri's Revenge has the same structure for infantry.

## Sub-cell spots: four infantry to a cell

A cell is 256 leptons wide. An infantry's position inside the cell is converted to a spot:

- If the position is **less than 60 leptons** from the cell centre (128,128), the spot is 0.
- Otherwise the quadrant is read: low X and low Y gives spot **0**, high X and low Y gives **2**, low X and high Y gives **3**, high X and high Y gives **4**.

So the spot numbers produced are 0, 2, 3 and 4. **Spot 1 is never produced**, and spot 0 does double duty as "centre or the low-X/low-Y corner". When a soldier is placed in a cell at ground height, it is moved to the standing point of its spot:

| Spot | Standing point inside the cell |
|---|---|
| 0 | (128, 128) |
| 1 | (64, 64), never used by the indexer |
| 2 | (192, 64) |
| 3 | (64, 192) |
| 4 | (192, 192) |

A spot counts as free when its bit is clear, except spots 0 and 1, which are never reported free. Looking for a free place, a request is refused if the cell has a vehicle, or a monolith-bit object (unless it is an open gate). Otherwise, if the wanted spot is occupied, the others are tried in a fixed nearest-first order; for spot 0 one of four orders is drawn from the scenario random generator.

## The infantry owner

Setting an infantry's bit also writes its house into the layer's owner field. Clearing an infantry's bit clears the owner only when **none of the three bits 0x1C remain**. Two quirks follow, both reproduced in the engine:

- A soldier on spot 0 does not keep the owner alive after others leave.
- A tree whose occupation bits set spot 2, 3 or 4 keeps 0x1C non-zero, so once a passing soldier has written an owner on that cell it is never cleared.

The owner field is used by the cell-entry test below (to see whether the soldiers there are allies). The cell's separate **owner** field (used for wall ownership) is unrelated.

## The cell-entry verdict

Before moving into a cell, each mover type asks "can I enter?" The answer is graded. From best to worst:

1. Clear.
2. Blocked only by something cloaked.
3. Blocked by something moving (a transient block).
4. Closed gate (an allied one).
5. Destroyable friendly obstacle.
6. Destroyable obstacle.
7. Temporarily blocked.
8. Impassable.

A step into a tunnel cell's mouth can be refused by the tunnel's allowed-direction check; asking about the tunnel exit itself answers yes only if a distinct exit exists. A cell whose ground cost for the mover's speed class is 0 is impassable (unless the mover is tethered or the step is onto a deck).

### Common structure

The test walks the occupant chain of the relevant layer and keeps the worst verdict found. Impassable cases return immediately.

- **Vehicles** (units): consider walls (crushable walls for crushers, otherwise only wall-breaking weapons), crates (AI cannot enter), gates (an open one is passable; a closed allied one gives verdict 4; an enemy one is verdict 6, or impassable if unarmed), invisible and Firestorm wall buildings, bibs, and docks of refineries for harvesters. An allied moving object gives verdict 3, or impassable if it is heading straight at the mover within two cells; a stationary allied object gives verdict 7 (impassable if a building). An enemy object that is cloaked gives verdict 2; a crushable one is simply driven over by a crusher; otherwise an unarmed unit gets impassable and an armed one verdict 6 (a tree is verdict 6 only if the unit's weapon can fell trees). With nothing else in the way, any flag bit in 0x3F makes the cell verdict 3 if a vehicle or allied infantry is there; for a non-crusher with an anti-ground weapon, verdict 6; otherwise impassable.
- **Infantry**: walls need a wall-destroying weapon; large tiberium crystals are impassable; allied infantry or vehicles there give verdict 3 (7 when three stationary allied infantry are present); enemy infantry or enemy owner stamps give verdict 6 for a soldier that can do damage, else impassable. A cell where all three infantry spots (0x1C) are taken is impassable. Engineers and capturing soldiers walk into the building they are targeting.
- **Aircraft**: always clear, except that a player's aircraft in a normal game cannot enter shrouded cells (unless on a loan or leaving the map with its team).

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (milestone M5). In the original RA2/YR the spot indexer, the 60-lepton centre test, the spot-bit layout, terrain bits, owner write and the 0x1C reset rule, and the height-only clear test are the same as Tiberian Sun. The per-mover cell-entry verdict chains for RA2/YR are not yet confirmed here. Firestorm is the same as Tiberian Sun for everything on this page.

## Corrections

If you can show that a claim here differs from the original games, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
