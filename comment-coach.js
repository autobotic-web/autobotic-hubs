/*
 * comment-coach.js — Autobotic AI and Robotics Education
 * Live "Did / Stuck / Next / Help" helper (Trainer Handbook 5.1) under a teacher's lesson-comment box.
 * SOFT LAUNCH (19 Dec 2026): advice only. It never blocks saving and sends nothing anywhere.
 *
 * How to use in any console:
 *   <script src="https://autobotic-web.github.io/autobotic-hubs/comment-coach.js?v=20261219b"></script>
 * It attaches by itself to #tcdLogNote and to any textarea with data-comment-coach,
 * including boxes that are re-drawn later.
 *
 * Rubric owner: Kian. Full rubric: Trainer Handbook, "Lesson comments".
 */
(function () {
  "use strict";
  if (window.AutoboticCommentCoach) return;

  // Standard = Trainer Handbook 5.1 "Lesson comments: Did, Stuck, Next, Help" (30-60 words).
  var MIN_WORDS = 30, MAX_WORDS = 60;
  var DID_RE = /(^|\n|\.\s*)\s*did\s*:/i;
  var STUCK_RE = /(^|\n|\.\s*)\s*(stuck|stretch)\s*:/i;
  var NEXT_RE = /(^|\n|\.\s*)\s*next\s*:/i;
  var HELP_RE = /(^|\n|\.\s*)\s*help\s*:\s*(alone|one hint|with hints?|hints?|\w+ hints?|with trainer help|trainer help)/i;
  // Next lines that cannot be checked by the next trainer (Handbook 5.1)
  var VAGUE_NEXT_RE = /next\s*:\s*(practi[cs]e at home|continue( next lesson| the lesson)?\.?\s*$|continue next|next lesson\.?\s*$)/im;
  var GENERIC_RE = /\b(great job|good job|well done|excellent work|keep (it )?up|great effort|very smart|good attitude|completed the lesson|good understanding)\b/i;

  var PLACEHOLDER =
    "Did: what THIS child did today (verb, thing, result)…\n" +
    "Stuck: the exact mistake and how they got past it (or Stretch: the harder task you gave)…\n" +
    "Next: one action the next trainer can check…\n" +
    "Help: Alone / With hints / With trainer help (+ was last Next done?)";

  var EX_GOOD =
    "Did: Coded the ultrasonic sensor so the car turns left when something is closer than 15 cm, and showed it twice. " +
    "Stuck: Used \"greater than\" instead of \"less than\"; found it by showing the distance on the LEDs. " +
    "Next: Make the car slow down before it turns. Help: Alone.";
  var EX_BAD = "Great job! He completed the lesson.";

  function words(t) { return (t.trim().match(/\S+/g) || []).length; }

  function check(text) {
    var n = words(text);
    var did = DID_RE.test(text), stuck = STUCK_RE.test(text), help = HELP_RE.test(text);
    var next = NEXT_RE.test(text) && !VAGUE_NEXT_RE.test(text);
    var genericOnly = GENERIC_RE.test(text) && !did;
    var lenOk = n >= MIN_WORDS;
    var found = (did ? 1 : 0) + (stuck ? 1 : 0) + (next ? 1 : 0) + (help ? 1 : 0);
    return { n: n, did: did, stuck: stuck, next: next, help: help, lenOk: lenOk, tooLong: n > MAX_WORDS + 20, genericOnly: genericOnly, found: found };
  }

  function row(ok, label) {
    return '<span style="display:inline-flex;align-items:center;gap:4px;margin-right:12px;white-space:nowrap;color:' +
      (ok ? "#a7f3d0" : "#fca5a5") + '">' + (ok ? "✓" : "○") + " " + label + "</span>";
  }

  function render(panel, text) {
    var c = check(text);
    var head;
    if (!text.trim()) head = '<span style="color:#9fa6dd">Four short lines: Did, Stuck, Next, Help (30-60 words). Name test: would it fit any other child?</span>';
    else if (c.found === 4 && c.lenOk && !c.genericOnly) head = '<span style="color:#a7f3d0;font-weight:800">All four lines there 👍 Now the name test: could it be about any other child?</span>';
    else head = '<span style="color:#fde68a;font-weight:800">' + c.found + " of 4 lines</span>" +
      (c.genericOnly ? ' <span style="color:#fca5a5">· praise only, write what the child did</span>' : "") +
      (c.tooLong ? ' <span style="color:#fde68a">· keep it short (30-60 words)</span>' : "");
    panel.querySelector("[data-cc=status]").innerHTML =
      head + "<br>" +
      row(c.did, "Did:") +
      row(c.stuck, "Stuck: / Stretch:") +
      row(c.next, "Next: (checkable)") +
      row(c.help, "Help: Alone / Hints / Trainer") +
      row(c.lenOk, c.n + " words (30+)");
  }

  function attach(el) {
    if (!el || el.__ccAttached) return;
    // A one-line input is too small for a 4-part comment: swap it for a textarea, same id.
    if (el.tagName === "INPUT") {
      var ta = document.createElement("textarea");
      ta.id = el.id;
      ta.rows = 4;
      ta.value = el.value;
      ta.setAttribute("aria-label", el.getAttribute("aria-label") || "Lesson comment");
      ta.style.cssText = el.style.cssText;
      ta.style.flex = "1 1 100%";
      ta.style.minWidth = "260px";
      ta.style.minHeight = "92px";
      ta.style.resize = "vertical";
      ta.style.lineHeight = "1.45";
      el.parentNode.replaceChild(ta, el);
      el = ta;
    }
    el.__ccAttached = true;
    if (!el.value) el.placeholder = PLACEHOLDER;

    var panel = document.createElement("div");
    panel.setAttribute("data-cc", "panel");
    panel.style.cssText = "flex:1 1 100%;font-size:12.5px;font-weight:700;line-height:1.7;margin:2px 0 4px";
    panel.innerHTML =
      '<div data-cc="status"></div>' +
      '<details style="margin-top:2px"><summary style="cursor:pointer;color:#9fa6dd">See a good and a bad example</summary>' +
      '<div style="margin-top:6px;padding:8px 10px;border-radius:9px;background:#0f2a1e;color:#d1fae5;font-weight:600">✅ ' + EX_GOOD + "</div>" +
      '<div style="margin-top:6px;padding:8px 10px;border-radius:9px;background:#2a1212;color:#fecaca;font-weight:600">❌ ' + EX_BAD +
      " <i>(praise only, fits every child)</i></div></details>";
    el.parentNode.insertBefore(panel, el.nextSibling);

    var update = function () { render(panel, el.value || ""); };
    el.addEventListener("input", update);
    // Console code clears .value after a save without an input event: poll lightly.
    var last = null;
    setInterval(function () {
      if (!document.body.contains(el)) return;
      if (el.value !== last) { last = el.value; update(); }
    }, 700);
    update();
  }

  function scan() {
    var a = document.getElementById("tcdLogNote");
    if (a) attach(a);
    var list = document.querySelectorAll("textarea[data-comment-coach]");
    for (var i = 0; i < list.length; i++) attach(list[i]);
  }

  window.AutoboticCommentCoach = { attach: attach, check: check, scan: scan };
  scan();
  try {
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { setInterval(scan, 1500); }
})();
