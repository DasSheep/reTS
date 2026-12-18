---
sidebar_position: 2
title: MIX archive encryption (Blowfish + RSA "fast key")
description: >-
  How the original engine decrypts the header and file index of an encrypted MIX archive: an RSA-recovered Blowfish key over the index, with the body left in the clear. Verified: Tiberian Sun and Firestorm (implemented in the reTS engine); Red Alert 2 and Yuri's Revenge use identical code and key in the original game.
last_verified: 2026-12-14
---

# MIX archive encryption (Blowfish + RSA "fast key")

*Last verified: 2026-12-14. Version coverage: **Tiberian Sun and Firestorm**, implemented in the reTS engine (the same code reads the installed game's archive headers). **Red Alert 2 and Yuri's Revenge** are not in the reTS engine yet (planned milestone M5); in the original game their key, RSA, Blowfish and header-reading code are identical to Tiberian Sun's, so the scheme is the same. Whether any particular installed archive is encrypted is a property of the archive, not of the engine, and is not claimed here.*

A MIX archive (see [MIX archives and filename resolution](./mix-archive-format-and-vfs.md)) can ship with its **header and file index encrypted** while the **body stays in the clear**. This page documents what is encrypted, the two-layer key scheme, and the numbers needed to decode it. Only the **read (decrypt) path** is described.

## What is encrypted, and what is not

An encrypted archive uses the extended header, with a zero marker word and a flags word whose bit 1 is set:

```text
offset 0   u16   0x0000            marker
offset 2   u16   flags             bit 0 = checksum present, bit 1 = encrypted
offset 4   80 bytes                RSA-encrypted key block
offset 84  Blowfish-encrypted:
             i16  count            number of index entries
             u32  data_size        total size of the data body
             count x 12-byte index entries
           (read in whole 8-byte Blowfish blocks)
<body>     data body               NOT encrypted
[trailer]  20-byte SHA-1 digest    only if flags bit 0 is set
```

Only the count, size and index (and the key block that unlocks them) are protected. File data is stored plainly: once the index is decrypted, every member is a plain byte range in the body.

The body begins right after the last Blowfish block the header occupies:

```text
body_base = 84 + ceil((6 + count x 12) / 8) x 8
```

The 6 is the two-byte count plus the four-byte data size; each index entry is 12 bytes; the run is rounded up to a multiple of 8. The decoder reads whole 8-byte blocks, so the file position after the header lands exactly on the body. The digest trailer, if present, does not take part in header decryption.

## The two-layer key scheme

1. **RSA key recovery.** The 80-byte block at offset 4 is RSA-decrypted with a fixed public key built into the engine. The first **56 bytes** of the result are a Blowfish key.
2. **Blowfish header decrypt.** That key deciphers the `{count, data_size}` pair and the index, **ECB mode**, one 8-byte block at a time. A final block shorter than 8 bytes would pass through unchanged.

Once the index is available, reading a member is a plain seek-and-copy into the unencrypted body.

### The RSA layer

The engine carries one fixed public key: a short base64 text in a `[PublicKey]` section that decodes to a DER integer (the modulus). The exponent is the fixed value **65537**. The same key text is in the original game of both Tiberian Sun and Red Alert 2 / Yuri's Revenge.

- The modulus is **319 bits** wide, which fixes the block sizes: each **cipher block is 40 bytes** and yields a **39-byte plaintext block**.
- The 80-byte key block is therefore **two cipher blocks**, giving 78 plaintext bytes; the **first 56** form the Blowfish key (the rest is unused).

The math is ordinary modular exponentiation (`plain = cipher ^ 65537 mod modulus`), so any correct big-integer implementation reproduces it.

### The Blowfish layer

The inner cipher is **standard Blowfish**: an 18-entry P-array and four 256-entry S-boxes seeded from the hex digits of pi, 16 rounds, 8-byte blocks, key up to 56 bytes. Retail builds call an external Blowfish component; the reTS engine uses a direct implementation of the same cipher.

### The endianness split

The two layers disagree on byte order, and getting it wrong corrupts the output silently:

- **RSA**: each 40-byte cipher block is read as a **little-endian** big integer, and the plaintext block is written **little-endian** (low 39 bytes kept).
- **Blowfish**: the two 32-bit halves of each 8-byte block are read **big-endian**, and the key bytes are folded into the P-array big-endian too.

The decode sequence:

```text
1. modulus      = DER integer decoded from the public key text
2. for each 40-byte cipher block (little-endian):
       m = block ^ 65537 mod modulus
       emit the low 39 bytes, little-endian
3. blowfish_key = first 56 emitted bytes
4. Blowfish-ECB-decrypt (big-endian halves) the count/size and the index
```

## The decrypted index

Each of the `count` entries is **12 bytes**, sorted by their id as a **signed** 32-bit integer, exactly like an unencrypted archive. A negative count makes the archive fail to mount.

## Version notes

- **Tiberian Sun and Firestorm.** Implemented in the reTS engine. No separate retail comparison of the cipher itself is recorded; the engine's comparisons cover what is rendered and simulated from archives it mounted through this code.
- **Red Alert 2 and Yuri's Revenge.** Not yet in the reTS engine. The original game has, for both, the same key text, RSA routine, Blowfish routine and header reader as Tiberian Sun, so the scheme is expected to be identical; this is not yet confirmed against running those games.

## What this page does not claim

- **The write path.** How an encrypted archive is produced is out of scope.
- **Digest checking.** The digest is only checked when an archive is cached in memory (see the archives page); the reTS engine does not check it.
- **Which stock archives are encrypted.** That varies by game and installation.

## Corrections

If you can falsify a claim on this page against real game behavior, open an issue on the [reTS repository](https://github.com/DasSheep/reTS/issues).
