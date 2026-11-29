import { test } from "node:test";
import assert from "node:assert/strict";
import { zoneOf, toMap, dist } from "../src/insights/rift.js";

test("bases", () => {
  assert.deepEqual(zoneOf(500, 500), { area: "base", side: null, half: 100 });
  assert.deepEqual(zoneOf(14300, 14300), { area: "base", side: null, half: 200 });
});

test("lanes", () => {
  assert.equal(zoneOf(1200, 9000).area, "top");
  assert.equal(zoneOf(9000, 1200).area, "bot");
  assert.equal(zoneOf(7400, 7400).area, "mid");
});

test("river sides", () => {
  assert.deepEqual(zoneOf(9500, 5300), { area: "river", side: "bot", half: null });
  assert.deepEqual(zoneOf(4400, 9800), { area: "river", side: "top", half: null });
});

test("jungle halves", () => {
  const z = zoneOf(3500, 7600);
  assert.equal(z.area, "jungle");
  assert.equal(z.half, 100);
  assert.equal(zoneOf(11000, 7000).half, 200);
});

test("map calibration on the fountains", () => {
  const a = toMap(394, 461);
  assert.ok(Math.abs(a.u - 0.107) < 0.01 && Math.abs(a.v - 0.948) < 0.01);
  const b = toMap(14340, 14390);
  assert.ok(Math.abs(b.u - 0.891) < 0.01 && Math.abs(b.v - 0.107) < 0.01);
});

test("dist", () => {
  assert.equal(dist({ x: 0, y: 0 }, { x: 3, y: 4 }), 5);
});
