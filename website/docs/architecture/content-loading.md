---
sidebar_position: 4
title: Content loading
description: How the reTS engine finds and mounts an installed Tiberian Sun or Firestorm game folder - search path, archive mount order, loose-file override, theaters, expansion handling and the layering of rules files.
last_verified: 2026-12-14
---

# Content loading

reTS ships no game assets. At start it is pointed at a folder containing an installed copy of the game and reads everything from there through one file layer that behaves like the original's: a list of mounted MIX archives plus loose files in the folder. This page describes how that folder is searched, in what order archives are mounted, how the expansion and the theater change the set, and how the rules files are layered. Reference pages for the formats: [MIX archives and the virtual file system](/reference/assets/mix-archive-format-and-vfs), [encrypted MIX headers](/reference/assets/mix-encrypted-header-crypto).

## Where the data comes from

| Entry point | How the game folder is given |
|---|---|
| `rets-game <game dir> ...` | First command-line argument. See [Game window](/docs/architecture/game-window). |
| `rets-host` | The embedding host mounts a game folder and passes it to the session. |
| `rets-engine-mcp` | The `game_dir` argument of the `load_scenario` capability. |
| Tests | The environment variable `RETS_TS_DIR`; tests that need game files skip when it is unset. |

Red Alert 2 and Yuri's Revenge folders are not mounted: the host refuses them until the port reaches them (planned).

## The file layer

`Content` (module `content`) wraps `MixFiles` (module `mixfile`). The folder is listed once when the file layer is created; every regular file in it is recorded under its upper-cased name. File names are case-insensitive everywhere. Only the top level of the folder is read; archives nested inside archives are resolved through the archive index.

Lookup rules:

1. **Loose files win.** `open` and `read` return a loose file of that name if the folder has one, before any archive is consulted. This is the same precedence the original uses and the supported way to override a single file.
2. **Archives in mount order.** Otherwise the file's name is hashed (the original's name CRC over the upper-cased name) and each mounted archive's sorted index is binary-searched in list order. The first hit wins.
3. **Existence checks** (`is_available`) look in the archives first, then the folder.
4. **Cached archives.** An archive can be held in memory (`cache`). Reads from a cached archive come from memory; others are read from disk on demand. The bytes served are the same either way.

Encrypted archive headers are decrypted with the public-key and Blowfish code in `pk` and `blowfish`.

## Mount order

`Content::mount_ts(dir, firestorm, theater)` mounts, in this order (earlier means higher priority):

| Step | Archives |
|---|---|
| Patches | `PATCH.MIX` (raw mount, loose file only), `PCACHE.MIX` (cached). |
| Expansion data | `EXPAND99.MIX` down to `EXPAND00.MIX` (raw), and `ECACHE99.MIX` down to `ECACHE00.MIX` (cached). |
| Bootstrap (required) | `TIBSUN.MIX`, `CACHE.MIX` (cached), `LOCAL.MIX`. |
| Secondary (required) | `CONQUER.MIX`, every `MAPS*.MIX` found in the folder in name order, `MULTI.MIX`; with the expansion, `SOUNDS01.MIX`; then `SOUNDS.MIX`, `SCORES.MIX`, optional `SCORES01.MIX`, every `MOVIES*.MIX` in name order. |
| Theater | The data archive and short-name archive of the theater (`TEMPERAT.MIX` and `TEM.MIX` for temperate, `SNOW.MIX` and `SNO.MIX` for snow) and the isometric archive. |

`mount_ts` returns the content plus the list of required archives that were missing, so a caller can report a broken install. A difference from the original, marked in the code: the original mounts only the `MAPS` and `MOVIES` archives of the current disc, while here every installed one is mounted, since there is no disc swapping.

### Side archives

`prep_for_side(side, solo)` mounts the archives for the side being played (0 GDI, 1 Nod) after unmounting the previous side's: `SIDEC01.MIX` / `SIDEC02.MIX` and `SIDENC01.MIX` / `SIDENC02.MIX`, with the expansion's `E00..E99` variants in front, and for campaigns the `SIDECD` archives. `prep_speech_for_side` mounts `SPEECH01.MIX` / `SPEECH02.MIX`, preceded by the expansion's `E01VOX` archive when the expansion is enabled.

## Theaters

A map names its theater in its `[Map]` section (`Theater=TEMPERATE` or `SNOW`). The engine mounts the content once to read the map, then mounts again for that map's theater. Two theaters exist today (`Theater::Temperate`, `Theater::Snow`); more are planned with the Red Alert 2 port.

## Firestorm

Firestorm is Tiberian Sun with the expansion active, not a separate program. The expansion's presence changes content in four places: the extra archives above, `SOUND01.INI` replacing `SOUND.INI`, the additional rules and art files below, and the `E01` side and speech archives. Whether the expansion is played is a runtime switch on the content (`enable_firestorm`), chosen by the menu or by `--game ts|firestorm`; it can only be on if the expansion is installed.

## Rules layering

`Rules::initialize_session` builds the rules database from these files, in this order, each read through the file layer (so loose files override archive copies):

1. `ART.INI`; then `ARTFS.INI` (its movie list is added, and for Firestorm it is merged over the art data).
2. `SOUND.INI`, or `SOUND01.INI` when the expansion is installed.
3. `RULES.INI`.
4. `LANGRULE.INI` if present.
5. `FIRESTRM.INI` when playing Firestorm.
6. `LANGFS.INI` if present.
7. The scenario's own overrides, applied after the rules when the map is loaded.

Each file is applied by the same "addition" routine, so a later file overrides keys of an earlier one section by section, in the original's processing order. The multiplayer `AI.INI` and the player's settings (`SUN.INI`, `KEYBOARD.INI`) are read separately. Experimental Vinifera features (see [Architecture overview](/docs/architecture/overview)) are switches on the rules, off by default.

## What is read from where

| Data | Source |
|---|---|
| Rules, art, sound lists | INI files in the archives or loose in the folder (above). |
| Maps | A path on disk if the name is a file, otherwise the archives (`MAPS*.MIX`). Random maps are generated from a seed. |
| Terrain tiles, shapes, voxels, palettes | Theater archives and `CONQUER.MIX` / `LOCAL.MIX`. |
| Sounds, speech, music | `SOUNDS*.MIX`, `SPEECH*.MIX`, `SCORES*.MIX`. |
| Movies | `MOVIES*.MIX`. |
| Strings and dialog layouts | `LANGUAGE.DLL` resources in the folder. |
| Player settings | `SUN.INI` and `KEYBOARD.INI` in the folder. |
| Hall of fame | `HALLFAME.DAT` in the folder. |
| Saved games, recordings, random-map settings | Files the player chooses or the game folder. |

The engine never writes into the archives. Import and download tooling (`rets-import`, `rets-content`) prepares a game folder; the engine only reads one.
