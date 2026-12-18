---
slug: red-alert-2-on-the-same-engine
title: Red Alert 2 on the same engine
date: 2026-12-17T20:00:00+07:00
authors: [rets-team]
tags: [status, red-alert-2, yuris-revenge]
---

import PressArt from '@site/src/components/PressArt';

Work on Red Alert 2 and Yuri's Revenge started this week. They are not a separate program: they run
on the same engine as Tiberian Sun and Firestorm.

<!-- truncate -->

## One engine, four games

<PressArt width="13rem" stack items={[{ file: 'red-alert-2/ra2-icon.png', alt: 'Command & Conquer: Red Alert 2' }, { file: 'red-alert-2/yr-logo.png', alt: "Command & Conquer: Yuri's Revenge" }]} />

Red Alert 2 grew out of Tiberian Sun, but by the time it shipped most of the shared parts had changed:
objects carry different data, things happen in a different order, and every such change moves the
random numbers a match depends on. So the Red Alert 2 side is written again, part by part, and checked
against Red Alert 2 itself rather than taken over from Tiberian Sun. Only the parts that really are the
same in both games, such as reading the game archives, the fixed-point maths and the random number
generator, are shared.

All four games still live in one engine. Yuri's Revenge is a profile of Red Alert 2 inside it, just as the
expansion extends the original game, so one program plays both. Keeping everything in one
engine also leaves the door open to crossovers later: one game's units, rules or maps used in another.

## The map first

As with Tiberian Sun, the order is the map, then the objects and the sidebar, then the simulation, then
a playable skirmish, then the whole game. This week went to the battlefield:

- terrain with Red Alert 2's lighting, and the shadows that cliffs cast;
- shroud and fog of war, with the soft edges Red Alert 2 draws around what has been seen;
- what each unit and building can see, worked out cell by cell as the game does, so the shroud lifts
  where the original lifts it;
- redrawing only what changed when the view scrolls or a building is added, damaged or removed, checked
  against a full redraw of the same view on the player's installed game data.

The houses got their starting state too: money and ore values at the start of a match, alliances, and
which enemy each computer player picks.

## How far along it is

Early. Of about 10,000 routines in Red Alert 2 and Yuri's Revenge, about 400 are fully ported so far and
a few hundred more in part. Nothing is checked against the original yet: the first check is a map of
each theater drawn pixel for pixel the same as the original draws it at the start of a skirmish. The
[status page](/status) follows the Tiberian Sun numbers; Red Alert 2 will be added to it once there is
something to compare.

## Mods for Yuri's Revenge

Most people who still play Yuri's Revenge play it with mods, and many of those mods need the Ares or
Phobos extensions. Supporting them is a long-term goal, and planning has started: which mods come first
(C&C: Reloaded, then Mental Omega and others), how each is pinned to one exact release, and the rule that
a mod is switched on per game and never changes the stock game when it is off. None of it runs yet; the
stock games come first.
