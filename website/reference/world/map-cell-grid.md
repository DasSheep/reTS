---
sidebar_position: 1
title: Map and cell grid
description: >-
  The engine's spatial floor: the cell array and its indexing, per-cell height and ramps, map bounds, LandType derivation, and the [Land] movement-cost table. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine); Red Alert 2 and Yuri's Revenge confirmed for Red Alert 2 and Yuri's Revenge only.
last_verified: 2026-12-14
---

# Map and cell grid

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** are implemented in the reTS engine; terrain tiles, heights and slopes rendered from it were compared pixel for pixel with the original on whole maps (Tiberian Sun temperate and snow maps, Firestorm maps). The LandType rules and the `[Land]` movement table are implemented and unit tested but have no separate comparison with the original. **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5); the points below marked for them were confirmed for Red Alert 2 and Yuri's Revenge, and anything not mentioned for them is not yet confirmed.*

The cell grid is the spatial floor of the engine: the array of cells that every unit, building and terrain feature is placed on. This page describes how a coordinate becomes a cell, how a cell reports its floor height, how the engine tests whether a cell is on the map, how each cell derives its **LandType**, and how the `[Land]` rules turn a LandType plus a movement class into a movement cost and a pass/fail.

## The cell array

The map is addressed through a fixed **512 by 512 array of cell slots (262,144 entries)**, whatever the actual map size. A cell is found by packing its coordinates:

```text
index = X + (Y * 512)
```

Only the cells inside the playable diamond (see below) actually exist: the engine allocates a cell for each diamond position and leaves every other slot empty. The same array layout and index formula appear in Red Alert 2 / Yuri's Revenge.

Two consequences:

- **Coordinate to cell conversion truncates toward zero, not floor.** A world coordinate is divided by 256 with C-style integer division, so for negative coordinates it differs from floor division.
- **A lookup of a cell that does not exist never returns nothing.** An index outside the array, or an empty slot, returns one shared stand-in cell. Its stored cell position is overwritten with the position that was asked for, and anything written to it is shared by every such lookup. So code may reach past the map edge without checking, but whatever it reads back is the single shared scratch cell, not a per-position value.

## Floor height

Each cell has a signed 8-bit **height level** and a **ramp** number (0 for flat, 1 to 20 for the slope shapes). Floor height in leptons at a point inside a cell is:

```text
height = trunc(104 * level + 0.5)
if ramp > 0:
    r = (x_in_cell * xc * k) + (y_in_cell * yc * k) + base + extra     // k = 104 / 256
    r = clamp(r, 0, max)
    height = height + r
```

`104` leptons is the vertical size of one level. `x_in_cell` and `y_in_cell` are the point's position inside the cell, 0 to 255. All arithmetic truncates toward zero (see [Truncating arithmetic and frame timers](/reference/primitives/fixed-point-math-and-frame-time)).

Each ramp number has its own coefficients `(xc, yc, base, max, extra)`, with `L = 104`:

| Ramp | xc | yc | base | max | extra |
|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 0 | 0 | L | 0 |
| 2 | 0 | 1 | 0 | L | 0 |
| 3 | -1 | 0 | L | L | 0 |
| 4 | 0 | -1 | L | L | 0 |
| 5 | 1 | 1 | -L | L | 0 |
| 6 | -1 | 1 | 0 | L | 0 |
| 7 | -1 | -1 | L | L | 0 |
| 8 | 1 | -1 | 0 | L | 0 |
| 9 | 1 | 1 | 0 | L | 0 |
| 10 | -1 | 1 | L | L | 0 |
| 11 | -1 | -1 | 2L | L | 0 |
| 12 | 1 | -1 | L | L | 0 |
| 13 | 1 | 1 | 0 | 2L | 0 |
| 14 | -1 | 1 | L | 2L | 0 |
| 15 | -1 | -1 | 2L | 2L | 0 |
| 16 | 1 | -1 | L | 2L | 0 |
| 17 | 0 | 0 | 0 | L/2 | L/2 |
| 18 | 0 | 0 | L | L/2 | -L/2 |
| 19 | 0 | 0 | 0 | L/2 | L/2 |
| 20 | 0 | 0 | L | L/2 | -L/2 |

So a ramp interpolates smoothly across the cell: a point near the high edge reports a greater height than a point near the low edge, by up to one level (or two for the steeper shapes). The height of a cell's center (used as the cell's coordinate) is this formula evaluated at (128, 128). A bridge deck stands **4 levels** above the cell it spans.

Red Alert 2 / Yuri's Revenge use the same level height (104), the same 20 ramp rows and the same formula, so an earlier version of this page that said Yuri's Revenge flattens the slope was not supported and has been removed. Tile sizes differ by game (see [Tactical projection](/reference/presentation/tactical-projection)).

## Map bounds

The playable map in cell space is an **isometric diamond**, not a rectangle. For a map of `Width` by `Height` cells, a cell `(X, Y)` is on the map exactly when:

```text
X + Y > Width    AND    X + Y <= Width + 2 * Height
X - Y < Width    AND    Y - X < Width
```

Red Alert 2 / Yuri's Revenge use the identical test.

