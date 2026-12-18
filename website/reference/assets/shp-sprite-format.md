---
sidebar_position: 1
title: SHP shape (sprite) format
description: >-
  The TS-era SHP sprite container - header, 24-byte frame directory, RLE-zero scanlines, plain frames, empty-frame semantics and how transparency is decided at draw time. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine). Red Alert 2 and Yuri's Revenge: same record layout in the original game, not in the engine yet.
last_verified: 2026-12-14
---

# SHP shape (sprite) format

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm**, implemented in the reTS engine, which draws buildings, units, infantry, aircraft, overlays and terrain objects from these files; those renders are compared against the original game (see the engine's retail comparisons for objects, overlays and animations). **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5); the original game for both declares the same header and 24-byte record, so the container is expected to be the same, but their decode and draw paths have not been confirmed here. Yuri's Revenge also wraps shapes in a load-on-demand reference object in memory, which this page does not describe.*

SHP is the engine's paletted-sprite container. Infantry, projectiles, UI pips, cameos and many animations are SHP files: a canvas size, a directory of frames, and per-frame pixel data that is either raw palette indices or a run-length-encoded scanline stream. Every pixel is one 8-bit palette index; the file holds no colour data beyond one stand-in colour per frame. This page describes the **TS-era variant** shipped with Tiberian Sun and Firestorm. It differs from the older Tiberian Dawn / Red Alert 1 shape format.

## On-disk layout

```
byte 0   i16  Flags       file flags; 0 in a file
byte 2   i16  Width       full canvas width
byte 4   i16  Height      full canvas height
byte 6   i16  FrameCount
byte 8   FrameCount x 24-byte frame records
...      pixel data, located by each record's data offset
```

There is **no magic number or size field**, and the engine does no validation beyond reading the header and indexing the directory. The reTS engine refuses a file that is too short for its header or its declared record table.

A frame number outside `0` to `FrameCount - 1` has no record: its rectangle is empty and it has no data.

### Frame record (24 bytes)

```
byte 0   i16  X          left edge of the frame within the canvas
byte 2   i16  Y          top edge
byte 4   i16  Width      this frame's sub-rectangle width
byte 6   i16  Height     this frame's sub-rectangle height
byte 8   i16  Flags      bit 0 = has transparent pixels, bit 1 = RLE compressed
byte 10  i16  Size       size of this frame's data
byte 12  u8   R          the frame's stand-in colour
byte 13  u8   G
byte 14  u8   B
byte 15  5 bytes         unused
byte 20  i32  DataOffset offset of the pixel data from the START of the file; 0 = empty frame
```

A frame has its **own** `Width`/`Height` and `X`/`Y`, separate from the file-level canvas: it stores only its non-empty sub-rectangle and is placed at `X`, `Y` on the canvas. The draw routines position the sprite by that offset (and by half the canvas when drawing centred).

The stand-in colour is **not** used when drawing the sprite. The engine uses it for the **radar**, so a cell can be coloured without reading pixels.

### Flags

Only two frame flag bits exist:

| Bit value | Name | Used by |
|---|---|---|
| 1 | transparent | **Nothing in the draw path.** Transparency is not decided by this bit. |
| 2 | RLE compressed | Selects the scanline decoder instead of the raw decoder. |

The compressed bit is the only flag that changes how a frame is decoded.

## Transparency

Palette index **0** is the transparent colour.

- **Compressed frames** never write index-0 pixels; transparency is encoded as explicit zero-runs.
- **Uncompressed frames** skip index-0 pixels in the normal draw. A caller can ask for a non-transparent draw (the "no transparency" draw flag), in which case index 0 is drawn as an ordinary translated colour. That flag has no effect on compressed frames, and when depth-buffer modes are active the transparent drawing variant is still used.

So transparency is decided by the encoding and by the caller's draw flags, not by the frame's transparent flag bit.

## Compressed frames: RLE-zero scanlines

A compressed frame is `Height` scanline records, one per row:

```
[u16 recordLength, little-endian, INCLUDES these 2 bytes] [recordLength - 2 payload bytes]
```

The record length is used **only to hop to the next row**; the engine adds it to the current position, which is also how it skips rows clipped off the top without decoding them. The payload is decoded by a state machine bounded by the **frame width**, never by the record length:

```text
remaining = frameWidth
while remaining > 0:
    v = next payload byte
    if v == 0:
        count = next payload byte
        skip 'count' transparent pixels (nothing written)
        remaining -= count
    else:
        write the pixel for palette index v
        remaining -= 1
```

- **The decoder stops at `Width` pixels,** not at the end of the record.
- **A zero-run that overshoots the width simply ends the row.** The surplus is discarded without an error. Encoders may rely on this.
- **Left clipping uses the same machine.** To clip the left edge, the decoder first runs the identical logic for the clipped pixel count (splitting a zero-run that straddles the clip edge) and then starts writing visible pixels.
- Compressed frames can only be drawn to a 16-bit surface in the reTS engine.

## Uncompressed frames

A frame with the compressed bit clear holds exactly **`Width x Height`** raw palette indices, row-major, top row first. Index 0 is transparent in the normal draw (see above).

## Empty frames

A `DataOffset` of **0** marks an empty frame; it is a null marker, not an offset to zero bytes. Empty frames normally have a zero rectangle too, so the draw path finds an empty clip rectangle and never fetches pixels. They are used as placeholders inside animations. A frame that has `DataOffset` 0 but a non-empty rectangle is not expected in valid files; the original game would dereference a null pointer there, and the reTS engine treats the frame as having no data.

## Version notes

- **Tiberian Sun and Firestorm.** All of the above is implemented. No difference between the two games in the container was found.
- **Red Alert 2 and Yuri's Revenge.** The original game declares, for both, the same header, record and flag bits as Tiberian Sun. Not yet confirmed: how their draw paths treat the flags and transparency, since neither game is in the reTS engine yet.

## What this page does not claim

- Palette selection, remap tables, unit colours, lighting and blend modes. These are layered on top of the decoded index buffer (see [PAL palette files and palette conversion](./pal-palette-format.md)).
- What an encoder intended by the unused bytes in a record.
- Per-frame `Size` use: it is part of the record but the draw path does not need it.

## Corrections

If you can falsify a claim on this page against real game behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
