# ECHO RING（迴響之環）

> `v001 · Beta` · Single-finger rhythm physics web game by TaiOne.

Spin concentric neon rings to bounce the melody ball, charge your multiplier off solid walls, shatter the glowing gold arc before the ring shrinks and crushes you, and avoid the fatal gap.

## Highlights

- **Single-Finger Rhythm Physics**: Swipe horizontally on mobile (or drag / press `←` `→` on desktop) to spin the concentric rings smoothly with `touch-action: none`.
- **Risk-Reward Charging & Shrink Tension**: Every wall bounce plays the next note in the melody and charges your score multiplier (`×1` → `×12`), while the active ring continuously shrinks inward. Shatter the glowing gold arc to cash in (breaking past 52% shrink triggers a `CLUTCH ×2` bonus).
- **100% Pure WebAudio Dynamic Synthesizer**: Zero external audio files. Built-in FM electric piano / marimba synth with stereo echo delay, dynamic lowpass filter brightness, octave shimmer at ≥3 rings, and kick/hi-hat groove drums unlocked at ≥5 rings.
- **Endless + Daily Melody + Challenge Links (`#c=...`)**: Share a challenge link after Game Over that encodes your exact melody seed and drops your friend 2 rings before the ring where you fell, complete with a unique concentric soundwave crest card and instant Space/Enter restart.
- **Offline-First & Zero Dependencies**: Pure static HTML/CSS/JS, installable PWA, and single-file `offline.html` download.

## Local Preview & Verification

```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## License

MIT License © 2026 TaiOne.
