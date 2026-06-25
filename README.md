# tr.io

**Turn a song into a live concert you can walk through.**

tr.io is a browser-native app that takes a piece of music and stages it as a
real-time 3D performance, played by a small band of **line-art figures** —
outline-only characters in a hand-drawn, intentionally "off-registered" sketch
style (single-line illustration with riso-style color blocks). You drop in a
track, pick a hand-crafted *stage*, and watch the band actually perform it: the
music drives their motion in real time, and you can move around the scene to
view the show from any angle, like standing on stage at a gig.

## Who it's for

Independent musicians and artists who want characterful, shareable visuals for
demos and pre-release tracks — cheap, but with enough taste that they're not
embarrassed to post it.

## The core bet

It is **not** an "AI generates a video" tool. The art is a small library of
beautifully hand-crafted, reusable real-time worlds (curated, studio-quality,
made once and amortized across everyone). The *automatic* part is the
**conductor** — the engine that maps audio to convincing performance and
choreography. Craft comes from humans; reactivity comes from the system.

## What makes it defensible

- A distinctive, ownable look: minimal **outline-only 3D**, where the rendering
  is deliberately stripped down as both an aesthetic and a cost strategy.
- A *living, walkable* artifact — a shareable link to a performance, not just a
  flat MP4.

## Tech

- **three.js** via **React Three Fiber** + **drei** (browser-native).
- **Art-directed "boil"** — line wobble quantized to a hand-drawn cadence — to
  make minimal 3D read as hand-sketched in motion.
- **Meyda** (planned) for real-time audio feature extraction feeding the
  conductor. (Meyda exposes spectral flux / RMS / centroid; beat onset is
  computed on top via peak-picking.)

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL, click **enter the room**, then **WASD** to move and
the **mouse** to look around. **Esc** releases the pointer.

## Repo layout

- `src/` — the React Three Fiber app (current foundation).
- `prototype/index.html` — the original throwaway render spike (single self-
  contained file, three.js via CDN). Kept for reference; not part of the build.

## Status

Early scaffold. Working: walk-around foundation, outline-only band, idle
performance loop. Next: the **audio → motion conductor** (drive the band from a
real track) and pushing the line shader toward true hand-drawn taper.
