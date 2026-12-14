import { SPOTS } from "./fish.js";

// One fishing day, kept like an account book: every catch is entered,
// priced by the tide it was caught on, and sold at the shop panel.
export function createState() {
  return {
    phase: "aim", // aim -> cast -> wait -> bite -> reel -> landed
    time: 0,
    day: 0.3,
    spotIndex: 1,
    power: 0.55,
    powerDir: 1,
    hook: { x: 0.48, depth: 0.45 },
    fish: null,
    biteAt: 0,
    tension: 0.45,
    progress: 0,
    coins: 24,
    gear: { rod: 1, line: 1, lure: 1 },
    log: [],
    message: "Read the tide hand. Hold SPACE to charge, release to cast.",
    splash: [],
  };
}

export function spot(state) { return SPOTS[state.spotIndex]; }
export function dayValue(state) { return state.log.reduce((sum, e) => sum + e.price, 0); }
export function catchCount(state) { return state.log.length; }

export function gearPrice(state, kind) {
  return [0, 18, 36, 64][state.gear[kind]] || null;
}

export function buyGear(state, kind) {
  const price = gearPrice(state, kind);
  if (price === null) { state.message = "That gear is already the finest in the shop."; return; }
  if (state.coins < price) { state.message = `Need ${price} coins. Sell the day's catch first (S).`; return; }
  state.coins -= price;
  state.gear[kind] += 1;
  state.message = `${kind[0].toUpperCase() + kind.slice(1)} upgraded to level ${state.gear[kind]}. The cast will feel it.`;
}

export function sellCatch(state) {
  const value = dayValue(state);
  if (!value) { state.message = "The ledger is empty. Catch something worth ink first."; return; }
  state.coins += value;
  state.log = [];
  state.message = `Sold the day for ${value} coins. The page is clean, the tide is not.`;
}