The engine also keeps a smaller **local area** (the part the view may show, kept clear of the map's edges by a margin) and a "local radar" test that carves a diamond band inside it. That band moves with the cell's height: a high or sloped cell needs a larger `X + Y` to count as inside, because tall terrain is drawn higher up the screen. The playable test above ignores height.

When the cell array is laid out for a scenario, cells are created in the diamond and every cell outside it has its height reset to the map's base height. The engine visits cells in diagonal rows across the diamond, which sets the order of anything that iterates the whole map.

## LandType

Every cell carries a **LandType**:

| Value | LandType | Value | LandType |
|------:|----------|------:|----------|
| 0 | Clear | 6 | Beach |
| 1 | Road | 7 | Rough |
| 2 | Water | 8 | Ice |
| 3 | Rock | 9 | Railroad |
| 4 | Wall | 10 | Tunnel |
| 5 | Tiberium | 11 | Weeds |

A cell's LandType is recomputed from its tile and overlay in this order:

1. **An overlay that keeps its own land wins.** If the overlay's land is `Wall` or `Railroad`, or the overlay type has `NoUseTileLandType` set (the default is yes), the cell takes the overlay's land and the tile is ignored.
2. **No tile:** a cell with no valid tile is `Clear` (unless a non-tile overlay already set its land).
3. **A tile:** the land comes from a terrain-type value stored with the selected sub-tile of the tile image, looked up in a fixed 16-entry table:

   | Value | 0 | 1-4 | 5 | 6 | 7-8 | 9 | 10 | 11-12 | 13 | 14 | 15 |
   |-----|---|-----|---|---|-----|---|----|-------|----|----|----|
   | LandType | Clear | Ice | Tunnel | Railroad | Rock | Water | Beach | Road | Clear | Rough | Rock |

4. **Tiberium:** with a Tiberium overlay on a tile, the cell becomes `Tiberium` if the tile's ramp number is 4 or lower (flat or a gentle slope) and the overlay's own land is `Clear`. On a steeper ramp (above 4) the cell takes its tile-derived land.
5. **Cliff backs:** if `[General] CliffBackImpassability` is 2, and any of six neighbouring cells (offsets (0,-1), (-1,0), (2,2), (1,1), (-1,1), (1,-1)) is at least 4 levels higher than this cell, the cell becomes `Rock`. For a cell whose overlay kept its own land (step 1), this applies to any land; otherwise only to `Clear`, `Water`, `Beach` and `Ice`. With the key at 0 (the default) or 1, nothing changes.

A cell that comes out as `Tunnel` also gets its tunnel set up.

Red Alert 2 / Yuri's Revenge have the same 16-entry table. The rest of its recompute order, and the effect of Yuri's Revenge's extra branches, is not yet confirmed here.

## The `[Land]` movement-cost table

Movement cost is a lookup of **LandType by movement class**, giving a fraction from 0 up to 1. It scales a unit's speed, and **0 means impassable**. The table is read from twelve rules sections named after the LandTypes (`[Clear]`, `[Road]`, `[Water]`, `[Rock]`, `[Wall]`, `[Tiberium]`, `[Beach]`, `[Rough]`, `[Ice]`, `[Railroad]`, `[Tunnel]`, `[Weeds]`), each with one key per movement class:

| Key | Movement class |
|-----|----------------|
| `Foot` | infantry |
| `Track` | tracked vehicles |
| `Wheel` | wheeled vehicles |
| `Hover` | hover units |
| `Winged` | aircraft |
| `Float` | naval |
| `Amphibious` | amphibious |
| `Creep` | creep (Tiberian Sun / Firestorm) |
| `Buildable` | whether the land accepts buildings |

Rules for every value in Tiberian Sun and Firestorm:

- A key present in the section replaces the built-in value, and the result is clamped **on top only**: `min(value, 1.0)`. A negative value is **not** raised to zero.
- A key that is **missing keeps the engine's built-in value for that land and class**; it does not default to 1.0. A land section that is missing entirely keeps all its built-in values.
- A cost of exactly **0.0** means the cell cannot be entered by that class.

### Red Alert 2 and Yuri's Revenge

The original Red Alert 2 / Yuri's Revenge differ in how the table is read: the `Winged` column is not read from the INI and is fixed at 1.0, the eighth column is named `FloatBeach` rather than `Creep`, a missing key reads as 1.0, and `Buildable` defaults to false when the section is present but the key is not. Whether anything else differs is not yet confirmed. These games are not in the reTS engine yet.

## Passability: how a move is admitted

The per-cell "can this class enter?" check runs these gates in order. Any gate can reject.

1. **Aircraft** (`Winged`) are admitted at once; they ignore terrain.
2. **Zone gate.** If a movement zone is required, the cell's zone for that check must match.
3. **Level gate.** If a specific height level is required, the cell's level must equal it, with one allowance: a cell under a bridge accepts the level 4 levels above its own, which is the bridge deck. A cell under a bridge whose own level was requested is refused unless bridges are being checked.
4. **Occupancy.** The cell's occupancy flags (the bridge-deck set when the deck is the level in question) must not contain a blocking occupant. Callers can ask to ignore infantry or vehicles.
5. **Walls.** A cell with a wall overlay is blocked unless the mover is a wall destroyer, or a crusher and the wall is crushable; in those cases it is treated as `Clear` land for the next gate.
6. **Ground cost.** The `[Land]` lookup above. A cost of exactly 0 rejects, **unless** the cell is being entered at bridge-deck level.

That last waiver is the whole mechanism by which a bridge over water is walkable: the deck is checked against its own occupancy and the zero cost of the water beneath is ignored. Red Alert 2 has the same opening gates (aircraft admitted first, then the zone gate); the remaining gates for Red Alert 2 and Yuri's Revenge are not yet confirmed here.

## What this page does not claim

- Movement-zone construction (how a cell's zone is computed) and pathfinding. See A* pathfinding and Cell occupation.
- Tile index predicates (is this a water tile, a ramp, a bridge) and their theater-dependent edge cases. These were described on an earlier version of this page and have been removed until they are confirmed against the current engine.
- Anything about Red Alert 2 or Yuri's Revenge in play; they are not in the reTS engine yet.

## Corrections

If you can falsify a claim on this page against *Tiberian Sun*, *Firestorm*, *Red Alert 2*, or *Yuri's Revenge* behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
