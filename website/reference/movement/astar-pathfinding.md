---
sidebar_position: 1
title: A* pathfinding
description: >-
  How a ground unit's path is found in the reTS engine: the A* search, its movement-cost
  weights, tie-break rules, termination caps, retries and the corner-smoothing that shapes the final route.
  Verified: Tiberian Sun and Firestorm (implemented in the engine). Red Alert 2 and Yuri's Revenge: not yet in the engine.
last_verified: 2026-12-14
---

# A* pathfinding

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun** and **Firestorm** are implemented in the reTS engine as described here (no retail capture comparison exists for pathfinding yet). **Red Alert 2** and **Yuri's Revenge** are not in the engine yet (planned milestone M5); the original A* routine is, as far as it has been compared, the same for both games, apart from one table of the hierarchical planner.*

This page covers the **cell-level A\* search** that routes a ground unit from one cell to another, plus the coarse "subzone" planner that can constrain it and the smoothing passes that run afterwards. The result is a list of eight-way facings the unit follows.

## Overview

1. Resolve the start and destination cells and their movement zones.
2. If the mover is eligible, run the coarse planner over subzones to find a corridor. If start and destination are in different zones and the mover is eligible, fail at once.
3. Run the cell search (inside the corridor, if there is one).
4. Rewrite the node chain into facings, then run the corner-cutting pass, then the straight-line optimisation pass.

## The search

- The open list is a **binary min-heap** ordered by `f = g + h`.
- **g** is the sum of the edge costs from the start.
- **h** is the straight-line (Euclidean) distance to the goal in cells, with weight 1.0.
- Of the up to nine neighbours examined from a node, the cheapest new node is kept aside and swapped with the heap root if it beats it; the others are pushed. Among equal scores, a node pushed later sits below one pushed earlier.
- The heap holds 65,536 entries; a push into a full heap is refused.
- A cell is skipped when it was already reached by this search, so a cell is never reopened with a better cost. A cell that was reached before is also skipped if reaching it from the current node would cost more than the recorded cost (parent cost plus 1.009).

### Visited tracking

Each search takes a fresh id from a counter. A cell counts as visited only if its stamp equals the current id, so nothing needs clearing between searches. There are two layers, ground and bridge deck, each with its own stamp and cost table.

### Heights and bridges

Every node carries a height. A node on a bridge deck stands 4 height levels above the ground cell below the bridge. A step onto or along a deck keeps that offset. The goal only counts as reached when both cell and height match. Aircraft ignore the deck offset.

## Movement cost

```text
edge_cost = base_cost(verdict) * (4 if cell is reserved by another path, else 1) + direction_additive
```

### Base cost by verdict

The unit's own entry test decides how the destination cell is passable:

| Verdict | Base cost |
|---|---|
| Clear | 1.0 |
| Blocked by a cloaked object | 1000.0 |
| Blocked by a moving object | 1.0 if the traffic ahead clears, otherwise 4.0 (see below) |
| Closed gate | 1.0 |
| Friendly destroyable obstacle | 60.0 |
| Destroyable obstacle | 20.0 |
| Temporarily blocked | 8.0 |
| Impassable | 10000.0 |

**Moving blockers.** With no avoidance mode set, the engine follows the chain of occupiers: it looks at where the blocking unit is heading (its next path step if it is stopped, its facing if it is moving), then at who occupies that cell, up to ten links. If the chain ends in an empty cell the block counts as clear and the step costs 1.0. If it reaches a non-foot occupant, or is still going after ten links, it costs 4.0. With an avoidance mode set (soft or hard), every moving blocker costs 4.0, and in hard mode 1000.0.

**Reserved cells.** Before the search, an avoidance mode can mark cells that nearby slower movers are about to walk through (the first two or three steps of their paths), the taken cells around the next cell, and the next cell itself. A marked cell multiplies the step cost by 4. If soft avoidance finds nobody to avoid, it is switched off and the search runs without marks. Marks are toggles, and are removed again after the search.

### Direction additive

A tiny constant per step direction breaks ties deterministically:

| Direction | Additive |
|---|---|
| North | 0.001 |
| North-east | 0.005 |
| East | 0.002 |
| South-east | 0.006 |
| South | 0.003 |
| South-west | 0.007 |
| West | 0.004 |
| North-west | 0.008 |

There is no diagonal distance multiplier: a diagonal step costs the same base value as a straight one.

### Tunnels

The ninth neighbour is a tunnel hop: if the current cell is a tunnel entrance, the search can step to its exit cell. A hop costs the larger of the two axis distances to the exit (Chebyshev), not the verdict-based cost.

### Blocked destination

If the destination cell itself cannot be entered but the unit is not a passive unit and the heights are within 1 of each other, the search ends there and the path stops next to the destination.

## Termination

The search stops when:

- the goal (cell and height) is reached;
- the open list runs out;
- the loop count reaches the caller's limit. The default (unlimited) limit is 65,527 expansions.

A result is **discarded** if the number of expansions is exactly **10,000**, if it equals the caller's limit, or if the path has fewer than two nodes (start equal to goal).

## Zones and the coarse planner

Cells belong to movement subzones. A mover uses the coarse planner when it is not a train, is locked to the map, is not allowed to leave the map, and both ends lie inside the playable area.

- If start and destination are in **different zones** and the planner would be used, the whole request **fails immediately**. A mover that does not use the planner gets a normal cell search for the same request.
- If the planner finds no corridor, the cell search runs without one.
- With a corridor, the cell search ignores cells outside the corridor's subzones unless they are next to an object.
- If the cell search fails inside a corridor, the blocked subzone links are banned and the planner runs again. An unlimited search makes up to **5** attempts; a limited one makes one.

## From nodes to facings

The node chain is walked from goal to start and written out as facings (0 north, 1 north-east, and so on clockwise; N is the cell step (0,-1)), plus a tunnel marker and an end marker. Two passes then reshape the moves, in this order.

1. **Corner cutting.** A run of diagonal moves followed by a 90° turn into another diagonal run (for example north-east then south-east) is replaced, as far as it fits, by straight moves along the cell axis between them (east). Diagonal steps are the odd facings, which look like straight up/down/left/right on screen. The cut is tried for the longest length first and shortened until every cell on it is enterable, not reserved, and not too threatening. Legs touching a tunnel hop are left alone.
2. **Straight-line optimisation.** Only the **first 20 moves** are considered. A wandering stretch is replaced by one diagonal run plus one straight run (tried in either order) if all cells on it are enterable, not reserved, and the threat on each cell (scaled by the mover's threat avoidance) stays below a limit. Interior replacements allow no threatened cells; the last replacement of a path tolerates up to three. Removed moves are squeezed out afterwards.

## Not covered

- Tunnel registration and the internal scoring of the coarse planner.
- Whether the different-zone early failure is ever hit in normal play.

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (milestone M5). The original search routine for both games has the same cost table, direction additives, 10,000 cap, 65,527 default limit and retry count as Tiberian Sun; the only difference found is one entry table inside the coarse planner. Other details, such as how movers test cell entry, have not been compared and are not yet confirmed. Firestorm has no differences from Tiberian Sun in this system.

## Corrections

If you can show that a claim here differs from the original games, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
