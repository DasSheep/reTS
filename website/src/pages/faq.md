---
title: FAQ
description: Can I play reTS, what do I need, and what it is not.
---

import PressArt from '@site/src/components/PressArt';

# FAQ

## Can I play it?

Yes, Tiberian Sun and Firestorm, in your browser at
[rets-web.dassheep.tech](https://rets-web.dassheep.tech): skirmish, both campaigns, saving and random
maps. Network play works in the engine but not yet in the browser. You add your own game data once. There is no desktop download yet;
the [devblog](/devblog) will announce it. See [For players](https://github.com/DasSheep/reTS/wiki/For-players).

## What will I need?

<PressArt width="9rem" items={[{ file: 'tiberian-sun/ts-boxart.png', alt: 'Command & Conquer: Tiberian Sun box art' }]} />

Your own copy of the game data. reTS ships no game files of any kind: no art, sound, music, video,
maps or rules. Tiberian Sun and Firestorm were made freeware by EA in 2010; Red Alert 2 and Yuri's
Revenge are sold in the Command & Conquer collections.

## Is this a remake or a remaster?

No. reTS is a new engine that runs the original games as they were, with the original art and
rules from your own installation. It does not change how the games look or play. The planned
Modern mode adds scale on top, as a separate option.

## How faithful is it?

That is the main goal. The simulation is checked against the original game by recording the same
match in both and comparing the full game state on every frame. Drawing is checked pixel by pixel.
Known quirks of the original that affect gameplay are kept.

## Will Red Alert 2 and Yuri's Revenge work?

Yes, on the same engine. Work on them has started; they are not playable yet. See the
[roadmap](/roadmap).

## Will my mods work?

Mods that only change the game's data files (rules, art, maps) are the target. Support for the larger
community engine extensions is a long-term goal, not a promise.

## Will it play online with the original game?

Classic mode aims to stay compatible with the original's game rules, but online play against the
original game is not a current goal. Modern mode is planned to have its own network play.

## Is the source code available?

Not yet. Whether and how the engine source is released will be decided before the first desktop
release.

## Is this affiliated with Westwood or EA?

No. reTS is an independent fan project. The games were created by Westwood Studios and
published by EA, which owns the series today. See the [credits](/credits) and the
[legal notice](/legal).
