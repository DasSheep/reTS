---
slug: the-first-frames-of-a-red-alert-2-match
title: The first frames of a Red Alert 2 match, and what comes after
date: 2026-12-18T22:00:00+07:00
authors: [rets-team]
tags: [status, red-alert-2, yuris-revenge, mods, multiplayer, modern-mode]
---

Red Alert 2 now draws a whole screen and runs the first frames of a skirmish. Alongside it: mod support
for Tiberian Sun has started, network games can go through a relay server, and the plan for Modern mode
has grown to 128 players.

<!-- truncate -->

## A whole screen

The battlefield, the sidebar and the radar are now drawn together:

![The first mission of the Allied campaign drawn by reTS at 1024×768: the battlefield, the sidebar with building pictures and the radar](/img/blog/ra2-allied-start.jpg)

This is the engine's own output from work in progress. The sidebar lists buildings of both sides here as
a drawing test, not what a player would be offered. Getting there also
found a slow spot: a table used to light the terrain was built and thrown away again for every single
tile. Keeping it for the whole pass took a full frame from about 40 milliseconds to about 4, with the
picture unchanged down to the last pixel.

## The first frames

A skirmish now starts the way the original starts one: the players, the units and buildings already on
the map, then each player's starting forces, all created in the original's order so the random numbers
line up. On the first frames, ore grows and spreads, idle units and buildings think, and a computer
player drives its construction vehicle to a free spot and unpacks it into a construction yard.

Whether that is right is measured the same way as for Tiberian Sun. The original game sums up the state
of the whole match on every frame; reTS computes the same sum, and the two are compared frame by frame.
They do not agree yet: the starting units end up in different cells, and that is being traced now.

The test setup for this is ready on the original's side. Small test maps, each built for one situation
and driven by triggers and computer players, are made with the map editor, and the original Red Alert 2
and Yuri's Revenge load and play them. A stock map loaded and saved again by the editor comes out byte
for byte the same. Recordings of the original playing these maps are kept, so each fix can be checked
against them without running the original again.

## Tiberian Sun is being rechecked

The recheck announced in the [last post](/devblog/play-in-your-browser) goes on. Fourteen small test maps,
each played with five different random seeds, match the original on every frame. The long skirmishes on
real maps now match for between about 10,000 and 38,000 frames before they part, and each place they part
is the next thing to fix. Recent fixes include a building leaving the map being let go of by everything
that was tracking it, and a computer player aiming its missile only at buildings still in the game.

## Mods: Vinifera first

Vinifera is the best-known community extension for Tiberian Sun: hundreds of bug fixes and new features
for modders. Porting it has started, written independently in reTS rather than copied. Each of its 406
documented fixes and features gets its own switch, and every switch is off in the classic game, which
stays exactly as the original. The first ones are in: engineers that read their own damage settings,
minimum damage for warheads, new armor types, and Vinifera's jump jet movement.

## Network games through a relay

The classic games find each other on a local network. A relay server now carries that local network over
the internet: players join the same room or party code, and the games talk as if they were on one LAN,
including behind home routers. The engine can already play a network match through it. Browsers need
one more step before they can join, and this devblog will say when they can.

## Modern mode: 128 players

The classic mode stays faithful to the original. Modern mode is the planned second mode for current
hardware, with no compatibility with the original's saves or network games. Its targets have grown:
up to 128 human and computer players, where the earlier plan said 64, and maps starting at ten times the
classic size. Its simulation will be spread across all CPU cores, idle units will cost next to nothing
until something wakes them, and it will draw only through the graphics card, with the classic mode
remaining for machines that cannot. A first part of that drawing work is being tested: vehicle models drawn
on the graphics card come out pixel for pixel the same as the engine's software drawing, for every model,
facing and animation frame tried.

Modern mode starts after Red Alert 2 and Yuri's Revenge are finished in the classic mode. The
[roadmap](/roadmap) has the order.
