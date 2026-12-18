---
sidebar_position: 1
title: Warhead rules interpretation
description: >-
  How [Warhead] INI sections are read in the reTS engine: value readers, the Verses list, layered rules files, the supported keys and defaults, and the one special-cased section. Verified: Tiberian Sun and Firestorm (implemented in the engine). Red Alert 2 and Yuri's Revenge: key lists confirmed, not yet in the engine.
last_verified: 2026-12-14
---

# Warhead rules interpretation

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun** and **Firestorm** are implemented in the reTS engine as described here (no retail capture comparison exists for rules loading yet; Firestorm differs only in which rules files are layered). **Red Alert 2** and **Yuri's Revenge** are not in the engine yet (planned milestone M5); their key lists and defaults below are confirmed for those games, the value readers and layering are not yet confirmed for them.*

This page covers how a warhead section such as `[HE]` becomes a warhead definition: the readers that turn text into numbers, the `Verses=` list, how several rules files stack, and which keys each game supports. How the values are used in a hit is on [Damage pipeline](/reference/combat/damage-pipeline).

## How a value is read

Warhead sections use the same readers as the rest of the rules file.

### Booleans

Only the **first character** is looked at, ignoring case:

| First character | Result |
|---|---|
| `1`, `T`, `Y` | true |
| `0`, `F`, `N` | false |
| anything else, an empty value, or a missing key | the field keeps its current value |

So `Tomate` reads as true and `neither` reads as false (it starts with `N`), while `maybe` is ignored.

The "default" is always the **field's current value**, so a missing key changes nothing.

### Decimal numbers

A decimal number is read as a 32-bit float. If a `%` appears **anywhere** in the text, the result is divided by 100. `25%` and `0.25` both give 0.25.

### Integers

A leading `$` or a trailing `h`/`H` means hexadecimal; otherwise the text is read as a decimal prefix (text that does not start with a number reads as 0). A missing key keeps the current value.

### `Verses=`

`Verses=` is a comma-separated list, one entry per armor class, in the order **none, wood, light, heavy, concrete** (five entries in Tiberian Sun and Firestorm; these are the armor class names that `Armor=` accepts). Each entry is read on its own:

- An entry **containing `%`** has its leading whole number read and divided by 100, so the fraction is lost: `12.5%` is 12%. The result also comes out a hair under the true value for some figures: `40%` is slightly under 0.4, so a damage of 100 becomes 39 (see the damage pipeline).
- An entry **without `%`** is read as a plain decimal and keeps full precision (`0.3333333333333333`).
- Empty entries are skipped. Extra entries beyond five are ignored. The text is cut at 127 characters.
- **A missing `Verses=` resets the table.** When a section is present but has no `Verses=`, the built-in default `100%,100%,100%,100%,100%` is read in its place, so every slot becomes 1.0 and an earlier layer's values are lost. This is unlike every other key. A short list (fewer than five entries) is not pinned in the original; the reTS engine leaves the remaining slots unchanged.

A warhead is called **organic** (used by targeting and base-defence scoring) when its `heavy` entry is exactly 0. This is derived, not an INI key.

## Layered rules files

The rules are read several times, each pass over every warhead section:

1. `RULES.INI`
2. `LANGRULE.INI`, if present
3. `FIRESTRM.INI`, only when Firestorm is played
4. `LANGFS.INI`, if present
5. the scenario's own INI, and for a campaign mission its separate `<name>.INI` database

Within a pass:

- A **present key** overwrites the field.
- An **absent key** leaves the field as the previous pass left it, except `Verses=` (above).
- An **absent section** leaves the warhead untouched.
- A warhead is created the first time a name appears in the `[Warheads]` list or is referenced by a weapon's `Warhead=` or by a `[CombatDamage]`/`[General]` key such as `C4Warhead` or `IonStormWarhead`; later passes update the same warhead. Nothing removes a warhead. There is **no section inheritance**; a section called `[Defaults]` is just a section.
- If the file has a `[SpecialWeapons]` section, every warhead is read once more at that point, which gives warheads first named by that section their values.

Red Alert 2 and Yuri's Revenge stack their own files differently (session game-mode files rather than an expansion file); that is not yet confirmed here.

## Keys read in Tiberian Sun and Firestorm

