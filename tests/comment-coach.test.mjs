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
  const r = check("Today Ali worked on Lesson 5, the ultrasonic sensor. He wired it himself and explained why the LED turns on when his hand gets closer. He still mixes up the trig and echo pins. Next class he will fix that and add a buzzer. At home, ask him to explain how a bat sees.");
  assert.equal(r.found, 4);
});
test("short praise-only comment flagged generic", () => {
  const r = check("Completed lesson 5. Good job.");
  assert.equal(r.genericOnly, true);
  assert.equal(r.gap, false);
  assert.equal(r.next, false);
});
test("empty comment meets no word or gap/next check", () => {
  const r = check("");
  assert.equal(r.n, 0);
  assert.equal(r.gap || r.next, false);
});
