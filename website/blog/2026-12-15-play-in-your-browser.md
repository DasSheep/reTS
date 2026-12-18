---
slug: play-in-your-browser
title: Tiberian Sun in your browser
date: 2026-12-15T18:00:00+07:00
authors: [rets-team]
tags: [status, announcement]
---

import PressArt from '@site/src/components/PressArt';

Tiberian Sun and Firestorm are playable, and the first way to play them is in a browser:
**[rets-web.dassheep.tech](https://rets-web.dassheep.tech)**.

<!-- truncate -->

## Play it now

<PressArt width="11rem" items={[{ file: 'tiberian-sun/ts-icon.png', alt: 'Command & Conquer: Tiberian Sun' }]} />

Open the page, pick Tiberian Sun, and add your game data once: the freeware release from 2010, a
download link you already have, or your own discs or installed game. reTS keeps that data in your
browser's own storage on your device and uploads it nowhere. Then press Play, and the original menus
open. The page can be installed as an app, and it starts without a network connection after that.

The [players' guide](https://github.com/DasSheep/reTS/wiki/For-players) has the details.

## What is playable

<PressArt width="13rem" items={[{ file: 'tiberian-sun/gdi.png', alt: 'GDI logo' }, { file: 'tiberian-sun/nod.png', alt: 'Brotherhood of Nod logo' }]} />

The classic game, from the menus to the score screen: skirmish, both campaigns with their movies,
saving and loading, and random maps, with the sidebar, radar, voices and music. Network play by IP
address works in the engine, but not yet in the browser. There is no desktop download yet; this
devblog will announce one.

## Checking the simulation again

The simulation was marked done because the full game state matched the original's on every frame of
the recorded matches it was compared with. Network games played against the original game then found
rule differences those recordings never reached. So the simulation is being checked again: every
routine that was marked as ported by hand is compared with the original once more, and longer games are
played against it. The [status page](/status) shows it as being rechecked until that is finished.

## Any screen, and touch

Touch controls for phones and tablets are in progress, together with a sidebar whose size is set
apart from the battlefield's. On a large screen the sidebar can be drawn bigger while the battlefield
keeps its scale; on a phone held upright it moves to the bottom.

![The same skirmish at 1920×1080 with the sidebar drawn at twice its size](/img/blog/desktop-hud-twice.png)

![The same skirmish on a 1080×2340 phone screen held upright, with the sidebar along the bottom](/img/blog/phone-portrait-hud.png)

Both pictures are the engine's own output from work in progress; the layout may still change.

## Red Alert 2 and Yuri's Revenge

Work on them has started on the same engine, in the same order as Tiberian Sun: maps first, then
objects and the sidebar, then the skirmish simulation checked frame by frame, then a playable skirmish,
then the whole game. The [roadmap](/roadmap) has the order.
