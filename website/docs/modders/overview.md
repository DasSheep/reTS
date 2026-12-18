---
sidebar_position: 1
last_verified: 2026-12-15
---

# For modders

*Last verified against the current engine and release state: 2026-12-15.*

:::caution No public authoring surface yet
There is no desktop build or modding API yet. This page separates what the
engine already reads from what is planned.
:::

## What the engine reads today

reTS loads Tiberian Sun and Firestorm content the way the original does: the
same archives in the same order, loose files overriding packed ones, and the
same rules layering (`RULES.INI`, then `FIRESTRM.INI` for Firestorm, then the
map's own rules). Maps, rules and art changes that only touch these data files
are therefore read as the original reads them, including its quirks.

The [Engine Reference](/reference/intro) documents exact behavior that matters
to modders, for example how [warhead rules](/reference/data-rules/warhead-rules)
are read and how [damage](/reference/combat/damage-pipeline) is applied.

## Planned

- **Data-file mods first.** Mods that change rules, art and maps are the target
  for the first releases.
- **Community engine extensions.** Some improvements from widely used community
  extensions are being added as opt-in options; full compatibility with the
  larger extension projects is a long-term goal, not a promise.
- **Scripting and tools.** Native scripting, a map editor and asset tools are
  planned on top of the engine, after the classic games are complete.

## Principles

- **Faithful by default.** Original behavior stays the baseline; changes are
  explicit and opt-in.
- **Determinism is a requirement.** Anything that affects the simulation must
  behave identically on every machine, so multiplayer and replays stay in sync.
- **Guides follow code.** No API or example is published before a real, tested
  feature exists.
