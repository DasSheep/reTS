---
sidebar_position: 2
title: MIX archives and filename resolution
description: >-
  The MIX container format, how filenames become archive lookups, which archives are mounted in which order, and how loose files interact with packed ones. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine). Red Alert 2 and Yuri's Revenge share the same archive handling in the original game but are not in the engine yet.
last_verified: 2026-12-14
---

# MIX archives and filename resolution

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm**, implemented in the reTS engine (the engine mounts the installed game's archives this way and the maps, art and rules it loads that way are used in its retail comparisons). **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5). Their archive parsing, name hashing and file-open code is identical to Tiberian Sun's in the original game, so the container format below holds for them; only the list of archives mounted at start-up differs (given below). Yuri's Revenge additionally has an in-memory cache for shape files that this page does not cover.*

The original engine keeps nearly all its data (art, audio, rules, maps) inside **MIX** archives: flat containers without stored filenames. When code asks for a file by name, the engine turns the name into a numeric id and looks it up in the mounted archives, with loose files on disk playing a part too. This page documents the container layout, the name-to-id step, mount order, and the exact lookup rules.

## What a MIX is

A MIX file is a small header, a sorted table of entries, and the raw file bodies concatenated. There are **no filenames stored.** Each entry identifies its file by a 32-bit hash of the uppercased name, so lookups hash the name and binary-search the table.

## On-disk layout

The first 16-bit word of the file selects one of two header formats.

### Plain header (first word not 0)

The word is the entry count; there are no flags, so the archive is neither encrypted nor checksummed:

```text
i16  entry_count
u32  body_size      ; total bytes of all file bodies
; header = 6 bytes
```

### Extended header (first word is 0)

```text
u16  marker = 0x0000
u16  flags              ; bit 0 = checksum, bit 1 = encrypted
[ 80-byte key block ]   ; only when the encrypted flag is set
i16  entry_count
u32  body_size
```

| Flag bit | Meaning |
|---|---|
| 0 | **Checksum.** A 20-byte SHA-1 digest of the file bodies follows the bodies. |
| 1 | **Encrypted.** The count, size and index are encrypted; see [MIX archive encryption](./mix-encrypted-header-crypto.md). |

The entry count is a **signed** 16-bit value. A negative count makes the archive fail to mount.

### The entry table

`entry_count` records of **12 bytes**, in ascending order of id when the id is compared as a **signed** 32-bit integer:

```text
i32  id       ; hash of the uppercased filename
i32  offset   ; start of the body, relative to the body base
i32  size     ; length of the body in bytes
```

The **body base** is the file position right after the table (for encrypted headers, after the padding that rounds the encrypted header to a whole cipher block). A file's bytes are `size` bytes at `body_base + offset`. Nothing sits between the table and the bodies.

## Filename to id

1. **Uppercase** the name (ASCII `a` to `z`).
2. **Hash** it with the engine's name hash, the same one it uses for INI section and entry names. It is built on the standard CRC-32 (reflected, the usual polynomial), but it is not a plain CRC-32 of the whole string: the name is processed in **groups of 4 bytes**, each group's CRC-32 continuing from the previous result. A final partial group is padded first: the byte after the last real byte is the group's length, and any remaining bytes repeat the group's first byte. A name of 4 or 8 characters therefore has no padding, and the empty name hashes to 0.

INI names are hashed as written (case-sensitive); MIX names are always uppercased first, so `Art.ini` and `ART.INI` give the same id.

Lookup is a **binary search** on the signed id.

## Where a file is found

Three behaviors matter, and they are not the same:

1. **Which archive wins.** The mounted archives form one list in mount order. A lookup searches the archives **in list order and the first archive that has the id wins.** Archives mounted earlier shadow later ones.
2. **Existence test** (is the file available): checked in this order: already open, then the **archives**, then a loose file on the search path.
3. **Opening a file to read**: a **loose file on the search path wins.** If a same-named file exists on disk, it is opened even if the name is also in an archive; only otherwise is the archive entry used. This is how upgrade and mod files override packed data. Opening for writing always uses the disk.

Because the existence test looks in archives first and the open looks on disk first, a file that is both packed and loose is reported as available either way and read from disk.

If the archive that holds the file has been loaded into memory (cached), the bytes come from that copy; otherwise they are read from the archive file at the entry's range.

## Mount order

Mounting appends to the list, so earlier means higher priority. Tiberian Sun and Firestorm mount, in order:

1. `PATCH.MIX` (only if present as a real file on disk), then `PCACHE.MIX` (also cached in memory).
2. `EXPAND99.MIX` down to `EXPAND00.MIX` (real files only, descending), then `ECACHE99.MIX` down to `ECACHE00.MIX` (cached in memory).
3. `TIBSUN.MIX`, `CACHE.MIX` (cached), `LOCAL.MIX`.
4. `CONQUER.MIX`, the `MAPS` archive of the current disk, `MULTI.MIX`, `SOUNDS01.MIX` (Firestorm only), `SOUNDS.MIX`, `SCORES.MIX`, `SCORES01.MIX` if present, the `MOVIES` archive(s).
5. The chosen theater's data, short and iso archives.
6. Per side played: the side's archives (including Firestorm `E##SC..` variants, highest first) and the voice archive.

The reTS engine mounts every installed `MAPS` and `MOVIES` disk archive in name order rather than swapping disks, and reads `CONQUER.MIX`, `SOUNDS.MIX` and `SOUNDS01.MIX` on demand instead of loading them whole; the bytes returned are the same.

**Red Alert 2 and Yuri's Revenge** (the original game, not in the engine): Red Alert 2 mounts `EXPAND99.MIX` down to `EXPAND00.MIX`, then `RA2.MIX`, `CACHE.MIX` (cached) and `LOCAL.MIX`. Yuri's Revenge uses `EXPANDMD99.MIX` down to `EXPANDMD00.MIX`, then `RA2MD.MIX`, `RA2.MIX`, `CACHEMD.MIX` and `CACHE.MIX` (both cached), `LOCALMD.MIX`, `LOCAL.MIX`. Both mount patch archives (`PATCH.MIX`, `PCACHE.MIX`) the same way as Tiberian Sun. The archives mounted after this list (maps, movies, audio, theaters) were not compared here.

## Checksum

When flag bit 0 is set, a 20-byte SHA-1 digest of the file bodies follows them. It is checked **only when the archive is loaded into memory (cached)**: if the digest does not match, the cache attempt fails. Plain reads from an uncached archive never check it. The reTS engine does not check the digest, since no installed archive sets the flag.

## Encryption

See [MIX archive encryption](./mix-encrypted-header-crypto.md) for the key scheme.

## What this page does not claim

- The contents or mount order of archives not named above (movie, audio and side archives vary by installation and disk).
- Behavior of damaged archives beyond the negative-count and digest cases.
- Ares/Phobos or other mod loaders that add archive types or search rules.

## Corrections

If you can falsify a claim on this page against real game behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
