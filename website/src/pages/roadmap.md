---
title: Roadmap
description: The order reTS is built in, from classic Tiberian Sun to the planned Modern mode.
---

import PressArt from '@site/src/components/PressArt';

# Roadmap

reTS is built in a fixed order: each step has to be right before the next one starts.

## 1. Classic Tiberian Sun and Firestorm (now)

<PressArt width="14rem" items={[{ file: 'tiberian-sun/firestorm-logo.png', alt: 'Command & Conquer: Tiberian Sun Firestorm' }]} />

The original games, reproduced exactly: rules, timing, drawing, sound and interface. Tiberian Sun and
Firestorm stay separate profiles, because they really do differ. The whole game is playable, from the
menus through skirmish and both campaigns, including in a [browser](https://rets-web.dassheep.tech).
What is left is checking the simulation against long games with the original, and touch controls with
a sidebar that scales apart from the battlefield, for phones, tablets and large screens. See
[Status](/status).

## 2. Classic Red Alert 2 and Yuri's Revenge (started)

<PressArt width="14rem" stack items={[{ file: 'red-alert-2/ra2-icon.png', alt: 'Command & Conquer: Red Alert 2' }, { file: 'red-alert-2/yr-logo.png', alt: "Command & Conquer: Yuri's Revenge" }]} />

The same engine with the RA2 and YR profiles. Shared behavior stays shared, and real differences
between the games are kept. Work started in December 2026, in the same order as Tiberian Sun: maps,
then objects and the sidebar, then the skirmish simulation checked frame by frame, then a playable
skirmish, then the whole game.

## 3. Modern mode (planned)

A second way to play on the same rules, maps and art, built for current hardware:

- maps with no fixed size limit, starting at about ten times the largest original map area;
- up to 128 human and computer players;
- simulation spread across CPU cores, and a GPU renderer;
- Modern games do not need to match the original frame for frame, and do not use original saves or
  network play.

Modern mode is a plan, not a feature. It starts only after the classic games are done.

## Later

- Mod support, with compatibility for widely used community extensions as a long-term goal.
- A map editor and asset tools built on the engine.
