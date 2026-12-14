import { SPOTS, tideAt } from "./fish.js";
import { spot, dayValue, catchCount, gearPrice } from "./state.js";

const W = 960, H = 540, WATER_Y = 238;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawFish(ctx, x, y, size, fish, flip = 1, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.fillStyle = fish.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-size * 0.85, 0);
  ctx.lineTo(-size * 1.45, -size * 0.55);
  ctx.lineTo(-size * 1.45, size * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = fish.belly;
  ctx.beginPath();
  ctx.ellipse(size * 0.12, size * 0.16, size * 0.72, size * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#10222e";
  for (let i = 0; i < fish.spots; i++) {
    ctx.beginPath();
    ctx.arc(-size * 0.45 + i * size * 0.22, -size * 0.12 + (i % 2) * size * 0.16, size * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(size * 0.62, -size * 0.12, size * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#10222e";
  ctx.beginPath(); ctx.arc(size * 0.66, -size * 0.12, size * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSkyAndWater(ctx, state) {
  const tide = tideAt(state.day);
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, state.day > 0.72 ? "#2b2a55" : "#8fd0dd");
  sky.addColorStop(1, state.day > 0.72 ? "#c96f4a" : "#e9f3d8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, WATER_Y);
  const sunX = 90 + state.day * 560;
  const sunY = 190 - Math.sin(state.day * Math.PI) * 130;
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.75)";
  for (const [x, y, s] of [[150, 70, 1], [430, 48, 0.7], [610, 92, 0.9]]) {
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(state.time * 0.2 + x) * 8, y, 52 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 34 * s, y + 5, 38 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, "#2e8fa3");
  water.addColorStop(0.45, "#146b84");
  water.addColorStop(1, "#07304a");
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  ctx.strokeStyle = "rgba(255,255,255,.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 12 + i * 11;
    const x = ((i * 173 + state.time * (18 + tide * 30)) % 760) - 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 28, y - 5, x + 58, y);
    ctx.stroke();
  }
  // Kelp silhouettes and deep rocks give each spot a readable depth.
  ctx.strokeStyle = "rgba(24,92,58,.75)";
  ctx.lineWidth = 7;
  for (let i = 0; i < 9; i++) {
    const x = 300 + i * 34;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + Math.sin(state.time + i) * 18, 430, x + 12, 350 + (i % 3) * 24);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(10,35,52,.8)";
  ctx.beginPath();
  ctx.ellipse(620, 532, 190, 42, 0, Math.PI, Math.PI * 2);
  ctx.fill();
}

function drawPierAndAngler(ctx, state) {
  ctx.fillStyle = "#6b4630";
  ctx.fillRect(0, 218, 250, 18);
  for (let x = 18; x < 250; x += 46) ctx.fillRect(x, 232, 12, 74);
  ctx.strokeStyle = "#4c2f20";
  ctx.lineWidth = 3;
  for (let x = 8; x < 250; x += 34) { ctx.beginPath(); ctx.moveTo(x, 218); ctx.lineTo(x, 236); ctx.stroke(); }
  const ax = 196, ay = 218;
  ctx.fillStyle = "#f0b98a";
  ctx.beginPath(); ctx.arc(ax, ay - 58, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#284b63";
  roundRect(ctx, ax - 15, ay - 44, 30, 44, 9); ctx.fill();
  ctx.fillStyle = "#17384e";
  ctx.fillRect(ax - 14, ay, 11, 0);
  ctx.strokeStyle = "#17384e";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ax - 6, ay - 2); ctx.lineTo(ax - 10, ay + 2); ctx.stroke();
  ctx.fillStyle = "#e8b13c";
  ctx.beginPath(); ctx.ellipse(ax, ay - 70, 24, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(ax - 13, ay - 84, 26, 15);
  // Rod bends with tension: the line itself is the bite instrument.
  const bend = state.phase === "reel" ? state.tension * 46 : state.phase === "bite" ? 22 : 6;
  const tipX = ax + 128, tipY = ay - 118 + bend;
  ctx.strokeStyle = "#3a2a1c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ax + 12, ay - 34);
  ctx.quadraticCurveTo(ax + 78, ay - 104, tipX, tipY);
  ctx.stroke();
  return { tipX, tipY };
}

function drawLineAndFish(ctx, state, tip) {
  const hookX = 250 + state.hook.x * 470;
  const hookY = WATER_Y + 24 + state.hook.depth * 235;
  const sag = state.phase === "reel" ? 4 : 34;
  ctx.strokeStyle = state.phase === "bite" ? "#ffe66d" : "rgba(255,255,255,.92)";
  ctx.lineWidth = state.phase === "bite" ? 3.5 : 2.2;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + hookX) / 2, Math.max(tip.tipY, hookY) + sag, hookX, hookY);
  ctx.stroke();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath(); ctx.arc(hookX, WATER_Y + 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(hookX, WATER_Y + 1, 3, 0, Math.PI * 2); ctx.fill();
  if (state.phase === "bite" || state.phase === "reel") {
    ctx.strokeStyle = "rgba(255,230,109,.9)";
    for (let r = 12; r < 44; r += 11) {
      ctx.beginPath();
      ctx.ellipse(hookX, WATER_Y + 5, r + Math.sin(state.time * 9) * 3, r * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (state.fish && ["bite", "reel", "landed"].includes(state.phase)) {
    const landed = state.phase === "landed";
    const fx = landed ? 500 : hookX + 34 + Math.sin(state.time * 7) * 10;
    const fy = landed ? 168 : hookY + 16 + Math.cos(state.time * 9) * 7;
    drawFish(ctx, fx, fy, landed ? 54 : 38 + state.fish.kg * 5, state.fish, landed ? 1 : -1);
    if (landed) {
      ctx.fillStyle = "#12394e";
      ctx.font = "bold 25px Georgia";
      ctx.textAlign = "center";
      ctx.fillText(`${state.fish.name}  ${state.fish.kg.toFixed(1)} kg  ·  ${state.fish.price} coins`, 500, 104);
      if (state.fish.perfectTide) {
        ctx.fillStyle = "#ffe66d";
        ctx.font = "bold 17px Georgia";
        ctx.fillText("PERFECT TIDE ×1.6", 500, 128);
      }
    }
  } else {
    // Shadow fish drift at their tide depth, a hint you can read.
    const shadows = [
      { name: "s", color: "#0d4258", belly: "#0d4258", spots: 0 },
      { name: "s", color: "#0a3850", belly: "#0a3850", spots: 0 },
    ];
    drawFish(ctx, 390 + Math.sin(state.time * 0.7) * 70, 356, 34, shadows[0], 1, 0.55);
    drawFish(ctx, 590 + Math.cos(state.time * 0.5) * 55, 452, 44, shadows[1], -1, 0.5);
  }
  for (const drop of state.splash) {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.beginPath(); ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2); ctx.fill();
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = "rgba(7,28,40,.88)";
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(242,193,78,.75)";
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#f2c14e";
  ctx.font = "bold 17px Georgia";
  ctx.textAlign = "left";
  ctx.fillText(title, x + 16, y + 27);
}

function drawHud(ctx, state) {
  const tide = tideAt(state.day);
  ctx.fillStyle = "rgba(7,28,40,.82)";
  roundRect(ctx, 18, 16, 430, 74, 14); ctx.fill();
  ctx.fillStyle = "#fff8dc";
  ctx.font = "bold 30px Georgia";
  ctx.textAlign = "left";
  ctx.fillText("TIDE LEDGER", 36, 50);
  ctx.font = "15px Georgia";
  ctx.fillStyle = "#cfe8ef";
  ctx.fillText(`${spot(state).name} · ${spot(state).note}`, 36, 74);
  // Tide hand: species feed near their mark on this gauge.
  panel(ctx, 18, 356, 232, 88, "TIDE HAND");
  ctx.strokeStyle = "#cfe8ef"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(40, 408); ctx.lineTo(228, 408); ctx.stroke();
  ctx.fillStyle = "#57b06a"; ctx.fillRect(40 + tide * 188 - 4, 390, 8, 36);
  ctx.fillStyle = "#fff8dc"; ctx.font = "14px Georgia";
  ctx.fillText(tide < 0.35 ? "low water" : tide > 0.72 ? "high water" : "turning tide", 40, 434);
  // Catch log and shop: the day's worth, always on screen.
  panel(ctx, 730, 16, 212, 348, "CATCH LOG");
  ctx.fillStyle = "#fff8dc"; ctx.font = "bold 19px Georgia";
  ctx.fillText(`${catchCount(state)} caught · ${dayValue(state)} coins`, 746, 72);
  ctx.font = "14px Georgia";
  const rows = state.log.slice(-6);
  if (!rows.length) ctx.fillText("No entries yet.", 746, 100);
  rows.forEach((entry, i) => {
    ctx.fillStyle = entry.perfectTide ? "#ffe66d" : "#e8f4f6";
    ctx.fillText(`${entry.name} ${entry.kg.toFixed(1)}kg`, 746, 100 + i * 24);
    ctx.textAlign = "right";
    ctx.fillText(`${entry.price}c`, 926, 100 + i * 24);
    ctx.textAlign = "left";
  });
  ctx.strokeStyle = "rgba(255,255,255,.35)";
  ctx.beginPath(); ctx.moveTo(746, 252); ctx.lineTo(926, 252); ctx.stroke();
  ctx.fillStyle = "#f2c14e"; ctx.font = "bold 16px Georgia";
  ctx.fillText(`SHOP · ${state.coins} coins`, 746, 278);
  ctx.fillStyle = "#e8f4f6"; ctx.font = "14px Georgia";
  const gear = [["1 Rod", "rod"], ["2 Line", "line"], ["3 Lure", "lure"]];
  gear.forEach(([label, kind], i) => {
    const price = gearPrice(state, kind);
    ctx.fillText(`${label} Lv${state.gear[kind]} — ${price ? price + " coins" : "MAX"}`, 746, 300 + i * 21);
  });
  // Message and controls stay out of the water.
  ctx.fillStyle = "rgba(7,28,40,.88)";
  roundRect(ctx, 18, 478, 704, 46, 12); ctx.fill();
  ctx.fillStyle = "#fff8dc"; ctx.font = "16px Georgia";
  ctx.fillText(state.message, 34, 506);
  if (state.phase === "aim") {
    ctx.fillStyle = "#12394e"; roundRect(ctx, 500, 430, 210, 22, 10); ctx.fill();
    ctx.fillStyle = "#f2c14e"; roundRect(ctx, 503, 433, 204 * state.power, 16, 8); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 13px Georgia";
    ctx.fillText("CAST POWER", 560, 424);
  }
  if (state.phase === "reel") {
    ctx.fillStyle = "#12394e"; roundRect(ctx, 360, 196, 320, 26, 12); ctx.fill();
    ctx.fillStyle = "#57b06a"; ctx.fillRect(360 + 320 * 0.34, 196, 320 * 0.34, 26);
    ctx.fillStyle = "#e4572e"; ctx.fillRect(360 + 320 * state.tension - 4, 190, 8, 38);
    ctx.fillStyle = "#12394e"; ctx.font = "bold 14px Georgia"; ctx.textAlign = "center";
    ctx.fillText("TENSION — tap SPACE, keep the needle in green", 520, 186);
    ctx.fillStyle = "#f2c14e"; ctx.fillRect(360, 228, 320 * state.progress, 7);
    ctx.textAlign = "left";
  }
  ctx.fillStyle = "rgba(255,248,220,.92)";
  ctx.font = "13px Georgia";
  ctx.fillText("←/→ spot · ↑/↓ depth · SPACE cast / strike / reel · S sell · 1/2/3 gear", 24, 466);
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  drawSkyAndWater(ctx, state);
  const tip = drawPierAndAngler(ctx, state);
  drawLineAndFish(ctx, state, tip);
  drawHud(ctx, state);
}
