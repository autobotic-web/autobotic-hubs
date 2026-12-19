// node --test tests/comment-coach.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
globalThis.window = {};
globalThis.document = { getElementById: () => null, querySelectorAll: () => [], documentElement: {} };
globalThis.MutationObserver = function () { this.observe = () => {}; };
createRequire(import.meta.url)("../comment-coach.js");
const { check } = globalThis.window.AutoboticCommentCoach;

test("strong comment meets all 4 checks", () => {
  const r = check("Did: Coded the ultrasonic sensor so the car turns left when something is closer than 15 cm, and showed it twice. Stuck: Used greater than instead of less than; found it by showing the distance on the LEDs. Next: Make the car slow down before it turns. Help: Alone.");
  assert.equal(r.found, 4);
  assert.equal(r.lenOk, true);
});
test("short praise-only comment flagged generic", () => {
  const r = check("Completed lesson 5. Good job.");
  assert.equal(r.genericOnly, true);
  assert.equal(r.stuck, false);
  assert.equal(r.next, false);
});
test("empty comment meets no word or gap/next check", () => {
  const r = check("");
  assert.equal(r.n, 0);
  assert.equal(r.found, 0);
});

test("uncheckable Next does not count", () => {
  assert.equal(check("Did: built the car. Next: practise at home").next, false);
  assert.equal(check("Did: built the car. Next: Add a buzzer that beeps under 10 cm.").next, true);
});
test("Stretch counts as the Stuck line; Help needs a level", () => {
  const r = check("Did: x. Stretch: added a score. Next: y. Help: With hints");
  assert.equal(r.stuck, true); assert.equal(r.help, true);
  assert.equal(check("Did: x. Help: ok").help, false);
});
