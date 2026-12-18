---
sidebar_position: 2
title: CSF stringtable format
description: >-
  The CSF localization container used by Red Alert 2 and Yuri's Revenge - header, label and value records, the bitwise-NOT wide-string obfuscation, whitespace normalization and key lookup - and how Tiberian Sun and Firestorm do without it. Verified: Tiberian Sun (no CSF); Red Alert 2 and Yuri's Revenge (format confirmed).
last_verified: 2026-12-14
---

# CSF stringtable format

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun / Firestorm** do not use CSF at all; the reTS engine reads their numbered strings from `LANGUAGE.DLL` (confirmed, see below). **Red Alert 2** and **Yuri's Revenge** use the format described here; the layout and lookup rules are confirmed against the original game for both. Red Alert 2 and Yuri's Revenge are not in the reTS engine yet (planned milestone M5), so nothing here is "implemented in the engine" for them. The reTS format library has a CSF reader, but the TS/Firestorm engine does not call it.*

CSF is the container that holds the on-screen text of Red Alert 2 and Yuri's Revenge, keyed by label so one build can ship in many languages. The game loads it once, decodes and normalizes every string, sorts the labels, and afterwards answers text requests by label. This page documents the on-disk layout and the load and lookup behavior of the original engine.

## Tiberian Sun and Firestorm: no CSF

Tiberian Sun and Firestorm have no CSF loader. Their text is a table of **numbered** strings (the `TXT_` ids) stored as the string resources of `LANGUAGE.DLL`. The reTS engine reads that table directly:

- String resources are grouped in blocks of 16; block *n* (counted from 1) holds ids `(n-1)*16` to `(n-1)*16 + 15`. Each string is a 16-bit length followed by that many UTF-16 units. Empty entries are absent.
- A request for an id the table does not have returns an empty string, not an error or a placeholder.
- The same `LANGUAGE.DLL` also carries the dialog templates the front end uses.

There is no label lookup, no case-insensitive search and no whitespace normalization in this path; those belong to CSF only.

## File header (24 bytes)

The file opens with a fixed 24-byte, little-endian header:

| Field | Type | Meaning |
|-------|------|---------|
| Signature | 4 bytes | Reads `" FSC"` (a space, then F, S, C). A file with another signature is not treated as a string table. |
| Version | `u32` | Format version. When it is **less than 2**, the language field is taken as 0. |
| Label count | `u32` | Number of label records; sizes the label array. |
| String count | `u32` | Total number of value records across all labels; sizes the string arrays. |
| Reserved | `u32` | Read but never used. |
| Language | `u32` | Language id (0 for versions below 2). |

If either count is 0, loading fails.

## Records

Right after the header come the label records, read in order until the file ends.

### Label record

```
signature   " LBL"         (4 bytes)
value_count u32            number of value records under this label
name_len    u32            length of the label name in bytes
name        name_len bytes ANSI label name, not null-terminated on disk
```

Each label is immediately followed by its `value_count` value records. A label name tag other than `" LBL"` ends the load as a failure.

### Value record

```
signature   " RTS" or "WRTS"   (4 bytes)
value_len   u32                length in CHARACTERS
value       value_len * 2 bytes  16-bit characters, bit-inverted (see below)
```

`value_len` counts characters, so the value occupies `value_len x 2` bytes. Treating it as a byte count is the classic mistake with this format.

A `"WRTS"` record continues with an extra ANSI string, which the game uses as the label's **speech file name**:

```
extra_len   u32              length in bytes
extra       extra_len bytes  ANSI string
```

A `" RTS"` record has no extra string. A zero-length extra string means the value has no speech name.

## Wide-string obfuscation (bitwise NOT)

Each 16-bit character of a value is stored **bit-inverted**: the file holds the complement of the real character, and the loader inverts every bit again. It is a fixed transform, not encryption. It applies to the wide value strings only; the ANSI extra string of a `"WRTS"` record is stored plainly.

## Whitespace normalization

After decoding, each value is squeezed in place before it is stored:

1. Spaces at the start of the string are dropped.
2. A run of spaces becomes one space.
3. A space directly before a TAB or LINE FEED is dropped.
4. TAB and LINE FEED themselves are kept, and spaces directly after one are dropped too (the string is treated as starting afresh after each of them).
5. A trailing space is dropped.

This changes the spacing of in-game text, so it is observable behavior, not a reader convenience.

## Storage and lookup

Decoded data is held in parallel arrays: label entries, wide strings and speech names. Values from every label are stored **flat, in file order**. A label entry holds its name (at most 32 bytes), its value count and the flat index of its first value.

Once every record is read, the entries are **sorted by name, case-insensitively**, and a lookup is a **binary search** over that sorted array, with the label compared case-insensitively. There is no hash table. A hit returns the **first** value of the label (and its speech name, if requested).

### Missing keys never return null

- A label that is not in the table yields the text `MISSING:'<label>'` (with the single quotes). The placeholder is kept on a list until the table is unloaded and a debug line naming the caller is printed, so repeated misses keep adding entries.
- If no table has been loaded at all, the lookup returns a fixed fatal-error text instead.

## File naming and language

The loader is given a text-file name. To find the binary table it cuts the name at its **first dot** and appends `.csf`, then reads the file through the game's normal file lookup, so it may sit inside a `.MIX`. It does not build a per-language filename. The language id in the header is only used to name the language in the debug log and to answer "is this an English language" (languages 0 and 1 and the Jabberwockie test language use the English voice letter).

Language ids used by the table:

| Id | Name | Code | Voice letter |
|----|------|------|--------------|
| 0 | US | us | e |
| 1 | UK | uk | e |
| 2 | German | ge | g |
| 3 | French | fr | f |
| 4 | Spanish | sp | s |
| 5 | Italian | it | i |
| 6 | Japanese | ja | j |
| 7 | Jabberwockie | jb | e |
| 8 | Korean | ko | k |
| 9 | Chinese | ch | c |

Id 10 marks "no language" and ends the table.

## Red Alert 2 versus Yuri's Revenge

- Both read the same binary layout with the same normalization and lookup.
- **Red Alert 2** can fall back to a plain **text file** of the same name when the `.csf` is missing and text files are allowed: each label is a line, followed by quoted strings (each optionally followed by a speech name) and a closing `END` line. Escapes `\n`, `\t`, `\\`, `\'`, `\"` and `\?` are decoded, and the same whitespace squeeze applies. A Jabberwockie mode there reverses the letters of each word.
- **Yuri's Revenge** has no text-file fallback: without a valid `.csf` the load fails.

## What this entry does not claim

- Nothing here is verified against a running game; it rests on the original game, not on a retail comparison run.
- Behavior of malformed files beyond the cases above (for example a truncated record in the middle of a label) is not documented.
- Mod-extended string tables (Ares/Phobos) are out of scope.

## Corrections

If you can falsify a claim on this page against real game behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
