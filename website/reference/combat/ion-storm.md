---
sidebar_position: 2
title: The Tiberian Sun ion storm
description: >-
  The autonomous ion storm of Tiberian Sun and Firestorm: a warning countdown, a per-frame two-gate random funnel that decides whether lightning strikes, a weighted survey of the battlefield, and what the storm does to units, aircraft, radar and light. Verified: Tiberian Sun and Firestorm (implemented in the engine). Red Alert 2 and Yuri's Revenge: a different driver, not yet in the engine.
last_verified: 2026-12-14
---

# The Tiberian Sun ion storm

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun** and **Firestorm** share this system; it is implemented in the reTS engine as described here (no retail capture comparison exists for it yet, the presentation parts, the screen static and the palette tinting, are not implemented). **Red Alert 2** and **Yuri's Revenge** are not in the engine yet (planned milestone M5). Both have a system of the same name that works differently (see [Red Alert 2 and Yuri's Revenge](#red-alert-2-and-yuris-revenge)).*

The ion storm is a global weather event, not a superweapon. Once started it runs by itself from the game's logic tick: it darkens the map, switches off ion-sensitive units, brings aircraft down, silences the radar, swaps the music, and strikes the ground with lightning.

## Starting and stopping

A start request carries a **duration** and a **warning** (both in frames). Starts come from the "ion storm start" trigger action, the "ion storm start" team mission, and the storm's own countdown reaching zero. Stops come from the matching trigger action and team mission, and from expiry.

- If a storm is already active, the request does nothing.
- **Warning not 0 (deferred start).** The countdown is set to the new warning unless a countdown is already running and is shorter; an equal or longer old countdown is replaced, a shorter one is kept. The **duration is overwritten every time**, whichever warning wins.
- **Warning 0 (immediate start).** The start frame is recorded and, walking the list of vehicles, soldiers and aircraft from the last created to the first, every ion-sensitive object has its locomotor powered off. An aircraft that is powered off this way also **crashes**. The ambient light is retargeted to the scenario's ion ambient level, the active flag is set, the player's radar is recalculated, and the ion storm music starts (the current track is replaced).
- **Ending** powers the ion-sensitive locomotors back on (walking the list from the first to the last created), retargets the ambient light to the scenario's normal ambient level, clears the flag, recalculates the radar and brings the music back.

Both trigger action and team mission take their **warning from the rules**: `IonStormWarning` seconds times 15 frames per second (default 31 seconds). Only the **duration** comes from the script, and the two paths read it differently:

| Path | Duration argument |
|---|---|
| Trigger action | seconds, multiplied by 15 into frames |
| Team mission | used as given, as frames |

So the same number gives a storm 15 times shorter from a team mission than from a trigger action. `IonStormDuration` in RULES.INI is read but never used by either path. A duration of `-1` means the storm never expires on its own.

### Which objects are ion-sensitive

- Winged locomotion (aircraft and flying vehicles), except hunter-seeker missiles.
- Hovercraft, except one docked in a weapons factory or standing at that factory's door cells.

Objects put on the map while a storm is active start with their power already off if they are ion-sensitive.

## The warning countdown

While a warning is pending, the countdown drops by 1 each frame. When it reaches 0 the storm starts. Whenever it is a multiple of 225 frames (15 seconds) before that, the player hears the "ion storm approaching" announcement and sees a message.

## Expiry

On each active frame, before anything else, the storm ends if `start frame + duration < current frame`. A storm therefore survives the frame where the two are equal, and ends on the first frame after. Duration `-1` never expires.

## The per-frame strike funnel

Each active frame that does not expire:

1. **Gate 1.** Draw a number from 0 to 1000 (inclusive). If it is not below `IonLightningFrequency` (stored as ten times the value written in RULES.INI, so `10` means 100 out of 1000), nothing happens this frame.
2. **Gate 2.** Draw a number from 0 to 99. If it is below `IonLightningRandomness`, the bolt falls on a **random cell**; otherwise it falls on a **surveyed object**.

### Random cell

Draw a Y from 0 to the map's height, then an X from 0 to its width, until the cell lies inside the radar-visible area. Each attempt takes two draws, and there is no attempt limit.

### Object survey

Every object in the global object list is considered, in list order:

1. Inactive objects and aircraft are skipped.
2. The base chance is **2 percent**. If the object's type has `LightningRod=yes`: a **powered building** has **42 percent**, and a **vehicle or soldier with a powered locomotor** has **12 percent** (otherwise it stays 2).
3. A soldier or vehicle in a team whose team type has `IonImmune=yes` is skipped, unless its type is a lightning rod.
4. Each remaining object draws once (0 to 99) and joins the target list if the draw is below its chance.

If the list is empty, no bolt falls this frame. Otherwise one entry is picked uniformly (one more draw) and the bolt falls on that object's cell.

The number of draws depends on how many objects exist, so any change in which objects consume a draw changes every later random number in the game. Objects that are inside a transport or waiting to enter the map are still considered, and a bolt aimed at one falls where it last was.

## The bolt

1. The impact coordinate is the cell centre at its ground height (on the deck if the cell is under a bridge).
2. An explosion animation chosen from the warhead and the damage plays (a water splash if the cell is water), together with the lightning sound and a flash of light.
3. `IonLightningDamage` is dealt with `IonStormWarhead` through the normal explosion damage (see [Damage pipeline](./damage-pipeline.md)), with **no attacker**: the kills credit no house and provoke no retaliation. Soldiers and vehicles in ion-immune teams are spared by this warhead.
4. If the strike killed or replaced the object in the cell, or changed the cell's height, or the cell is bare road, rock, wall or weeds, two to six debris animations from `MetallicDebris` are scattered at the site.
5. The visible bolt climbs from the impact point in segments, each moving the end point by up to ±128 leptons in X and Y and 0 to 3 levels up, until it passes 200 levels. Each segment takes three random draws, so even this presentation part affects the random sequence.

## Other effects while the storm is active

| System | Effect |
|---|---|
| Flying units' orders | A move order for a flyer uses the infantry movement zone instead of the flyer zone |
| Jump jets | They cannot take off, and one already in the air is destroyed |
| Hovercraft | A hovercraft told to move loses its power (rolled with a game random number) |
| Radar | The player's radar is unavailable regardless of power |
| Weapons | A weapon with `IonSensitive=yes` cannot fire (no stock weapon sets it) |
| Aircraft production | A newly built aircraft is put down at a clear cell near its factory instead of flying out |
| Light | Objects are lit with the scenario's ion level light value; the ambient light moves toward the ion ambient value by one `AmbientChangeStep` every `AmbientChangeRate` minutes |
| Music | The previous track is remembered and brought back at the end |

The scenario's `[Lighting]` section supplies `IonAmbient`, `IonLevel`, `IonGround` and the `IonRed`, `IonGreen`, `IonBlue` tints; each falls back to the normal value when missing. The palette tint and the screen static are not implemented yet.

## Rules keys

| Key (in `[General]`) | Engine default | Note |
|---|---|---|
| `IonLightningFrequency` | 250 stored (written as 25) | Gate 1 threshold out of 1000; the written value is multiplied by 10 |
| `IonLightningRandomness` | 75 | Gate 2 threshold in percent |
| `IonLightningDamage` | 500 | Damage of each bolt |
| `IonStormDuration` | 20 | Read, never used |
| `IonStormWarning` | 31 | Warning in seconds, times 15 frames |
| `IonStormWarhead` | none | Warhead of each bolt |

The stock RULES.INI of Tiberian Sun sets `IonLightningFrequency=10`, `IonLightningRandomness=90`, `IonStormDuration=120`, `IonStormWarning=31`, `IonStormWarhead=IonWH`, so about one in ten active frames passes gate 1, and nine of ten strikes hit a random cell. It also has `IonStorms=no`; no use of that key was found in the original game as checked, so its effect is not claimed here.

## Red Alert 2 and Yuri's Revenge

Not yet implemented in the reTS engine (milestone M5). Both games have a storm under the same name, but it is a different system: the **Lightning Storm superweapon**, fired for a house at a target cell. It spawns clouds near the target at fixed intervals (`LightningHitDelay`, `LightningScatterDelay`, `LightningCellSpread`, `LightningSeparation`) and each cloud later drops a bolt. It has no per-object survey, no lightning rods and no 2/42/12 percent chances.

One mechanic carries over: a deferred start counts a warning down by one per frame and, on each multiple of 225 frames, plays an announcement (in RA2/YR only if `LightningPrintText` is set). Whether the other effects listed above (aircraft crashing, radar off, jump jets) apply to the Lightning Storm is not yet confirmed.

## Not covered

- The look of the screen static and the palette tint.
- Whether the `IonStorms` rules key has any effect.
- Whether any shipped Tiberian Sun mission starts an ion storm.
- The Ion Cannon superweapon, which uses its own blast visuals and is a separate system.

## Corrections

If you can show that a claim here differs from the original games, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
