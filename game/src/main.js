import { SPECIES, SPOTS, tideAt, pickFish } from "./fish.js";
import { createState, spot, buyGear, sellCatch } from "./state.js";
import { render } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = createState();
const keys = new Set();
let charging = false;
let last = performance.now();

function splash(x, y, n = 16) {
  for (let i = 0; i < n; i++) {
    state.splash.push({
      x: x + (Math.random() - 0.5) * 46,
      y: y - Math.random() * 28,
      r: 2 + Math.random() * 4,
      life: 0.7,
    });
  }
}

function cast() {
  const reach = 0.18 + state.power * (0.42 + state.gear.rod * 0.09);
  state.hook.x = Math.min(0.96, Math.max(0.04, spot(state).x + reach - 0.28));
  state.phase = "wait";
  state.biteAt = state.time + 1.4 + Math.random() * 2.6 / state.gear.lure;
  state.message = "The bobber writes a small circle. Watch for the gold ripple.";
  splash(250 + state.hook.x * 470, 242);
}

function bite() {
  const depth = Math.min(1, Math.max(0, state.hook.depth + spot(state).depthBias));
  state.fish = pickFish(Math.random, tideAt(state.day), depth, spot(state));
  state.phase = "bite";
  state.biteAt = state.time + 1.15;
  state.message = "Gold ripple — SPACE now! Strike while the tide hand is honest.";
  splash(250 + state.hook.x * 470, 242, 24);
}

function strike() {
  if (state.phase === "bite") {
    state.phase = "reel";
    state.tension = 0.42;
    state.progress = 0.08;
    state.message = `Hooked a ${state.fish.name}. Tap SPACE to reel, never let tension snap.`;
  } else if (state.phase === "wait") {
    state.phase = "aim";
    state.message = "Too early. The water closes over an empty hook.";
  }
}

function landFish() {
  state.phase = "landed";
  state.log.push(state.fish);
  state.message = `Entered in the ledger: ${state.fish.name}, ${state.fish.price} coins. SPACE to cast again.`;
  splash(405, 230, 28);
}

function loseFish(reason) {
  state.phase = "aim";
  state.fish = null;
  state.message = reason;
}

function update(dt) {
  state.time += dt;
  state.day = (state.day + dt / 240) % 1;
  state.splash = state.splash.filter((d) => (d.life -= dt) > 0).map((d) => ({ ...d, y: d.y + dt * 42 }));
  if (keys.has("ArrowLeft")) state.spotIndex = Math.max(0, state.spotIndex - (dt > 0 ? 0 : 0));
  if (state.phase === "aim" && charging) {
    state.power += state.powerDir * dt * 0.85;
    if (state.power > 1 || state.power < 0.08) state.powerDir *= -1;
    state.power = Math.min(1, Math.max(0.08, state.power));
  }
  if (state.phase === "wait" && state.time >= state.biteAt) bite();
  if (state.phase === "bite" && state.time >= state.biteAt) loseFish("The ripple faded. That fish kept its own counsel.");
  if (state.phase === "reel") {
    const fight = state.fish.fight;
    state.tension += (Math.sin(state.time * (2.2 + fight * 2)) * 0.24 + fight * 0.1 - 0.055 * state.gear.line) * dt;
    state.tension = Math.min(1.05, Math.max(0, state.tension));
    state.progress = Math.max(0, state.progress - dt * 0.018);
    if (state.tension >= 1) loseFish("Snap. The line wrote one bright line, then nothing.");
    else if (state.tension <= 0.02) loseFish("Slack line. The fish slipped the hook like a loose page.");
    else if (state.progress >= 1) landFish();
  }
}

function onKeyDown(event) {
  if (event.repeat) return;
  keys.add(event.code);
  if (event.code === "ArrowLeft") state.spotIndex = Math.max(0, state.spotIndex - 1);
  if (event.code === "ArrowRight") state.spotIndex = Math.min(SPOTS.length - 1, state.spotIndex + 1);
  if (event.code === "ArrowUp") state.hook.depth = Math.max(0.08, state.hook.depth - 0.1);
  if (event.code === "ArrowDown") state.hook.depth = Math.min(0.95, state.hook.depth + 0.1);
  if (event.code === "Digit1") buyGear(state, "rod");
  if (event.code === "Digit2") buyGear(state, "line");
  if (event.code === "Digit3") buyGear(state, "lure");
  if (event.code === "KeyS") sellCatch(state);
  if (event.code === "Space") {
    event.preventDefault();
    if (state.phase === "aim") charging = true;
    else if (state.phase === "landed") { state.phase = "aim"; state.fish = null; }
    else if (state.phase === "reel") {
      state.progress += 0.075 + state.gear.rod * 0.012;
      state.tension += 0.075;
    } else strike();
  }
}

function onKeyUp(event) {
  keys.delete(event.code);
  if (event.code === "Space" && charging) {
    charging = false;
    if (state.phase === "aim") cast();
  }
}

canvas.addEventListener("pointerdown", () => onKeyDown({ code: "Space", repeat: false, preventDefault() {} }));
canvas.addEventListener("pointerup", () => onKeyUp({ code: "Space" }));
window.addEventListener("keydown", onKeyDown);
window.addEventListener("keyup", onKeyUp);

// Photo scenes for the entry screenshots: real game states, staged by URL.
function stageShot() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  const sampleLog = [
    { ...SPECIES[0], kg: 0.5, price: 4, perfectTide: false },
    { ...SPECIES[1], kg: 1.6, price: 21, perfectTide: true },
    { ...SPECIES[3], kg: 2.8, price: 45, perfectTide: false },
  ];
  if (shot === "1") {
    state.phase = "reel"; state.day = 0.42; state.spotIndex = 1;
    state.fish = { ...SPECIES[3], kg: 3.1, price: 79, perfectTide: true };
    state.hook = { x: 0.58, depth: 0.62 }; state.tension = 0.52; state.progress = 0.62;
    state.log = sampleLog; state.coins = 58;
    state.message = "Hooked a Moon Bass. Tap SPACE to reel, keep tension in the green.";
  }
  if (shot === "2") {
    state.phase = "landed"; state.day = 0.58; state.spotIndex = 2;
    state.fish = { ...SPECIES[5], kg: 6.4, price: 461, perfectTide: true };
    state.log = [...sampleLog, state.fish]; state.coins = 74;
    state.message = "Entered in the ledger: Tide King, 461 coins. SPACE to cast again.";
  }
  if (shot === "3") {
    state.phase = "bite"; state.day = 0.78; state.spotIndex = 0;
    state.fish = { ...SPECIES[4], kg: 2.2, price: 42, perfectTide: false };
    state.hook = { x: 0.34, depth: 0.74 }; state.log = sampleLog; state.coins = 41;
    state.message = "Gold ripple — SPACE now! Strike while the tide hand is honest.";
  }
  if (shot === "4") {
    state.phase = "aim"; state.day = 0.18; state.spotIndex = 1; state.power = 0.78;
    state.log = sampleLog; state.coins = 96; state.gear = { rod: 2, line: 2, lure: 1 };
    state.message = "Read the tide hand. Hold SPACE to charge, release to cast.";
  }
}
stageShot();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!new URLSearchParams(location.search).get("shot")) update(dt);
  else state.time += dt * 0.25;
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
