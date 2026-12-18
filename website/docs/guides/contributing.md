---
sidebar_position: 5
title: Contributing
description: "How to report a bug, propose a change and submit a pull request to reTS, including the evidence a behaviour change needs, the checks to run and the commit style."
last_verified: 2026-12-14
---

# Contributing

reTS has one rule above all others: **the original games are the specification.**
A change that makes the engine behave differently from the original game is a
bug, however sensible it looks, unless it is an explicit, opt-in option. This
page covers reporting problems, preparing a change, the evidence a behaviour
change needs, the checks to run, and the pull request process. The repository
is [https://github.com/DasSheep/reTS](https://github.com/DasSheep/reTS).

## Reporting a bug or a difference

Open an [issue](https://github.com/DasSheep/reTS/issues) with:

- the game (Tiberian Sun, Firestorm, Red Alert 2 or Yuri's Revenge) and the map;
- what you did, what reTS did, and what the original game does;
- screenshots or a short recording from both if you can. A difference you can
  show side by side gets fixed fastest;
- the command line you used and your platform. See
  [Running the game](/docs/guides/running).

A recording made with `--record` that shows the problem is the most useful
attachment, because it replays deterministically.

## Before you write code

1. **Open or comment on an issue first** for anything larger than a small fix,
   so the approach can be agreed before you spend time on it.
2. **Read the surroundings.** [Architecture](/docs/architecture/overview) says where
   a system lives; [Code conventions](/docs/guides/conventions) says how to write it.
3. **Match the original, including its quirks.** Gameplay-affecting quirks are
   kept. If you believe something is a quirk rather than a reTS bug, say how you
   checked it in the original game.
4. **Never contribute original game code or assets.** No code copied or
   translated from the original games or from leaked material, and no art,
   sound, maps or rules files. Contributions containing them are removed.
   Describe behaviour in your own words and write independent code.

Requirements that review will check:

| Requirement | Detail |
|---|---|
| Determinism | No wall-clock time, no unordered iteration over hash maps, no platform math in game logic (clippy enforces some), randomness only from the engine's generators. |
| Performance | The game runs at full speed on modest hardware. No per-frame allocation in hot paths. |
| Traceability | Each ported behaviour carries a citation to the original behaviour it reproduces; deliberate differences are marked `Deviation:` and omissions `Source-gap:`. See [conventions](/docs/guides/conventions#quirks-and-citations). |

## Evidence a behaviour change needs

The description of a pull request that changes behaviour must show how it was
checked against the original game. In order of strength:

1. **A comparison with the original** over the same input: a map and seed with
   the game checksum or a screenshot of the same frame, or a measured value from
   the original.
2. **A derivation** from the original game's rules and data, written out in the
   test as a comment so a reader can re-derive the expected number.
3. **A statement of what you could not check**, clearly marked. Unverified
   behaviour is documented as such; it does not count as done on
   [Status](/status).

Tests are expected for every behaviour change (see
[Testing](/docs/guides/testing)). Never edit an expected value to make a test
pass without evidence from the original game. Boundary values are worth deriving
twice, independently.

## Pull requests

1. Fork the repository and branch from `main`.
2. Keep each pull request to one change, with tests where behaviour changes.
3. Build, then run the checks:

   ```sh
   cargo fmt --all
   cargo clippy --release --workspace --all-targets -- -D warnings
   cargo test --release -p rets-engine
   ```

   Set `RETS_TS_DIR` so the integration tests are not skipped. Also run the
   package tests of any other crate you changed.
4. If you changed engine citations, regenerate and check the coverage report:

   ```sh
   python3 tools/native/coverage.py update
   python3 tools/native/coverage.py check --strict
   ```

5. In the description, say what changed, and how you checked it against the
   original game (for example: the map, the seed, and the frame or screenshot
   you compared).

CI runs the coverage check and a citation check on pull requests: a new or
modified engine source file must carry a citation or a `Source-gap:` note.

### Commit style

Messages are short and imperative, in the form `area: summary`, for example
`fog: reveal cells in the original order`. Reference the issue (`#123`) and use
`Fixes #123` to close it. Keep one logical change per commit. Do not include AI
authorship or attribution trailers; the repository's commit hooks reject them.

## Website and Engine Reference

The website lives in `website/` (Docusaurus). Run it with `npm install`, then
`npm run build` to check that every link resolves. Engine Reference pages must
state, per game, what is confirmed, and must not quote original code, addresses
or file names.

## Licence

The project licence will be published in a `LICENSE` file with the source
release. Contributions are accepted under that licence.
