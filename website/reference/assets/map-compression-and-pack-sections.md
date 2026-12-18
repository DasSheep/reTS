---
sidebar_position: 2
title: Map compression and pack sections
description: >-
  How the engine turns a map's IsoMapPack5, OverlayPack and OverlayDataPack base64 sections into cell terrain and overlay - base64, chunk framing, LCW (Format80) and LZO (lzo1x) decode, and the cell record. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine). Red Alert 2 and Yuri's Revenge: same code paths in the original game, not in the engine yet.
last_verified: 2026-12-14
---

# Map compression and pack sections

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm**, implemented in the reTS engine; maps loaded through these sections (temperate, snow and Firestorm terrain, and the overlay types of the shipped maps) render the same as the original game in the engine's retail comparisons. **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5); the original game shows the same section names, the same record layout and the same two codecs for them, so this page is expected to hold there, but that is not yet confirmed by running them.*

A map file stores its terrain and its overlay layer as base64 text inside three INI sections: `[IsoMapPack5]`, `[OverlayPack]` and `[OverlayDataPack]`. Each section is a compressed binary blob in base64, split across numbered keys. This page describes the chain that turns that text back into cell data and the shape of the decompressed bytes.

All three sections run the same four stages; only the codec and the final step differ:

1. Read the section's keys in order and base64-decode them into one buffer.
2. Split the buffer into chunks, each with a 4-byte header.
3. Decompress each chunk (LZO or LCW).
4. Apply the result to cells (terrain or overlay).

| Section | Codec | Decompressed payload |
|---|---|---|
| `IsoMapPack5` | LZO (lzo1x) | stream of 11-byte cell records |
| `OverlayPack` | LCW (Format80) | one byte per cell of the 512x512 grid: overlay type |
| `OverlayDataPack` | LCW (Format80) | one byte per cell of the 512x512 grid: overlay frame/data |

Older map revisions used `IsoMapPack`, `IsoMapPack2`, `IsoMapPack3` and `IsoMapPack4`. The original game tries all five names in order and applies every one that yields data. The reTS engine reads **only `IsoMapPack5`**, because no shipped map uses the older ones. When the original game saves a map it writes `IsoMapPack5` and clears the other four. The older packs differ as follows (original game only):

| Section | Compression | Record |
|---|---|---|
| `IsoMapPack2` | LCW | 10 bytes (no ice-growth byte) |
| `IsoMapPack3` | none (raw) | 10 bytes |
| `IsoMapPack4` | LZO | 10 bytes |
| `IsoMapPack5` | LZO | 11 bytes |

`IsoMapPack` (the first) uses a different, fixed-walk layout that this page does not describe.

## Base64 layer and the numbered keys

```ini
[IsoMapPack5]
1=BIACcgAA...
2=4CNgBACO...
```

- **Keys are read by position, not by name.** The loader walks the section's entries in file order and decodes each value; the `1=`, `2=` numbers are only a writer convention. An empty or missing value contributes nothing.
- **Each key value is limited to 127 characters.** Every value is read through a 128-byte buffer with a terminator, so at most 127 base64 characters of one key are used. Writers wrap the blob at that width.
- **Each value is decoded on its own, in groups of four characters.** Characters outside the base64 alphabet (including whitespace) are skipped inside a group rather than ending the decode. A `=` ends the group it appears in. Every group yields at least its first byte, even when cut short, and the second and third byte only when three or four valid codes were present.
- **The decoded total is capped.** `IsoMapPack5` and `OverlayPack` accept at most 512000 decoded bytes (640 x 400 x 2), `OverlayDataPack` at most 256000. Bytes beyond the cap are dropped.

## Chunk framing

The decoded buffer is not one compressed stream. It is a sequence of independently compressed chunks, each with a 4-byte little-endian header:

```
[u16 CompCount]  [u16 UncompCount]  [CompCount bytes of compressed data]
```

The compressed count comes first, the uncompressed count second.

- The loader reads the header, then exactly `CompCount` bytes. If fewer bytes remain than promised, the stream ends there with what it already delivered.
- **There is no stored-chunk shortcut.** Even when the two counts are equal, the chunk goes through the decompressor.
- The decoder trusts `UncompCount` from the header as the chunk's output length; it does not use the decompressor's own result. Writers split input at 8192 bytes, so `UncompCount` is at most 8192 in normal maps. The work buffer holds 16384 bytes for LZO chunks and 8192 plus a margin of 65 bytes for LCW chunks; a larger chunk overruns memory in the original game. The reTS engine stops the stream at that point instead.

## LCW decode ("Format80")

LCW is a byte-oriented LZ scheme. The first byte of each command selects the operation:

| Command byte | Operation | Operands | Length | Copies from |
|---|---|---|---|---|
| `0x00`-`0x7F` | copy, **relative** | one following byte | `(b >> 4) + 3` (3 to 18) | back from the **current write position**, distance `((b & 0x0F) << 8) + next` |
| `0x80` | **end of stream** | none | none | none |
| `0x81`-`0xBF` | literal run | the next `b & 0x3F` bytes | 1 to 63 | straight from the input |
| `0xC0`-`0xFD` | copy, **absolute** | 16-bit offset | `(b & 0x3F) + 3` (3 to 66) | **start of the output** plus offset |
| `0xFE` | fill | 16-bit count, then one value byte | the count | the single value |
| `0xFF` | copy, **absolute, long** | 16-bit count, then 16-bit offset | the count | **start of the output** plus offset |

