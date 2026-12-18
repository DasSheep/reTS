---
sidebar_position: 1
title: Draw layers and Y-order
description: >-
  The display layers, which objects go in each, Y-sorting of the ground layer (sorted insert plus a one-pass bubble sort every frame), and the order layers are drawn. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine); Red Alert 2 and Yuri's Revenge confirmed for Red Alert 2 and Yuri's Revenge only.
last_verified: 2026-12-14
---

# Draw layers and Y-order

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** are implemented in the reTS engine; scenes rendered from it (units, buildings, aircraft, effects, bridges) were compared pixel for pixel with the original, which exercises this draw order. **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5). For them the same layer list and the same queue behaviour are confirmed, with a different default sort key and a different default layer rule, described below. Their per-object overrides are not yet confirmed.*

Before the tactical view draws a frame, every visible object sits in one of a few display layers, and one of those layers, the **ground layer**, is kept in depth order by a per-object sort key. This page covers which layer an object goes in, how objects are inserted and kept sorted, and the order the layers are drawn in. It does not cover the pixel drawing of each object.

## The layers

A layer-type value says where an object belongs. One value means "in no layer" (not drawn through the layers at all). The other five:

| Value | Layer | Insert policy | What goes there |
| ---: | --- | --- | --- |
| none | (no layer) | not submitted | objects such as veinhole monsters, drawn by their own pass |
| 0 | Underground | append | tunnelling vehicles while they are underground |
| 1 | Surface | append | defined, but no Tiberian Sun object puts itself there |
| 2 | Ground | **sorted insert** | terrain objects, buildings, infantry, vehicles, aircraft on the ground, ground-layer anims, particle systems |
| 3 | Air | append | most anims (explosions, flames), projectiles (bullets), particles, waves, light-tower lights, drop pods, jumpjets at mid height |
| 4 | Top | append | aircraft in flight, jumpjets at cruise height |

Only the Ground layer sorts on insert. The others append in submission order.

How an object picks its layer, for Tiberian Sun and Firestorm:

- **Vehicles and infantry** ask their locomotor. Wheeled/tracked, hover, mech (walker) and levitating locomotors are always ground. A tunnelling locomotor is ground until it is tunnelling, then underground. A drop pod is air. A jumpjet picks ground, air or top by its height. A flying locomotor is ground while the aircraft is at or below ground level and top otherwise.
- **Anims** go in the ground layer if attached to an object or flagged `IsGroundLayer` in their type, and in the air layer otherwise.
- **Bullets, particles, waves and building lights** are in the air layer. Particle systems are in the ground layer.
- The default for any other object is ground when its height above ground is less than 0.6 times `[General] FlightLevel`, and top otherwise.

An object is resubmitted when its layer may have changed (a flyer taking off, a unit entering or leaving a tunnel). Resubmitting first removes it from whichever layer it was in, then submits it to the layer it now belongs to.

## Ground-layer sort order

The sort key is each object's **Y sort value**. For most objects it is the Y coordinate of the object's render position. Exceptions in Tiberian Sun and Firestorm: a building's key is pushed 32 back if it has a voxel turret animation and pulled 16 forward if it is a gate; an anim adds its type's Y-sort adjustment (plus any carrier's offset); bullets, particles, waves and similar effects use their own position's Y.

On insert, the layer scans from the front and puts the new object **just before the first existing entry whose key is strictly greater** than the new object's key. Objects with equal keys therefore keep submission order (the new one goes after the run of equal keys). The comparison is a plain signed comparison.

### The per-frame bubble pass

Objects move, so insert-time order goes stale. Once per logic frame, before the objects are updated, the engine makes **one pass** over the ground layer: for each neighbouring pair, if the later entry has a smaller key than the earlier one, they are swapped. This is a single bubble pass, not a full sort. An object that has to move far up the list takes several frames to arrive, and a pass can move a lone small key only one place earlier per frame. This is why overlapping objects can briefly draw in the wrong order after fast movement. The reTS engine runs the same single pass at the same point in the frame.

### Capacity

The original's layers are fixed-capacity vectors that grow by a set step when full. A submission that cannot be stored is rejected and the object keeps no layer. The reTS engine uses growable lists, so it never rejects a submission; this is the one behavioral difference, and it matters only if the original's layer limit were hit.

## Drawing order

The tactical view draws in stages. After the terrain tiles, it draws ground-layer terrain objects (back to front, skipping animating ones), then ground-layer buildings (front of the list first), then waypoints, rally lines, placement and other overlays, veinholes and ion blasts, and then **every layer in order: underground, surface, ground, air, top**, each from the first entry to the last. Within a layer, infantry, vehicles, aircraft, anims and effects draw in layer order; buildings and still terrain draw only their extras (a voxel turret, say) in this pass because their bodies were drawn earlier.

So an object in a later layer always draws over an earlier layer, and within the ground layer a larger Y sort value draws later, which is on top.

## Red Alert 2 and Yuri's Revenge

For both, the same five layer values, the same submit and sorted-insert behaviour (identical, including strict-greater and the per-frame single bubble pass on the ground layer) and the same draw loop over layers are confirmed. Two defaults differ from Tiberian Sun:

- The **default Y sort value** is the render position's **Y plus its X**, not Y alone, which matches the wider isometric view of those games.
- The **default layer** is ground for anything not in the air, air or top for an object in the air by whether its height is below `[General] JumpjetCruiseHeight`, instead of Tiberian Sun's 0.6 times `FlightLevel` rule.

Whether individual object classes in Red Alert 2 and Yuri's Revenge override these in the same way as in Tiberian Sun is not yet confirmed. Neither game is in the reTS engine yet.

## What this page does not claim

- The numeric sort values of every object type beyond the examples above.
- The pixel-level drawing, dirty rectangles or other parts of the render pipeline.
- Behavior of Red Alert 2 or Yuri's Revenge beyond what is stated in the section above.

## Corrections

If you can falsify a claim on this page against *Tiberian Sun*, *Firestorm*, *Red Alert 2*, or *Yuri's Revenge* behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
