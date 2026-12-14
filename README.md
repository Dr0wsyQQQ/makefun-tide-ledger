# Tide Ledger

![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![live rank](https://make.fun/badge/best-fishing-game-20261213-1200/Dr0wsyQQQ/makefun-tide-ledger/rank.svg)
![live reward](https://make.fun/badge/best-fishing-game-20261213-1200/Dr0wsyQQQ/makefun-tide-ledger/reward.svg)

Entered in [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) on make.fun.

A fishing day kept like an account book.

## The idea

Most fishing games make you wait for a random bite, then mash a button.
Tide Ledger makes the water readable: every species is a tide clock that
feeds near its own hour on the tide hand, at its own depth, in its own
spot. You read the tide, choose a spot and depth, charge the cast, strike
on the gold ripple, then work the tension needle in the green while the
fish fights. A catch caught on its perfect tide is entered in the ledger
at 1.6× value. The catch log and shop are always on screen: the day's
worth, in ink, before you sell it and upgrade rod, line, and lure.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

    node serve.ts

- ←/→ choose spot, ↑/↓ set depth
- Hold SPACE to charge the cast, release to throw
- SPACE on the gold ripple to strike
- Tap SPACE to reel, keep tension in the green
- S sells the day's catch, 1/2/3 buy gear

## Structure

- `game/src/fish.js` — species as tide clocks, spots, pricing
- `game/src/state.js` — the day, the ledger, the shop
- `game/src/render.js` — sky, water, line tension, log and shop panels
- `game/src/main.js` — cast, bite, strike, reel, land
- `main.ts` — hand-in: copies game and screenshots, writes the dossier
