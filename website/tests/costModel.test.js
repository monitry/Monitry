// Run: node --test website/tests/*.test.js
import assert from "node:assert";
import test from "node:test";

import { checksPerHour, costPerCheck, estimate, money, mulberry32 } from "../src/costModel.js";

test("a calm hour is about 36 checks (the ramp 10, 20 ... 120 s, then about one every 2 minutes)", () => {
  const n = checksPerHour(0);
  assert.ok(n > 34 && n < 40, `got ${n}`);
});

test("drifting more means more checks, up to about one every 10 seconds", () => {
  const calm = checksPerHour(0);
  const some = checksPerHour(0.1);
  const lots = checksPerHour(0.3);
  const always = checksPerHour(1);
  assert.ok(calm < some && some < lots && lots < always);
  assert.ok(always < 380 && always > 250, `always off task: ${always}`);
  // the audit's figures: roughly 57 checks at 10% and 80 at 20%
  assert.ok(some > 45 && some < 70, `10%: ${some}`);
  const fifth = checksPerHour(0.2);
  assert.ok(fifth > 65 && fifth < 95, `20%: ${fifth}`);
});

test("one check at 1280 px costs about a quarter of a cent", () => {
  const c = costPerCheck(1280);
  assert.ok(Math.abs(c - 0.00255) < 0.0001, `got ${c}`);
});

test("smaller screenshots cost less, never less than the text and the answer", () => {
  assert.ok(costPerCheck(320) < costPerCheck(512));
  assert.ok(costPerCheck(512) < costPerCheck(800));
  assert.ok(costPerCheck(800) < costPerCheck(1280));
  assert.ok(costPerCheck(320) > (560 * 1.0 + 125 * 5.0) / 1e6);
});

test("the headline numbers on the site: about $0.09 a calm hour, about $0.20 a very distracted one", () => {
  const calm = estimate({ driftChance: 0 });
  assert.ok(calm.perHour > 0.08 && calm.perHour < 0.1, `calm ${calm.perHour}`);
  const distracted = estimate({ driftChance: 0.2 });
  assert.ok(distracted.perHour > 0.17 && distracted.perHour < 0.24, `distracted ${distracted.perHour}`);
});

test("the estimate is deterministic and scales with hours and days", () => {
  const a = estimate({ hoursPerDay: 2, daysPerMonth: 10, driftChance: 0.1 });
  const b = estimate({ hoursPerDay: 2, daysPerMonth: 10, driftChance: 0.1 });
  assert.deepStrictEqual(a, b);
  assert.ok(Math.abs(a.perPeriod - a.perHour * 20) < 1e-12);
});

test("the random generator is repeatable and in range", () => {
  const r1 = mulberry32(7);
  const r2 = mulberry32(7);
  for (let i = 0; i < 50; i++) {
    const v = r1();
    assert.strictEqual(v, r2());
    assert.ok(v >= 0 && v < 1);
  }
});

test("money formatting", () => {
  assert.strictEqual(money(0.0912), "$0.091");
  assert.strictEqual(money(3.456), "$3.46");
  assert.strictEqual(money(15.4), "$15");
});