- **Copies replicate.** Copies run one byte at a time, so a copy that overlaps the write position repeats what it just wrote; that is how long uniform runs are encoded.
- **There is no relative-addressing extension.** Some Format80 variants use a leading `0x00` to switch absolute copies to relative ones. This engine has no such mode: a stream starting with `0x00` is an ordinary short relative copy, and absolute copies always count from the start of the output.
- **The `0xFE` fill overshoots.** The original game fills in aligned 4-byte steps, so a fill can write up to four extra bytes of the fill value past the end of its run. The engine keeps this overshoot; the following command overwrites those bytes.
- The end is the exact byte `0x80`.

## LZO decode ("lzo1x")

`IsoMapPack5` chunks use the LZO1X decompressor of the original game's bundled library, an early (LZO 1.0 era) build. Details that matter when reproducing it:

- A first byte above `0x11` opens the stream with a literal run of `first - 17` bytes.
- Literal-length tokens below 16 mean `token + 3` literals; a zero length token extends by 255 per zero byte plus the next byte.
- A match right after a literal run copies three bytes from a short distance with a `0x800` bias, and the long-distance match carries a `0x4000` bias. The end marker is detected before that bias is applied.
- The stream ends on the 3-byte marker `11 00 00`.

The original decompressor has **no bounds checks**: a corrupt chunk can read or write outside its buffers. The reTS engine ends the stream at the first out-of-range access instead.

## The IsoMapPack5 cell record

After decompression `IsoMapPack5` is a list of **11-byte records**:

| Offset | Type | Field |
|---|---|---|
| 0 | i16 | cell X |
| 2 | i16 | cell Y |
| 4 | i32 | tile index (the tile set slot) |
| 8 | u8 | sub-tile index within the tile |
| 9 | u8 | height level |
| 10 | u8 | ice growth allowed flag |

All fields are little-endian. The Tiberian Sun and Firestorm loader reads all 11 bytes, including the ice-growth flag; Red Alert 2 is the same.

- **The list ends on cell (0, 0).** Reading stops when a record's X and Y are both 0. A real tile at (0, 0) therefore cannot be stored; the placeable grid excludes it.
- **A record is applied only if its cell exists.** Cells are addressed as `Y x 512 + X` within a 512x512 grid. For a coordinate that has no cell the remaining 7 bytes are still consumed and discarded, so records are always 11 bytes wide.
- **The tile index is reset before reading.** Each applied record first sets the cell's tile to "none" (`0xFFFF`), then reads the 4 bytes; a short read leaves unread bytes as they were. The same applies to sub-tile, height and flag.
- **The tile index is remapped on load.** `0xFFFF` ("no tile") passes through unchanged. Any other value is shifted by the theater's insert table: for every table entry whose threshold is at or below the stored index (stopping at the first entry above it), its offset is added. This accounts for tile sets that are inserted ahead of the stored slot.

## OverlayPack and OverlayDataPack

- **Gate.** The original game reads both sections only when the map's `[Basic]` `NewINIFormat` value is greater than 1. The reTS engine currently reads them whenever the sections are present; all shipped campaign and skirmish maps satisfy the gate, so the difference does not show.
- Each section decompresses to a dense **512x512** grid, **one byte per cell**, walked row by row (Y, then X). If the data runs out early, the remaining cells keep their default: "no overlay" for the type plane and 0 for the data plane.
- **`OverlayPack`** holds the overlay **type** index per cell. `0xFF` means no overlay. Other values index the overlay type list. A cell is skipped if the type has neither artwork nor a cell animation, if the type is a crate and the game is not a campaign game, or if the cell is outside the playable area (the top and bottom rows are excluded). Bridge overlays keep the overlay data the cell already had.
- **`OverlayDataPack`** is a separate LCW stream read afterwards. It holds the **frame/data** byte per cell, stored straight onto each cell inside the playable area, with no validation. It overrides any data the overlay creation itself set (for example wall and bridge frames).
- Overlay is always one byte per cell in the original game. A wider encoding found in some modding tools is not something the original engine reads.

## Differences between games

- **Tiberian Sun vs Firestorm.** Same sections, codecs and record. Firestorm's extra terrain comes through the theater's tile sets and insert table, not through a different format.
- **Red Alert 2 / Yuri's Revenge.** The original game uses, for both, the same five section names, the same 11-byte `IsoMapPack5` record, the same `NewINIFormat > 1` gate for the overlay sections, and its LCW, LZO, chunk and base64 code is line-for-line the same as Tiberian Sun's. Not yet confirmed: anything about how their maps behave when run, since neither game is in the reTS engine yet.

## What this page does not claim

- The legacy `IsoMapPack` through `IsoMapPack4` apply paths beyond their record widths; the reTS engine does not read them.
- The write (compression) side beyond the notes above.
- Mod-extended map formats (Ares/Phobos, wider overlay or tile indices).

## Corrections

If you can falsify a claim on this page against real game behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
