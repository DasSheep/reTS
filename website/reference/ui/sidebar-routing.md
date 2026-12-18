---
sidebar_position: 1
title: Sidebar tab and column routing
description: >-
  Which sidebar strip a buildable cameo goes into: the two-column sidebar of Tiberian Sun and Firestorm (implemented in the reTS engine) and the four-tab sidebar of Red Alert 2 and Yuri's Revenge (not in the engine yet, described for those games).
last_verified: 2026-12-14
---

# Sidebar tab and column routing

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** —
the two-column routing and the insertion checks are implemented in the reTS
engine (one point differs from the original; see "Insertion"). **Red Alert 2
and Yuri's Revenge** — not in the reTS engine yet (planned milestone M5); the
four-tab routing below is confirmed for those games and is not yet
confirmed in play. Nothing here has been compared against the original game
running side by side.*

This page covers how the sidebar decides which strip a buildable item's cameo
belongs in: given what the item is, it returns a strip index. It does not cover
drawing, clicking, production queues, or the order of cameos inside a strip.

## Tiberian Sun and Firestorm: two columns

The sidebar has two strips (columns). The routing has no "unknown" result:

| What the item is | Column |
| --- | --- |
| A building | 0 (left) |
| Anything else: infantry, vehicle, aircraft, special (super weapon) | 1 (right) |

Anything that is not a building, however odd, lands in column 1. Firestorm uses
the same routing; no difference is known. The routing is implemented in the
reTS engine.

### Insertion

Adding a cameo to a column:

1. Nothing is added in the map editor (no sidebar there).
2. Each column holds up to 75 cameos. The original's test is "refuse when the
   column already holds **more than** 75", which lets a 76th in (one past the
   end of its 75-slot list — a defect in the original). The reTS engine refuses
   at 75; this is a known difference from the original.
3. An item already in the column (same kind and same type) is refused.
4. When added: the cameo goes on the end of the list and the column is marked
   for redraw. The "new construction options" announcement plays unless the
   scenario is still loading or the item is a special (super weapon).
5. After a successful add, the original activates the sidebar if it was off.

## Red Alert 2 and Yuri's Revenge: four tabs

Not yet implemented in the reTS engine. Both games have
four tabs and the same routing for both:

| Tab | Receives |
| --- | --- |
| 0 | Buildings of every build category except the combat/defense one |
| 1 | Buildings of the combat/defense category (build category 5), **and** super weapons and specials |
| 2 | Infantry |
| 3 | Vehicles and aircraft |

| Item | Tab |
| --- | --- |
| Infantry or infantry type | 2 |
| Vehicle, vehicle type, aircraft, aircraft type | 3 |
| Building or building type | 1 if its build category is 5, otherwise 0 |
| Super weapon, super weapon type, special | 1 |
| anything else | none (-1) |

Notes:

- Tab 1 is not just "defenses": super weapons and specials always go there
  without any build-category check.
- A negative item index counts as build category 0, so such a building goes to
  tab 0.
- A second, narrower routine used when linking factory queues recognises only
  the four type kinds (infantry type, vehicle type, aircraft type, building
  type) with the build category already given. It takes a naval flag and never
  reads it: naval or not does not change the tab.
- When a cameo is added, the "none" result is not checked: the add routine uses
  it to pick a tab slot directly, so an unrecognised kind must never reach it.
- The capacity test is the same as in Tiberian Sun: refuse when the tab already
  holds more than 75; duplicates are refused. The new cameo is then inserted in
  sorted position (the sort rule is not covered here), and the tab button is
  enabled. If the sidebar was empty, the tab holding the new cameo becomes the
  active tab.

Whether Red Alert 2 and Yuri's Revenge differ from each other here is not yet
confirmed; the routing text is the same in both.
