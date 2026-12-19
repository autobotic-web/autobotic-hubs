/*
 * comment-coach.js — Autobotic AI and Robotics Education
 * Live "Goal / Did / Gap / Next" helper under a teacher's lesson-comment box.
 * SOFT LAUNCH (19 Dec 2026): advice only. It never blocks saving and sends nothing anywhere.
 *
 * How to use in any console:
 *   <script src="https://autobotic-web.github.io/autobotic-hubs/comment-coach.js?v=20261219a"></script>
 * It attaches by itself to #tcdLogNote and to any textarea with data-comment-coach,
 * including boxes that are re-drawn later.
 *
 * Rubric owner: Kian. Full rubric: Trainer Handbook, "Lesson comments".
 */
(function () {
  "use strict";
  if (window.AutoboticCommentCoach) return;

  var MIN_WORDS = 40;
  var GAP_RE = /\b(still|need(s|ed)? (to|help|more)|not (yet|sure)|struggl\w*|difficult\w*|mix(es|ed)? up|confus\w*|improve\w*|practi[cs]e\w*|work(ing)? on|hard (for|to)|forg[eo]t\w*|careful\w*|unsure)\b/i;
  var NEXT_RE = /\b(next (class|session|time|week|lesson|step)|at home|homework|home task|will (continue|try|finish|start|proceed|add|fix|test|revise|review|learn|build|code|complete|work)|try (to|the|adding|making|changing))\b/i;
  var GENERIC_RE = /\b(great job|good job|well done|excellent work|keep (it )?up|great effort|completed the lesson|good understanding)\b/i;

  var PLACEHOLDER =
    "Goal: what today's lesson/BDIY taught…\n" +
    "Did: one thing THIS child did or explained…\n" +
    "Gap: one thing still being worked on…\n" +
    "Next: next class plan, or one thing to try at home";

  var EX_GOOD =
    "Today Ali worked on Lesson 5, the ultrasonic sensor. He wired it himself and explained why the LED " +
    "turns on when his hand gets closer. He still mixes up the trig and echo pins. Next class he will fix " +
    "that and add a buzzer. At home, ask him to explain how a bat 'sees'.";
  var EX_BAD = "Ali did well today. Completed lesson 5. Good job.";

  function words(t) { return (t.trim().match(/\S+/g) || []).length; }

  function check(text) {
    var n = words(text);
    var gap = GAP_RE.test(text), next = NEXT_RE.test(text);
    var genericOnly = GENERIC_RE.test(text) && n < 25;
    var found = (n >= MIN_WORDS ? 1 : 0) + (gap ? 1 : 0) + (next ? 1 : 0) + (genericOnly ? 0 : 1);
    return { n: n, gap: gap, next: next, genericOnly: genericOnly, found: found };
  }

  function row(ok, label) {
    return '<span style="display:inline-flex;align-items:center;gap:4px;margin-right:12px;white-space:nowrap;color:' +
      (ok ? "#a7f3d0" : "#fca5a5") + '">' + (ok ? "✓" : "○") + " " + label + "</span>";
  }

  function render(panel, text) {
    var c = check(text);
    var head;
    if (!text.trim()) head = '<span style="color:#9fa6dd">Write Goal → Did → Gap → Next (40–80 words).</span>';
    else if (c.found === 4) head = '<span style="color:#a7f3d0;font-weight:800">Looks like a strong comment 👍</span>';
    else head = '<span style="color:#fde68a;font-weight:800">' + c.found + " of 4 checks met</span>";
    panel.querySelector("[data-cc=status]").innerHTML =
      head + "<br>" +
      row(c.n >= MIN_WORDS, c.n + "/" + MIN_WORDS + " words") +
      row(!c.genericOnly && c.n > 0, "Specific to this child") +
      row(c.gap, "Gap (still working on…)") +
      row(c.next, "Next (next class / at home)");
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
      " <i>(no detail about the child, no gap, no next step)</i></div></details>";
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
