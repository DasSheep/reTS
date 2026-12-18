---
sidebar_position: 5
title: Rendering and presentation
description: The reTS software renderer - 16-bit RGB565 frame pages, depth and alpha buffers, palette conversion and lighting, the order a tactical view is drawn in, and how the game window turns the finished page into pixels. A GPU renderer exists only as an unused prototype.
last_verified: 2026-12-14
---

# Rendering and presentation

All drawing in the game today is done by a deterministic software renderer in `rets-engine`, written to reproduce the original's pictures. It draws into 16-bit pages in memory with no graphics API; the window (or an embedding host) then converts the page to 32-bit pixels and shows it. Reference pages: [draw layers](/reference/presentation/draw-layers), [tactical projection](/reference/presentation/tactical-projection), palettes, sprites.

## Buffers and formats

| Buffer | Format | Module |
|---|---|---|
| Frame page | Linear byte buffer, 2 bytes per pixel, RGB565 (5 red, 6 green, 5 blue bits), stride `width * 2`. | `surface` (`BSurface`) |
| Depth buffer | 16 bits per entry, a ring: scrolling moves an origin offset instead of the entries. Depth-aware blitters read and write it. | `zbuffer` |
| Alpha buffer | 16 bits per entry, same ring logic, accumulates alpha for the alpha-aware blitters. | `abuffer` |
| Palettes | 256 entries of 8-bit red, green, blue (the file's six-bit values shifted left by two). | `palette` |
| Sprites and voxels | Indexed 8-bit sources, decoded with the LCW and RLE routines. | `shapeset`, `lcw`, `blit`, `voxlib` |

The tactical view renders into a page of `view.x + view.width` by `view.y + view.height` pixels. The sidebar is a separate page. The game's screen is the view, a strip above it and the sidebar column to its right.

## Pipeline: from palette index to pixel

1. **Shape drawing** (`draw`, `blit`): a sprite is drawn with flags (normal, darken, translucent 25/50/75 percent, remap, alpha, depth read/write and so on). The flags select a blitter, either a plain row copy or an RLE decoder.
2. **Palette conversion** (`convert`): a `Convert` maps each 8-bit palette index to an RGB565 value, optionally through a remap such as a player colour scheme (`scheme`).
3. **Lighting** (`lightcon`, `lightcalc`, `light`, `alphalighting`): conversion tables are rebuilt for a number of intensity levels (63 by default) so that lit and shaded ground and objects each use a precomputed table. Cell lighting comes from the map's lighting block, light sources such as light towers, and the ion-storm tint. Voxel models use their own lighting setup (`voxel`, `voxdrsys`).
4. **Depth and alpha**: blitters that carry the depth or alpha flags test and update the depth and alpha buffers so that tall objects sort correctly against terrain, and translucent effects accumulate.

## Draw order of one tactical frame

`FrameRenderer::render` (in `world.rs`) draws in this order. Later steps draw over earlier ones.

1. Preparation: alpha shapes, lighting update, depth-buffer pan.
2. Terrain tiles, including shroud or fog shapes when enabled.
3. Ghost buildings (remembered under fog), overlays (tiberium, walls, bridges, rocks), terrain objects (trees), tile shadows, buildings of the ground layer.
4. Underlays that belong to the player's interface: waypoints, rally lines and the placement preview (first pass), veinholes, ion blasts.
5. The four object layers, in this order: **underground, ground, air, top**. Each layer draws every kind of object in it (infantry, vehicles, aircraft, animations, buildings, projectiles, particles, waves, voxel animations, building lights). Building overlays (repair wrench, power-off marker) are drawn right after the ground layer.
6. Spotlights and laser beams.
7. Interface overlays: selection ranges, the rubber band, waypoints, rally lines and placement preview (second pass), action lines.

The ground layer is kept sorted by the Y position of its members so that it can be walked back to front. Selection boxes and pips are drawn with each object, and the renderer collects the list of selectable objects as it goes. After the view, the game draws the caption, the sidebar page, tool tips and the mouse cursor on its own page.

Cosmetic random draws during rendering use the separate non-critical generator, so drawing never changes simulation results (see [Game loop and determinism](/docs/architecture/game-loop-and-determinism)).

## Presentation in the game window

`rets-game` keeps the finished screen as pages (`Picture`): the view page, the sidebar page and the cursor. `Picture::present(out, width, height)`:

1. computes the largest size that keeps the screen's aspect ratio inside the window and centres it, with black bars (`Fit`, integer arithmetic);
2. expands each RGB565 pixel to `0x00RRGGBB` by replicating high bits into low bits;
3. copies rows (repeating rows and columns when the window is larger) into the window's pixel buffer;
4. draws the mouse cursor over it, pixel by pixel, skipping the cursor's clear colour.

The window (`softbuffer` over `winit`) shows the buffer. Mouse positions are mapped back from window pixels to screen pixels with the same `Fit`. When the in-game screen size changes the game requests a new window size, and the picture is fitted if the request is not granted.

The picture only changes when something new was drawn (`Pass::is_new`), so an idle menu does not re-present every tick. Embedding hosts call the same `Picture` code through `rets-host` and receive the composed frame instead of a window.

## System text

On Windows the game asks the system for fonts through GDI (`rets-game::systext`); on every other host it uses the game's own bitmap fonts. No claim is made that the two look identical.

## GPU renderer

A GPU renderer is planned and exists only as a prototype in the `rets-render` crate: it takes a prepared scene (images with placements), has telemetry for frame times and a `wgpu` backend behind the optional `gpu` feature. It is presentation-only, receives no simulation state and is not used by `rets-game` or `rets-host`. The planned modern core would adopt it first (see [Architecture overview](/docs/architecture/overview)).
