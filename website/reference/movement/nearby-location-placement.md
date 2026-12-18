---
sidebar_position: 3
title: Nearest-valid-spot placement (NearByLocation)
description: >-
  How the engine finds the nearest generally clear cell for a placement: a square-ring scan with a fixed candidate order, a 24-candidate cap, a visibility preference and a tie-break. Verified: Tiberian Sun and Firestorm (implemented in the engine). Red Alert 2 and Yuri's Revenge: confirmed, not yet in the engine.
last_verified: 2026-12-14
---

# Nearest-valid-spot placement (NearByLocation)

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun** and **Firestorm** are implemented in the reTS engine as described here (no retail capture comparison exists for this routine yet). **Red Alert 2** and **Yuri's Revenge** are not in the engine yet (planned milestone M5); they are confirmed to have the same scan, cap and selection, plus two extra options described under [Version differences](#version-differences).*

When the engine needs a free cell near some place (scattering a unit off an occupied cell, finding an exit cell for a produced unit, resolving a rally point, landing an aircraft, placing a unit that left a tunnel, and so on) it does not plan a route. It runs a **nearest-valid-spot search**: square rings expand outward from an origin cell, every candidate goes through a filter chain, and one cell is chosen from what was collected. Community tools call this `NearByLocation`.

It is separate from [A* pathfinding](./astar-pathfinding.md): it never plans a path.

## Arguments

The caller supplies an origin cell and these options (defaults in brackets):

- the **speed type** of the mover, and an optional **zone** to stay in (any zone) together with the movement-zone kind the zone belongs to;
- whether to **check bridges** (off);
- the **footprint size**, width by height in cells (1 by 1);
- whether **overlays** block (off);
- whether to require a **similar height** (off);
- whether the cell must be **burrowable** (off);
- whether cells **under a bridge** are acceptable (on);
- an optional **close-to** cell.

A zone value of 65535 means "any zone", the same as -1.

## Ring scan

Rings of radius `r = 0, 1, 2, ...` are scanned around the origin. Within a ring, the order is:

1. For each `x` from `-r` to `r`: the cell on the top edge, then the cell on the bottom edge (same `x`).
2. For each `y` strictly between `-r` and `r`: the cell on the left edge, then the cell on the right edge.

Each cell is run through the filter chain as soon as it is generated.

Limits:

- **Maximum radius.** The scan covers radii 0 up to one less than `min(play-area width + play-area height, 32)`, so at most 32 rings.
- **Candidate cap of 24.** The scan stops immediately after the 24th accepted candidate, even in the middle of a ring.
- **Early stop.** At the end of a ring, the scan stops if at least one **visible** candidate was accepted in it (or, with bridge checking on, any candidate). Candidates accepted later in the same ring are still collected, since the check only happens at the ring's end.

### The origin is tested twice

At `r = 0` the top-edge and bottom-edge cells are both the origin. It is run through the filters twice and, if accepted, collected twice, which gives it double weight in the frame-based pick below.

## Filter chain

A candidate is accepted only if all of these hold, in order:

1. **Inside the local (visible) map area.**
2. **Clear to move.** Every cell of the footprint rectangle (width by height, extending in the +x and +y directions from the candidate) must be enterable for the given speed type and zone, honouring the bridge and overlay options. A zero or negative size passes vacuously.
3. **Similar height (optional).** `|reference − 4 × (cell is under a bridge) − cell height| < 2`; a difference of exactly 2 is rejected. The reference is the origin's height, plus 4 if bridge checking is on and the origin is under a bridge.
4. **Burrowable (optional).** A cell outside the local map passes. Inside it, the tile must allow burrowing, be flat, never be under or have been under a bridge, and hold no building or terrain object.
5. **Under-bridge cells** are rejected when they are not allowed.

## Selection

Collected candidates are split, in collection order, into **visible** cells and **hidden** cells. A cell is visible when the cell drawn at its centre on screen is the cell itself; a cell hidden behind higher ground in front of it is not.

- Use the visible list if it is non-empty, otherwise the hidden list.
- **No close-to cell given:** pick the entry at index `frame mod list length`, where frame is the game's frame counter. This is deterministic but depends on the frame the request is made.
- **Close-to cell given:** pick the entry with the smallest straight-line distance (in cells) to it. The running best starts at 100000, and the comparison is strict, so a tie keeps the earlier candidate.
- **Nothing collected:** the routine returns "no cell".

## Version differences

| Capability | Tiberian Sun / Firestorm | Red Alert 2 | Yuri's Revenge |
|---|---|---|---|
| Ring scan, cap 24, filters, selection | as above | same (confirmed) | same |
| Lower-right-half option | not available | available | available |
| Must-be-buildable option | not available | not available | available |

**Lower-right-half option.** Restricts each ring to its lower-right half: the top and left edges are skipped entirely, the bottom edge skips its leftmost cell, and the right edge is unchanged. At radius 0 nothing is generated, so the double test of the origin disappears.

**Must-be-buildable option.** Also requires that the footprint area be buildable.

Neither option exists in Tiberian Sun or Firestorm, and the reTS engine does not implement them. Whether the Red Alert 2 / Yuri's Revenge callers change any default is not yet confirmed.

## Not covered

- How the speed type, zone and bridge options decide whether a single cell is enterable; that belongs to the cell-entry rules (see [Cell occupation](./cell-occupation.md)).
- Individual callers' choice of options.

## Corrections

If you can show that a claim here differs from the original games, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
