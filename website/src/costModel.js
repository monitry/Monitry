// A model of what Full Focus costs per hour, used by the cost estimator in the docs.
//
// It mirrors the app, and is still an ESTIMATE (the app does not log token counts):
//   - the check interval: core/interval.py AdaptiveInterval (base 10 s, +10 s per check up to 120 s, wait = base x U(0.4, 1.6)
//     floored at 10 s, an off-task check snaps the base back to 10 s) and gui.py (first check about 5 s after Start);
//   - the price of one check: Haiku 4.5 at $1 / $5 per million input / output tokens (ai/client.py PRICING), an image of
//     width x (width x 0.625) / 750 tokens (a 16:10 screen, Anthropic's image sizing), about 560 text tokens (system prompt,
//     task, last 10 log lines, notes) and about 125 output tokens. The audit that produced these numbers is in docs/WEBSITE_BRIEF.md.
// It ignores popups (checking pauses while one is open) and the grace period, so a very distracted hour is a little cheaper in
// reality than the model says. Away-from-keyboard time costs nothing and is not modelled.

export const PRICE_IN = 1.0; // dollars per million input tokens
export const PRICE_OUT = 5.0; // dollars per million output tokens
export const TEXT_TOKENS = 560;
export const OUTPUT_TOKENS = 125;
export const ASPECT = 0.625; // height / width of the screenshot

export const INTERVAL = { min: 10, max: 120, step: 10, jitterLo: 0.4, jitterHi: 1.6, firstCheck: 5, apiSeconds: 3 };

// Small seeded random generator, so the same inputs always give the same estimate.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Average number of checks in one hour of monitoring, when a fraction `driftChance` of checks find you off task.
export function checksPerHour(driftChance = 0, { trials = 600, seed = 1 } = {}) {
  const q = Math.min(1, Math.max(0, driftChance));
  const rand = mulberry32(seed);
  const { min, max, step, jitterLo, jitterHi, firstCheck, apiSeconds } = INTERVAL;
  let total = 0;
  for (let n = 0; n < trials; n++) {
    let t = firstCheck;
    let base = min;
    let checks = 0;
    while (t < 3600) {
      checks += 1;
      if (rand() < q) base = min; // off task: snap_down()
      const effective = Math.max(min, base * (jitterLo + (jitterHi - jitterLo) * rand()));
      t += Math.max(apiSeconds, effective); // the wait is effective minus the time the check itself took
      base = Math.min(base + step, max); // step_up()
    }
    total += checks;
  }
  return total / trials;
}

// Dollars for one check at a screenshot width in pixels.
export function costPerCheck(width = 1280) {
  const imageTokens = (width * width * ASPECT) / 750;
  return ((imageTokens + TEXT_TOKENS) * PRICE_IN + OUTPUT_TOKENS * PRICE_OUT) / 1e6;
}

export function estimate({ hoursPerDay = 4, daysPerMonth = 20, driftChance = 0.1, width = 1280 } = {}) {
  const checks = checksPerHour(driftChance);
  const perCheck = costPerCheck(width);
  const perHour = checks * perCheck;
  return { checksPerHour: checks, perCheck, perHour, perDay: perHour * hoursPerDay, perPeriod: perHour * hoursPerDay * daysPerMonth };
}

export const money = (v) => (v < 0.1 ? `$${v.toFixed(3)}` : v < 10 ? `$${v.toFixed(2)}` : `$${v.toFixed(0)}`);
