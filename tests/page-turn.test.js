import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  classifyTurn,
  shouldCompleteTurn,
  swipeCommit,
  turnAngle,
  turnBounce,
  turnLift,
  turnProgress,
  turnSpeed,
  turnPose,
  turnTarget,
} from "../src/page-turn.js";

describe("pasar la hoja", () => {
  it("solo un arrastre claramente horizontal pasa la página", () => {
    assert.equal(classifyTurn(4, 3), "");
    assert.equal(classifyTurn(6, 20), "y");
    assert.equal(classifyTurn(12, 30), "y");
    assert.equal(classifyTurn(-28, 8), "x");
    assert.equal(classifyTurn(30, 10), "x");
    assert.equal(swipeCommit({ dx: -20, dy: 4, speed: 0, width: 390 }), "");
    assert.equal(swipeCommit({ dx: -30, dy: 28, speed: -1, width: 390 }), "");
    assert.equal(swipeCommit({ dx: -90, dy: 12, speed: -0.2, width: 390 }), "next");
    assert.equal(swipeCommit({ dx: 40, dy: 6, speed: 0.8, width: 390 }), "prev");
    assert.equal(swipeCommit({ dx: 70, dy: 8, speed: 0, width: 390 }), "prev");
  });

  it("sigue el orden y rebota en los extremos", () => {
    assert.deepEqual(turnTarget("next", 0, 15), { edge: false, index: 1 });
    assert.deepEqual(turnTarget("prev", 2, 15), { edge: false, index: 1 });
    assert.deepEqual(turnTarget("prev", 0, 15), { edge: true, index: 0 });
    assert.deepEqual(turnTarget("next", 14, 15), { edge: true, index: 14 });
    assert.deepEqual(turnPose("next"), { origin: "left center", from: 0, to: -180 });
    assert.deepEqual(turnPose("prev"), { origin: "left center", from: -180, to: 0 });
  });

  it("el dedo lleva el ángulo y el rebote se queda corto", () => {
    assert.equal(turnProgress(-195, 390, "next"), 0.5);
    assert.equal(turnProgress(195, 390, "prev"), 0.5);
    assert.equal(turnProgress(40, 390, "next"), 0);
    assert.equal(turnAngle(0.5, "next", false), -90);
    assert.equal(turnAngle(0, "prev", false), -180);
    assert.equal(turnAngle(1, "prev", false), 0);
    const bounce = turnBounce(200, 390);
    assert.ok(bounce > 0 && bounce <= 0.18);
    assert.ok(Math.abs(turnAngle(bounce, "prev", true)) < 14);
    assert.equal(turnLift(0), 0);
    assert.ok(turnLift(0.5) > 20);
  });

  it("completa la vuelta o vuelve, y el extremo nunca cambia de mundo", () => {
    assert.equal(shouldCompleteTurn(0.4, 0, false), true);
    assert.equal(shouldCompleteTurn(0.2, 1.1, false), true);
    assert.equal(shouldCompleteTurn(0.2, 0.2, false), false);
    assert.equal(shouldCompleteTurn(0.9, 2, true), false);
    assert.ok(turnSpeed(-1.2, "next") > 0);
    assert.ok(turnSpeed(1.2, "prev") > 0);
  });
});
