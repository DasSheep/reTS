---
sidebar_position: 1
title: Damage pipeline
description: >-
  How a weapon hit becomes a health change: firepower, armor bias, the warhead's Verses and Spread, and the hit-point and damage-state rules, with exact truncation order. Verified: Tiberian Sun and Firestorm (implemented in the engine). Red Alert 2 and Yuri's Revenge: warhead stage and armor stage confirmed, not yet in the engine.
last_verified: 2026-12-14
---

# Damage pipeline

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun** and **Firestorm** are implemented in the reTS engine as described here (no retail capture comparison exists for damage yet). **Red Alert 2** and **Yuri's Revenge** are not in the engine yet (planned milestone M5). Their warhead stage and armor stage are confirmed and described under [Red Alert 2 and Yuri's Revenge](#red-alert-2-and-yuris-revenge); they differ from Tiberian Sun.*

A hit turns into a health change through a fixed sequence of stages. Several stages convert a floating-point value to an integer by **truncating toward zero**, so the order matters: swapping two stages that look interchangeable can change the final integer.

## Stage order (Tiberian Sun and Firestorm)

1. **Firing side.** Starting from the weapon's `Damage`, multiply by the firer's house firepower bias and any crate firepower bonus, then truncate. If the firer has the firepower ability (veteran or elite rank), multiply by `VeteranCombat + 1` and truncate again. Sonic weapons and fire-particle weapons fire with a damage of 0 regardless.
2. **Blast.** When the projectile explodes, every object within **384 leptons** (one and a half cells) of the impact takes a hit with the weapon's damage and its own distance. Only objects in the impact cell and its eight neighbours are considered, plus flying objects (aircraft, jump jet infantry, floating vehicles) within one cell of an airburst. The distance is three-dimensional, ignoring height differences smaller than one level; for aircraft it is halved. A building whose cell holds the impact counts as distance 0.
3. **Target side.** For a positive, unforced hit: divide by the owner's armor bias (house bias times crate bias) and truncate; if the target has the armor ability, divide by `VeteranArmor + 1` and truncate; raise anything below 1 up to 1. A type-immune target takes nothing from another object of the same type owned by the same house. Prone infantry first multiply the hit by the warhead's `ProneDamage` (at least 1).
4. **Warhead stage** (below): Verses, distance falloff, `MinDamage`, `MaxDamage`.
5. **Hit points.** Apply to health and decide the damage state.

An object that is dead, has the `Immune` flag, or ends up with damage 0 is left alone. A scenario with inert special flags does no damage at all.

## Warhead stage

Inputs: the integer damage so far, the target's armor class, the distance in leptons, and the warhead.

| Step | Behaviour |
|---|---|
| No warhead, zero damage, or inert scenario | result 0 |
| Healing | Negative damage ignores armor and falloff: it is kept in full if the distance is under 8 leptons, otherwise 0 |
| Verses | `damage × Verses[armor]`, truncated. If the result is 0 it becomes **1**, even against a `0%` entry |
| Falloff step | If `Spread=` is 0, `step = distance / 2`; otherwise `step = distance / (Spread × 3)` (integer division), clamped to 0..16 |
| Distance | If `step` is not 0, `damage = damage / step` (integer division) |
| `MinDamage` | Only when `step` is below 4: damage is raised to at least `MinDamage` |
| `MaxDamage` | The result is capped at `MaxDamage` |

With `Spread=1` the step is `distance / 3`: full damage up to 5 leptons from the impact, one half at 6 to 8, one third at 9 to 11, one quarter at 12 to 14, and so on down to one sixteenth. From step 4 (12 leptons) the `MinDamage` floor no longer applies, so damage can fall to 0. With `Spread=0` the step is `distance / 2`, so falloff starts after 3 leptons.

Verses values written with a percent sign are read as `integer / 100`, so the fraction after the point is ignored (`12.5%` is read as 12%), and a value such as `40%` ends up very slightly under 0.4, which makes 100 damage do 39. Values without a percent sign are read as plain decimals.

Defaults: `MinDamage=1`, `MaxDamage=1000`, `ConditionRed=0.5` (the `[CombatDamage]` and `[AudioVisual]` entries of RULES.INI).

## Hit points and damage state

After the warhead stage:

- **Healing** (negative): health becomes `min(health + |damage|, Strength)`. No damage-state event is raised.
- **Damage**: if the hit would kill, it is capped at the remaining health.
  - Crossing from at-or-above half of `Strength` to below half is the **yellow** transition. The half is a fixed `Strength / 2` (integer shift); `ConditionYellow` is not used here.
  - Crossing from above `Strength × ConditionRed` to below it is the **red** transition, and overrides yellow if both happen in one hit.
  - Health becomes `health − damage`. At 0 the object is destroyed. A soldier of the cyborg kind on its feet is not killed outright: it falls and crawls with a quarter of its strength.

The result of the hit is one of none, light, yellow, red, or destroyed; it drives smoke, voices, retaliation and (for buildings) their reaction.

## Other effects of a hit

- A hit from an enemy house adds to the victim house's anger toward the attacker's house in proportion to `cost × damage / Strength`.
- A building hit by an enemy marks its house as under attack and calls for help. A laser fence ignores unforced damage; a live Firestorm wall takes no damage and instead drains its house's Firestorm charge.
- A `Webby` warhead does no damage but holds a soldier down for `WebDuration` (plus or minus the variation) unless the soldier type is web-immune.
- Retaliation, scattering, veterancy and kill bookkeeping follow from the result and are separate topics.

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (milestone M5). Confirmed for those games:

- **Warhead stage.** Damage falls off **linearly** from full at the impact to `PercentAtMax` of it at distance `CellSpread × 256` leptons (applied only when `PercentAtMax` is not 1 and the spread is not 0), is raised to 0 if negative, is multiplied by the Verses entry and truncated, and is capped at `MaxDamage` (`>=` check). There is no step division, no "at least 1 against 0% Verses" rule and no `MinDamage` floor. Healing keeps the 8-lepton rule.
- **Armor stage.** Damage is divided by the house/type armor bias and truncated, then divided by `VeteranArmor` itself (not `VeteranArmor + 1`) when the target has the armor ability, raised to at least 1, with the same type-immune rule. After that, Iron Curtain and warp-out immunity zero the damage, as do radiation and psychic warheads against immune types.
- Whether the firing-side multipliers are identical, and the exact yellow/red rule, are not yet confirmed for RA2/YR.

Firestorm uses the Tiberian Sun pipeline unchanged.

## Not covered

- The firing loop, weapon choice, retaliation and threat scoring.
- Individual warhead effects beyond damage (terrain deformation, animations, particles).

## Corrections

If you can show that a claim here differs from the original games, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
