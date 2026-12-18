---
sidebar_position: 2
title: Truncating arithmetic and frame timers
description: >-
  How the engine rounds floating-point results toward zero, how direction values are rescaled between bit widths, and how frame-counted countdown timers work. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine); Red Alert 2 and Yuri's Revenge confirmed only, not in the engine yet.
last_verified: 2026-12-14
---

# Truncating arithmetic and frame timers

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm** are implemented in the reTS engine. **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5); the same rounding mode is confirmed for them at startup, has an identical countdown timer definition and the same 15-frames-per-second constant. Anything else about those two games is not yet confirmed.*

Three low-level primitives sit underneath most of the simulation: the rounding mode of all floating-point arithmetic, the rounded rescaling of direction values between bit widths, and the countdown timers that gameplay measures in **frames** rather than wall-clock seconds. None of these are configurable through INI. They are documented here because higher-level systems (damage, distance, facing, mission timers) inherit their exact rounding and edge behavior.

## Floating-point rounding: toward zero, everywhere

At startup the original engine sets the processor's floating-point unit to **round toward zero** (truncate), and it stays that way for the whole run. This is not a per-conversion detail: every `double` or `float` addition, subtraction, multiplication and division rounds toward zero, and converting a float to an integer truncates too (`-2.9` becomes `-2`, not `-3`).

This has visible consequences for formulas that look exact on paper:

- `0.1 + 0.1 + 0.1` comes out a hair **below** 0.3, so a following truncation to an integer yields one less than a round-to-nearest implementation would.
- Intermediate values kept from frame to frame (speeds, fractional positions, accumulated progress) drift slightly downward in magnitude compared with a normal-rounding machine.

Because a modern Rust program cannot switch the processor's rounding mode, the reTS engine reproduces this by computing each step normally, recovering the exact rounding error, and stepping the result one representable value toward zero when the nearest answer lay further from zero than the true one. Results are bit-identical to a truncating processor. The reTS engine uses these truncating operations wherever a result is truncated to an integer or kept across frames; steps that are exact anyway (small integer sums and products) are left alone.

Red Alert 2 and Yuri's Revenge are confirmed to set the same truncating mode at startup, so the same rule is expected there; this has not been exercised in the reTS engine.

## Approximate math functions

Distance, facing and projectile code call the engine's own table-based `sqrt`, `sin`, `cos`, `tan`, `asin`, `acos` and `atan2` rather than the C library. They are close to the true values but not equal, and the differences are gameplay-visible, for example:

- the root of `255 * 255` reads about 254.998 and truncates to 254;
- the root of `2 * 256 * 256` (the diagonal of one cell) reads 362.038665771484;
- the sine table has 8192 samples per turn, each stored as a single-precision float with its mantissa truncated, and an angle reads the sample nearest below it (rounded up one when the angle falls on the odd half-step), so sine and cosine are step functions of the angle rather than smooth curves.

The square root halves the float exponent directly and takes the mantissa root from a 13-bit table; negative inputs are treated as positive and zero returns zero.

## Rescaling direction values

The engine stores a compass heading as a signed 16-bit value (65536 units per turn) and reads it at three narrower widths: **3-bit** (8 facings), **5-bit** (32 facings) and **8-bit** (256 facings).

- **Down-scaling** reads the unsigned 16-bit value, shifts it right so that **one extra low bit** is kept, adds 1, shifts once more, and takes the result modulo the number of directions. That is round-to-nearest on the discarded bits: a heading exactly halfway between two facings rounds up, and a heading just short of a full turn wraps to 0.
  - 8 directions: `(((v >> 12) + 1) >> 1) % 8`
  - 32 directions: `(((v >> 10) + 1) >> 1) % 32`
  - 256 directions: `(((v >> 7) + 1) >> 1) % 256`
- **Up-scaling** shifts the narrow value into the top of the 16-bit field: 8-bit left by 8, 5-bit left by 11, 3-bit left by 13. There is no rounding in this direction.

## Frame timers

Gameplay countdowns (reload delays, mission timers, ability cooldowns) are counted in **logic frames**, using a global frame counter that increments once per simulation step. A timer does not store a wall-clock deadline; it stores the frame it was armed on plus a delay, and computes the remaining time against the current frame on demand.

### Layout and states

A countdown timer has two numbers: a **start frame** and a **delay**. It is in one of two states:

- **Stopped** (start frame is `-1`). The remaining time is the stored delay as is; the clock is not running.
- **Running** (start frame is a real frame number). The remaining time is computed live.

### Operations

- **Assign a value** (`timer = n`) re-arms the timer: the start frame becomes the current frame and the delay becomes `n`, whatever state it was in.
- **Stop** (pause) affects a running timer only: it stores the time remaining as the new delay and sets the start frame to `-1`. Stopping a stopped timer does nothing.
- **Start** (resume) affects a stopped timer only: it stamps the current frame as the start frame and keeps the stored delay, so the countdown continues from where it froze. Starting a running timer does nothing.

### Remaining time

For a running timer: `elapsed = current_frame - start_frame` (a **wrapping** 32-bit subtraction), then the remaining time is `delay - elapsed` if `elapsed` is less than `delay`, otherwise **0**. It never reports below zero. Because the subtraction wraps, the arithmetic stays consistent if the frame counter ever crosses the 32-bit limit.

A timer is *active* when it is running (start frame not `-1`). A timer is *expired* when its remaining time is 0.

### Progress and door timers

Two timer types are built on the countdown:

- A **progress timer** also remembers its total span. Time spent is `total - remaining`; progress is time spent divided by the total, or exactly 1 when the total is 0. Reversing it sets the delay to the time already spent while leaving the start frame alone, so the frames already spent count against the reversed span as well. That quirk is kept in the reTS engine.
- A **door timer** (used by buildings with doors) counts up while opening and down while closing, over a span given in game minutes. One game minute is **900 frames**. It remembers which end it came to rest at, and reversing it mid-motion flips direction.

### Frames and seconds

The engine defines **15 frames per second** (900 per minute) as the unit that INI values given in seconds or minutes are converted with. Trigger actions that set, add to, or subtract from the on-screen mission timer take their value **in seconds** and multiply by 15; subtracting more than remains sets the timer to 0. Whether the game actually runs at 15 frames per second depends on the game speed option: the main loop takes the number of ticks per frame from that setting, and 0 means as fast as possible.

Tiberian Sun, Firestorm, Red Alert 2 and Yuri's Revenge all use the same timer definition and the same factor of 15.

## What this page does not claim

- That every timer *consumer* (each ability, reload, or build-queue clock) is documented here. This page covers the shared primitives.
- Any particular real-time frame rate for a whole game; that comes from the speed setting.
- That Red Alert 2 and Yuri's Revenge behave the same beyond what is stated above. They are not in the reTS engine yet.

## Corrections

If you can falsify a claim on this page against *Tiberian Sun*, *Firestorm*, *Red Alert 2*, or *Yuri's Revenge* behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
