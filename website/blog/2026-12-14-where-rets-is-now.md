---
slug: where-rets-is-now
title: Where reTS is now
date: 2026-12-14T12:00:00+07:00
authors: [rets-team]
tags: [status]
---

This site was quiet for months, and what it said had gone stale. Here is where the project actually is.

<!-- truncate -->

## A native engine

reTS is now a native engine written in Rust. It runs on its own, with no original executable and no
compatibility layer underneath, and reads the game data from the player's own installation.

Tiberian Sun and Firestorm come first. The map, the objects on it and the game simulation are done
and checked against the original game: drawing pixel by pixel, the simulation by comparing the whole
game state on every frame of the same recorded matches. In development builds a skirmish can now be
started from the original menus and played through to the score screen, with the sidebar, radar,
unit voices and music.

## What is left before Tiberian Sun is playable

Campaign flow, movies, options and saving, random maps, and network play. The [status page](/status)
lists each one and updates from the project's tracker, so it no longer goes stale the way this site
did.

## After that

Red Alert 2 and Yuri's Revenge, on the same engine. After those, a Modern mode is planned for current
hardware: much larger maps, up to 64 players, and the simulation spread across CPU cores. The
[roadmap](/roadmap) has the order.

## The old posts and the Engine Reference

Some earlier devblog posts stay up as an archive, each marked as written under the project's
earlier approach. The [Engine Reference](https://github.com/DasSheep/reTS/wiki/Engine-Reference) is back: every page has been re-checked
against the current engine, corrected where the old text was wrong, and now says per game what is
confirmed.

There is still no public download. This devblog will announce one.