| Key | Type | Default | Meaning |
|---|---|---|---|
| `Spread` | integer | 1 | Splash falloff size, in 3-lepton steps per damage fraction (see the damage pipeline); 0 uses steps of 2 leptons |
| `Verses` | list of 5 | 100% each | Share of damage per armor class |
| `ProneDamage` | decimal | 1.0 | Share of damage a prone soldier takes |
| `Conventional` | bool | no | Makes a water splash animation when it explodes on water |
| `Wall` | bool | no | Destroys walls (and bridges, when bridge destruction is allowed) and deforms the ground |
| `Wood` | bool | no | Fells trees and destroys wooden walls |
| `Tiberium` | bool | no | Lets the blast set off chain-reacting Tiberium |
| `Sparky` | bool | no | Sparking effect on buildings and Tiberium spawners it hits |
| `Rocker` | bool | no | Rocks the objects it hits |
| `Fire` | bool | no | Fire warhead: deforms the ground like a wall-destroyer and cannot destroy cliffs |
| `Bright` | bool | no | Its projectile is drawn bright |
| `EMEffect` | bool | no | EMP effect |
| `Veinhole` | bool | no | Can damage veinhole monsters |
| `AnimList` | anim list | empty | Explosion animations, picked by damage |
| `Particle` | particle name | none | Particle system started on impact |
| `InfDeath` | integer | 0 | Infantry death animation selector |
| `Deform` | decimal | 0.0 | Terrain deformation strength |
| `DeformThreshhold` | integer | 0 | Damage needed to deform (the key is spelled with two h) |
| `Webby` | bool | no | Web warhead |
| `WebDuration` | integer | 300 | Frames a web holds a soldier (20 seconds); read only when `Webby=yes` |
| `WebDurationVariation` | integer | 25 | Random spread of the above; read only when `Webby=yes` |
| `WebRadius` | integer | 2 | Web radius; read only when `Webby=yes` |
| `LimpetFactor` | decimal, stored as a whole number | 0 | When above 0, the warhead attaches to its target as a limpet drill instead of exploding; vehicles of a truce-protected harvester only take limpet warheads |

## Special case: `[ARTYHE]` outside a solo game

After the keys of a section named `ARTYHE` are read, if the game is **not** a solo (campaign) game, the engine overwrites two things:

| Field | Forced value |
|---|---|
| `Verses` | `40%, 85%, 68%, 35%, 35%` (none, wood, light, heavy, concrete) |
| `ProneDamage` | 0.3 |

These win over any value the mods set for `[ARTYHE]` and are applied on every pass. No other warhead and no other game has this rule. It depends on the game type, not on Firestorm.

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (milestone M5). Confirmed for those games:

- `Verses` has **11** entries in both games, with a default of 100% for each.
- The splash control is **`CellSpread`**, a decimal in cells (default 0), not Tiberian Sun's integer `Spread`. Also read in both: `CellInset`, `PercentAtMax` (default 1.0), `CausesDelayKill`, `DelayKillFrames` (5), `DelayKillAtMax` (1.0), `CombatLightSize`, `WallAbsoluteDestroyer`, `Sonic`, `CLDisableRed/Green/Blue`, `MindControl`, `IvanBomb`, `ElectricAssault`, `Parasite`, `Temporal`, `BombDisarm`, `Paralyzes`, `Culling`, `MakesDisguise`, `NukeMaker`, `Radiation`, `PsychicDamage`, `Bullets`, `ShakeXlo/Xhi/Ylo/Yhi`, as well as the keys Tiberian Sun has, except the web and limpet keys (`Webby`, `WebDuration`, `WebDurationVariation`, `WebRadius`, `LimpetFactor`), which RA2 and YR do not read.
- Read only in **Yuri's Revenge**: `PenetratesBunker`, `DirectRocker`, `Poison`, `IsLocomotor` and `Locomotor`, `Airstrike`, `Psychedelic`, `AffectsAllies` (default yes), `MinDebris`, `MaxDebris`, `DebrisTypes`, `DebrisMaximums`.
- The organic flag in these games is derived from two entries rather than one.
- Their entry readers apply a percent as `integer * 0.01`; whether that matches the Tiberian Sun rounding is not yet confirmed. The special `[ARTYHE]` rule does not exist in them.

## Not covered

- How rules files are found on disk.
- Other section types; the "present overwrites, absent keeps" rule is stated here only for warhead sections.
- How other armor tables relate between games (five classes in Tiberian Sun, eleven in Red Alert 2 and Yuri's Revenge).

## Corrections

If you can show that a claim here differs from the original games, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
