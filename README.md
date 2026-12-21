# best-escape-room-game-20261221-1600

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600?utm_source=badge&utm_medium=readme)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/narraalsava-oss/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/narraalsava-oss/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

## The Clockmaker's Last Hour

A complete one-room escape game in the browser. You are locked in a
clockmaker's brass-and-teal workshop at dusk: a grandfather clock stopped at
11:58, four wall clocks stopped at four different hours, a keypad safe, a
padlocked cabinet, and an exit door sealed by a three-wheel symbol dial.
Everything you need is in the room — most of it hiding in plain sight.

### The chain (no dead ends)

1. Take the **Magnifier** from the desk and read the brass engraving:
   *"What stopped in plain sight still tells the time — read the hours."*
2. The four stopped clocks read **7:05, 2:40, 9:15, 4:55** — their hours are
   the four-digit code for the **keypad safe (Lock 1/3)**.
3. Inside: a **Winding Key** and a torn note. Wind the grandfather clock;
   a compartment clicks open with a **Brass Key**.
4. The brass key opens the **padlocked cabinet (Lock 2/3)**: a **Fuse** and
   a **Screwdriver**.
5. Unscrew the door's fuse panel, fit the fuse, and the **symbol dial
   (Lock 3/3)** lights up. The rug border has shown the order all along:
   **moon → gear → key**. Dawn, and out.

### How to play

- **Mouse:** click to explore and open close-ups; click an inventory item to
  select it, then click where to use it. Click outside a close-up (or press
  Esc) to step back.
- **Keyboard:** `1`–`6` select inventory items, digits type on the keypad,
  `J` opens the journal, `H` asks for a hint, `Esc` steps back.
- The journal records every clue you work out; a hint is offered once the
  room has stalled. Timer, hints and locks opened (x/3) are always on screen.

All art is procedural — fBm textures, a painted lightmap and vector symbols
drawn by the game's own code on a hi-DPI canvas; sounds are WebAudio
synthesis; fonts are vendored OFL (Cinzel, Barlow, Cormorant Garamond).
No network, no build step, no image assets.

### Run it

```sh
node serve.ts        # then open http://127.0.0.1:8736/
```

or simply open `game/index.html` in a desktop browser.

### Layout

- `game/` — the static game (`index.html` + `src/` modules, one job each:
  puzzle chain, room render, close-ups, keypad lock, symbol dial, inventory,
  journal, audio, procedural textures, screenshot states)
- `screenshots/` — four real renders of the game (cover, clue, keypad, escape)
- `main.ts` — copies `game/` + `screenshots/` to the output and writes the dossier
- `serve.ts` — tiny local static server · `shots.json` — screenshot states

MIT licensed. Built for the make.fun escape-room bounty.

---

New to make.fun? Start here: https://make.fun/?ref=gfeqjfrp
