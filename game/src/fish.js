// Species are tide clocks: each one feeds only when the ledger's tide
// hand points near its hour, so reading the water beats mashing cast.
export const SPECIES = [
  { name: "Ledger Minnow", tide: 0.12, depth: 0.25, weight: [0.2, 0.7], value: 3, color: "#f2c14e", belly: "#fff0bd", spots: 2, fight: 0.25 },
  { name: "Kelp Scribe", tide: 0.34, depth: 0.48, weight: [0.8, 2.1], value: 8, color: "#57b06a", belly: "#dff2c9", spots: 5, fight: 0.45 },
  { name: "Copper Dace", tide: 0.52, depth: 0.38, weight: [0.6, 1.8], value: 7, color: "#d97b3f", belly: "#ffe1bd", spots: 3, fight: 0.5 },
  { name: "Moon Bass", tide: 0.72, depth: 0.66, weight: [1.6, 4.2], value: 16, color: "#7d8fd4", belly: "#e6ebff", spots: 4, fight: 0.72 },
  { name: "Ink Eel", tide: 0.88, depth: 0.82, weight: [1.2, 3.4], value: 19, color: "#3b3555", belly: "#a99fd0", spots: 0, fight: 0.8 },
  { name: "Tide King", tide: 0.5, depth: 0.9, weight: [4.5, 8.5], value: 45, color: "#e8b13c", belly: "#fff6d8", spots: 7, fight: 1 },
];

export const SPOTS = [
  { name: "Old Pier", x: 0.2, depthBias: -0.12, note: "shallow, honest minnows" },
  { name: "Kelp Beds", x: 0.48, depthBias: 0.05, note: "scribes hide in green ink" },
  { name: "Deep Ledger", x: 0.78, depthBias: 0.22, note: "kings sign at high tide" },
];

export function tideAt(dayFraction) {
  return 0.5 + 0.5 * Math.sin(dayFraction * Math.PI * 4 - Math.PI / 2);
}

export function pickFish(rng, tide, depth, spot) {
  let best = null;
  let bestScore = -1;
  for (const fish of SPECIES) {
    const tideFit = 1 - Math.abs(fish.tide - tide);
    const depthFit = 1 - Math.abs(fish.depth - depth);
    const spotFit = fish.name === "Tide King" && spot.name !== "Deep Ledger" ? 0.25 : 1;
    const score = (tideFit * 0.62 + depthFit * 0.38) * spotFit * (0.55 + rng() * 0.7);
    if (score > bestScore) { bestScore = score; best = fish; }
  }
  const kg = best.weight[0] + rng() * (best.weight[1] - best.weight[0]);
  const perfectTide = Math.abs(best.tide - tide) < 0.12;
  return { ...best, kg, price: Math.round(best.value * kg * (perfectTide ? 1.6 : 1)), perfectTide };
}
