# Contributing to reTS

Thanks for helping. reTS has one rule above all others: **the original games are
the specification.** A change that makes the engine behave differently from the
original game is a bug, however sensible it looks, unless it is an explicit,
opt-in option.

## Reporting a bug or a difference

Open an [issue](https://github.com/DasSheep/reTS/issues) with:

- the game (Tiberian Sun, Firestorm, Red Alert 2 or Yuri's Revenge) and the map;
- what you did, what reTS did, and what the original game does;
- screenshots or a short recording from both, if you can. A difference you can
  show side by side gets fixed fastest.

## Before you write code

- **Open or comment on an issue first** for anything larger than a small fix, so
  the approach can be agreed before you spend time on it.
- **Match the original, including its quirks.** Gameplay-affecting quirks are
  kept. If you believe something is a quirk rather than a reTS bug, say how you
  checked it in the original game.
- **Determinism matters.** The simulation must give identical results on every
  machine: no wall-clock time, no unordered iteration over hash maps, no
  platform-dependent floating-point shortcuts in game logic, and randomness only
  from the engine's own generators.
- **Never contribute original game code or assets.** No code copied or
  translated from the original games or from leaked material, and no art, sound,
  maps or rules files. Contributions containing them will be removed.
- **Performance is a feature.** The game must run at full speed without
  stutter on modest hardware; avoid per-frame allocations in hot paths.

## Pull requests

1. Fork the repository and branch from `main`.
2. Keep each pull request to one change, with tests where behavior changes.
3. Before pushing, run:

   ```sh
   cargo fmt --all
   cargo clippy --release --workspace -- -D warnings
   cargo test --release -p rets-engine
   ```

4. In the description, say what changed and how you checked it against the
   original game (for example: the map, the seed, and the frame or screenshot
   you compared).

## Documentation and website

The documentation and the Engine Reference are in the
[wiki](https://github.com/DasSheep/reTS/wiki). Engine Reference pages must state, per
game, what is confirmed, and must not quote original code, addresses or file
names. The website has a [repository of its own](https://github.com/DasSheep/reTS-website).

## Licence

The project licence will be published in a `LICENSE` file with the source
release. Contributions are accepted under that licence.
