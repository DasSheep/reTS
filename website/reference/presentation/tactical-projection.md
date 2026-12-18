---
sidebar_position: 2
title: Tactical world-to-screen projection
description: >-
  World-to-screen isometric projection, the height lift, the visibility margin, the inverse mapping, and how the view position is clamped. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine and compared with the original); Red Alert 2 and Yuri's Revenge not yet confirmed.
last_verified: 2026-12-14
---

# Tactical world-to-screen projection

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** are implemented in the reTS engine, and terrain, overlays, buildings, units, aircraft and effects drawn through this projection were compared pixel for pixel with the original on whole maps and action scenes. **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5). For them, a 60 by 30 pixel tile diamond and the same 104-lepton level height are confirmed; their height-lift threshold, margins and inverse matrix are **not yet confirmed**. Firestorm uses the Tiberian Sun values unchanged.*

This page covers the coordinate math between world coordinates and the tactical view's pixels: projecting a world position to a pixel, lifting it by its height, deciding whether it is on screen, mapping a pixel back to the ground, and how the view position is kept inside the map. It does not cover draw order (see [Draw layers](/reference/presentation/draw-layers)), shroud or fog, or input handling.

## Tile geometry

In Tiberian Sun and Firestorm a cell is drawn as a diamond **48 pixels wide and 24 pixels high**. One height level is 12 pixels (half the tile height) on screen and 104 leptons in the world. A cell is 256 leptons per side.

## World position to pixel

The projection first computes an absolute pixel on the whole map, then subtracts the view's top-left pixel:

```text
iso_x = (x * 48) / 2  +  (y * 48) / -2
iso_y = (x * 24) / 2  +  (y * 24) /  2

abs_x = iso_x / 256
abs_y = iso_y / 256  -  height_lift(z)

pixel = (abs_x, abs_y) - view_top_left
```

Every division truncates **toward zero**, not toward negative infinity. This only shows for negative world coordinates, but it is exact: for the world position `(-257, 0, 0)`, `iso_x = -6168`, `iso_y = -3084`, giving `(-24, -12)`; a floor-based divide would give `(-25, -13)`.

## Height lift

The screen lift for a height `z` in leptons is:

```text
lift = trunc( z * k + fudge + 0.5 )
k     = sin(60 degrees) * (48 / 362.038665771484)  = about 0.11480288
fudge = 1 if z >= 936, else 0
```

`362.0387` is the diagonal of a cell in leptons, and the sine comes from the engine's own table (see [Truncating arithmetic and frame timers](/reference/primitives/fixed-point-math-and-frame-time)). The `+1` step engages at `z = 936` (3.5 cells plus 40 leptons), so from that height up objects sit one pixel higher than the pure slope gives. Going the other way, a pixel lift converts to height as `trunc((362.0387 / (sin60 * 48)) * (pixel - 0.5))`.

## On-screen test

The world-to-pixel conversion also says whether the point is on screen, using a margin of six tiles on every side:

```text
-288 <= pixel_x <= view_width  + 288        (6 * 48)
-144 <= pixel_y <= view_height + 144        (6 * 24)
```

Both upper bounds are inclusive. Objects outside this band are not drawn. The test applies only to this direction.

## Pixel back to a world position

The inverse maps an absolute pixel back to ground-plane leptons with a small matrix of single-precision constants. The matrix is built from the formulas `256 / 24 + 0.6667` and `256 / 48 + 0.3333302` (integer division first, so `10.6667` and `5.33333`):

```text
lepton_x =  5.33333 * px + 10.6667 * py
lepton_y = -5.33333 * px + 10.6667 * py
```

Results are truncated to integers; the height is dropped (the ground-plane position, `z = 0`). These are fixed literals chosen to approximate the inverse of the 48 by 24 diamond, not values recomputed from the tile size.

The click-to-position routine built on this has an acceptance rule that differs from the on-screen test above: it rejects only a pixel at or beyond the **right** edge of the view or the **bottom** edge (the view's height plus its Y offset). There is no lower bound, so a pixel left of or above the view is converted like any other.

## View position and clamping

The view is tracked by the absolute pixel at its center. Its top-left pixel is the center minus half the view size, and the set of visible cells is found by sending that corner (less one tile in each direction) through the inverse and adding two cells of slack to the tile counts (`view_width / 48 + 2` across, `view_height / 24 + 2` down).

The view center is kept inside the map's local area by clamping:

```text
xmin = view_w / 2 - 24 * (play_width - 2 * local_x)
xmax = xmin + 48 * local_width - view_w
ymin = view_h / 2 + 12 * (play_width + 2 * local_y - 5)
ymax = ymin + 24 * (2 * local_height + 9) / 2 - view_h
```

A trigger can send the view to a place on the map at one of five speeds. Each frame the share of the way covered grows by 0.0015, 0.0030, 0.0075, 0.0300 or 0.0600 (speeds 0 to 4) up to 1.0, and the view sits at a linear blend of its start and the target for that share.

## Red Alert 2 and Yuri's Revenge

Not in the reTS engine yet. Red Alert 2 and Yuri's Revenge are confirmed to use a **60 by 30** tile diamond and the same 104-lepton level height. If the Tiberian Sun formula were carried over with those sizes, the height scale would come to about 0.1435 and the margins to 360 by 180 pixels, but the projection behaviour is not confirmed for them, so the earlier values on this page for these games (threshold, margins, matrix) are not confirmed and have been removed. Save and load handling of the view's matrix is not covered for any game.

## What this page does not claim

- Draw order, dirty rectangles, shroud or fog, and scrolling by edge pan or keyboard.
- Any value for Red Alert 2 or Yuri's Revenge beyond the tile size and level height above.

## Corrections

If you can falsify a claim on this page against *Tiberian Sun*, *Firestorm*, *Red Alert 2*, or *Yuri's Revenge* behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
