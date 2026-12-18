---
sidebar_position: 1
title: PAL palette files and palette conversion
description: >-
  The .pal file format, the 6-bit to 8-bit expansion applied on load, and the intensity, shadow and lighting-tint tables derived from a palette. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine for 16-bit output; the 8-bit tables are confirmed from the original game only). Red Alert 2 and Yuri's Revenge: not in the engine yet, not yet confirmed.
last_verified: 2026-12-14
---

# PAL palette files and palette conversion

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm**. The file format, the load-time expansion, the 16-bit intensity tables and the lighting-tint tables are implemented in the reTS engine; the terrain, object and overlay rendering built on them is compared against the original game's output (see the engine's retail comparisons for terrain, overlays, buildings, units and lighting). The 8-bit (paletted) shadow and intensity tables below are confirmed from the original game but are **not used by the reTS engine**, which draws 16-bit surfaces only. **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5) and their palette machinery has **not yet been confirmed** for this page.*

A `.pal` file holds a 256-colour palette. The file is trivial; what matters is the exact expansion the engine applies when it loads one, and the lookup tables it builds on top of the loaded palette.

## The file format

A `.pal` file is **headerless**: 256 consecutive `{Red, Green, Blue}` byte triples, exactly **768 bytes**. Each channel is a **6-bit VGA value, 0 to 63**. Stock palettes contain nothing above 63. There is no header, magic, length field or colour count.

## Load-time expansion: 6-bit to 8-bit

Each channel is expanded by a **left shift of 2 bits** (multiply by 4), stored in a byte. It is **not** a rescale by `value x 255 / 63`.

```text
Red8   = Red6   << 2
Green8 = Green6 << 2
Blue8  = Blue6  << 2
```

- **The maximum is 252, never 255.** A channel of 63 becomes 252. Tools that stretch with `x 255 / 63` are off by up to 3 per channel and will not match the engine.
- **The source byte is not masked.** A value of 64 or more (never in stock files) simply wraps: the result is the low 8 bits of `value x 4`.
- The same 6-bit-to-8-bit shift is used by the engine for the palettes it reads at start-up (game, unit-colour scheme, waypoint, animation, cameo, mouse and theater palettes) and for video palettes.

### Length

The original game copies 768 bytes without checking the resource's size, so a shorter file reads past the data. The reTS engine refuses a palette resource shorter than 768 bytes instead.

## Intensity tables (what the palette becomes on screen)

Art is drawn through a converter that holds a stack of **intensity levels** built from the art palette. The default level count is **63**; the level used for ordinary drawing (the "translator") is the **middle** one, level `(levels - 1) / 2`. A converter built with a single level is not scaled at all (the sidebar and similar use that).

### 16-bit output (what the reTS engine draws)

Each level is a 256-entry table of 16-bit pixels. Entry 0 is the transparent index. For level `t` of `levels` (more than one):

1. The gain is `t x 2 / (levels - 1)` in 16.16 fixed point, so it runs from 0 at level 0 to 2.0 at the top level, and the middle level has gain 1.0. The division is integer, so the gain is truncated.
2. Each 8-bit channel is multiplied by the gain, shifted back down, and **saturated at 255**.
3. The three channels are packed to **RGB 5-6-5**: red `>> 3` into bits 11-15, green `>> 2` into bits 5-10, blue `>> 3` into bits 0-4.

The reTS engine requires the 5-6-5 layout. The original game derives its packing from the display's actual pixel format at run time; other layouts are not supported here.

### 8-bit output (reference only, not in the reTS engine)

When drawing to a paletted surface, the original game builds, from the art palette and the screen palette:

- **A shadow table.** Index 0 maps to 0. For each other index, convert the colour to HSV (byte components), **halve the value**, convert back, and take the nearest screen-palette index.
- **Intensity tables.** One level: each index maps to the nearest screen colour (index 0 stays 0). Several levels: level `t` sets value to `t x value x 2 / (levels - 1)` before the nearest-colour search, so the same 0-to-2x ramp applies and the middle level reproduces the palette.

**Nearest colour** uses this weighted distance and keeps the **first** (lowest) index on a tie:

```text
distance = 2 x |dRed| + 4 x |dGreen| + 3 x |dBlue|
```

On 16-bit surfaces the shadow effect is instead a half-brightness mask (a mid grey pixel mask) applied to the destination pixel, and translucency uses half and quarter-brightness masks the same way.

## Lighting tint tables

Map lighting and ion storms use a converter whose intensity levels are rebuilt with a coloured tint. The tint is given per channel in **permille** (1000 = normal light) and clamped to **0 to 2000**.

- Each level's gain per channel is the **tint ramp**: `2 x tint x level / (levels - 1)`, in 16.16 fixed point, so level 0 is black, the middle level is the tint itself, and the top level is twice the tint. The gain applied to a channel loses its low four bits before use.
- Palette indices that are **not tinted** (a per-index mask the object type supplies; the default tints every colour) instead follow a brightness-only ramp with an **ease-in**: only the darkest levels ramp up, then the factor is flat 1.0. The last eased level is

  ```text
  max_level = min( max(levels x 30 / 200 - 1, 0),  (levels - 1) / 2 )
  ```

  with integer division. For level `L` up to `max_level` the factor is `L / max_level`, above it 1.0. For the default 63 levels `max_level` is 8. If `max_level` comes out 0, level 0 gets factor 0.
- **Index 0 is always 0.**
- A red tint of -1 means "reapply the tint remembered for the current mode". The engine keeps a separate remembered tint for ion storm lighting, which replaces the normal tint while a storm is active and is switched off when it ends. During a storm the tint per channel is the scenario's ion percentage (1000 times percent over 100).

## Version notes

- **Tiberian Sun and Firestorm.** Expansion, 16-bit tables and tint tables as above (implemented). 8-bit tables from the original game.
- **Red Alert 2 and Yuri's Revenge.** Not in the reTS engine. Not yet confirmed that their palette load and tables match; both are expected to use 6-bit palettes but this page does not claim the rest.

## What this page does not claim

- Pixel layouts other than 5-6-5.
- The blitter selection that sits alongside these tables (a separate presentation topic).
- Palette handling in the video, movie and menu code beyond the shared 6-bit shift.

## Corrections

If you can falsify a claim on this page against real game behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
