/* Readiness tab of the Trainer Performance page (Kian, 29 Dec 2026).
   Shows what the backend sends (readinessTabCore.js decides every rule) and sends taps back.
   window.RT: receive(message) -> true when used; mount(placeholder) after each page render; count() for the tab number. */
(function () {
  var D = null, V = { s: null, l: null, p: null, i: null }, BUSY = false, MSG = '', ERR = '', Q = null, OPENF = '', box = document.createElement('div');
  box.id = 'rtApp';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var send = function (source, payload) { try { parent.postMessage({ source: source, payload: payload }, '*'); } catch (e) {} };
  var $ = function (i) { return box.querySelector('#' + i); };
  var fd = function (d) { return new Date(d + 'T12:00:00+08:00').toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' }); };
  var plus = function (d, n) { return new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var names = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
  var notReady = function (s) { return s.levels.filter(function (x) { return !x.ready; }); };
  var lates = function (s) { return s.levels.filter(function (x) { return x.late; }).length; };
  function nextOf(s) { return notReady(s).slice().sort(function (a, b) { return a.dates.due < b.dates.due ? -1 : a.dates.due > b.dates.due ? 1 : s.levels.indexOf(a) - s.levels.indexOf(b); })[0]; }
  function hero(k, big, line, small) { return '<div class="rtHero ' + k + '"><i aria-hidden="true">' + (k === 'yes' ? '✓' : '!') + '</i><b>' + big + '</b><strong>' + line + '</strong>' + (small ? '<span>' + small + '</span>' : '') + '</div>'; }
  function badge(s, i) { var on = s.levels[i].ready; return '<span class="rtBg ' + (on ? s.stage.charAt(0) : 'off') + '">' + (on ? '' : '🔒 ') + (i ? '★★★★'.slice(0, i) : '●') + ' ' + s.stage + ' ' + (i ? 'L' + i : 'Foundation') + '</span>'; }
  function badges(s) { return '<h3>' + s.stage + ' badges</h3><div class="rtBgs">' + s.levels.map(function (x, i) { return badge(s, i); }).join('') + '</div>'; }
  function stage(s, k) {
    var r = 5 - notReady(s).length;
    return '<div class="rtRow" style="margin-top:22px"><h3 style="margin:0">' + esc(s.mine ? s.stage : s.trainer + ', ' + s.stage) + '</h3><span class="rtPill ' + (r === 5 ? 'yes' : s.away ? 'away' : 'no') + '">' + (r === 5 ? 'READY' : s.away ? 'AWAY' : 'NOT READY') + '</span></div><div class="sub">' + r + ' of 5 levels ready. Finish by ' + fd(s.end) + (s.misses ? '. Missed dates: ' + s.misses : '') + '</div>' +
      s.levels.map(function (x, i) {
        var d = x.dates, st = x.ready ? 'READY' : 'NOT READY' + (d.permit ? ', PERMIT TO ' + fd(d.permit.to).replace(/ \d{4}$/, '').toUpperCase() : x.late ? ', LATE' : d.pause ? ', DATE PAUSED' : '');
        return '<button type="button" class="rtLv ' + (x.ready ? 'yes' : 'no') + '" data-go="' + k + ',' + i + '"><i aria-hidden="true">' + (x.ready ? '✓' : '✕') + '</i><span><b>' + x.label + '</b> <em>' + st + '</em>' + (x.ready ? '' : '<small>' + esc(cap(x.why.slice(0, 2).join(', '))) + '. Due ' + fd(d.due) + '</small>') + '</span><u aria-hidden="true">›</u></button>';
      }).join('');
  }
  function small(s) { var r = !notReady(s).length; return '<div class="card"><div class="rtRow"><b>' + esc(s.trainer) + ' <span class="sub">' + s.stage + '</span></b><span class="sub">' + (s.away ? 'Away' : r ? '✓ Ready' : 'In progress') + '</span></div><div class="rtMini">' + s.levels.map(function (x, i) { return '<span class="' + (x.ready ? 'y' : '') + '"><b>' + (i ? 'L' + i : 'Found.') + '</b>' + (x.ready ? '✓' : 'Not yet') + '</span>'; }).join('') + '</div></div>'; }
  function big(s, k) {
    var n = notReady(s), w = nextOf(s), asks = s.levels.filter(function (x) { return x.checks.ask; }).length, ps = s.levels.filter(function (x) { return x.dates.pause; }).length;
    return '<button type="button" class="card rtBig" data-open="' + k + '"><span class="rtRow"><b>' + esc(s.trainer) + ' <span class="sub">' + s.stage + '</span></b><span class="rtPill ' + (s.away || (s.test && !s.mine) ? 'away' : n.length ? 'no' : 'yes') + '">' + (s.test && !s.mine ? 'TEST LOGIN' : s.away ? 'AWAY' : n.length ? 'NOT READY' : 'READY') + '</span></span><span class="rtMini">' + s.levels.map(function (x, i) { return '<span class="' + (x.ready ? 'y' : 'n') + '"><b>' + (i ? 'L' + i : 'Found.') + '</b>' + (x.ready ? '✓ Ready' : '✕ Not') + '</span>'; }).join('') + '</span><span class="sub">' + (lates(s) ? '<b style="color:#FF8A80">' + lates(s) + ' late.</b> ' : '') + (s.away && s.away.since ? 'Away since ' + fd(s.away.since) + '. Dates have stopped. ' : s.planned ? 'Away from ' + fd(s.planned.since) + '. ' + (w ? 'Next: ' + w.label + ' by ' + fd(w.dates.due) + '. ' : '') : s.away ? 'Dates have stopped. ' : w ? 'Next: ' + w.label + ' by ' + fd(w.dates.due) + '. ' : '') + 'Missed: ' + s.misses + '. Permits: ' + s.permits + '.' + (asks ? ' <b style="color:#F5C542">Asks for a teach-back.</b>' : '') + (ps && D.kian ? ' <b style="color:#F5C542">Report waiting for you.</b>' : '') + '</span></button>';
  }
  function tttCard(s) {
    var o = s.once, t = o.tttLast;
    return '<h3>TTT check</h3><div class="card"><b>' + (o.ttt ? '✓ Passed. Next one by ' + fd(o.tttUntil) : t && !t.ok ? '✕ Not passed yet' : o.tttUntil ? '✕ Time to take it again' : 'Not taken yet') + '</b><div class="sub">' + (t && !t.ok ? 'Read these topics in the Trainer Handbook again: ' + esc(names(t.topics.filter(function (x) { return !x.ok; }).map(function (x) { return x.label; }))) + '.' : (D.tttCount || 21) + ' questions on safety, conduct and how we teach. About 15 minutes. Every 6 months.') + '</div>' +
      (D.tttOpen && D.tttWait ? '<div class="sub" style="margin-top:8px">You can try again on ' + fd(D.tttWait) + '.</div>' : D.tttOpen ? '<button type="button" class="btn' + (o.ttt ? ' ghost' : '') + '" data-quiz="1">' + (t ? 'Take it again' : 'Start the quiz') + '</button>' : '<div class="sub" style="margin-top:8px">Opens soon: Kian is checking the questions.</div>') + '</div>';
  }
  /* Trial classes, workshops and holiday camps (Kian, 29 Dec 2026). Rules: programmeCore.js. */
  var short = function (d) { return fd(d).replace(/ \d{4}$/, ''); };
  function pState(x) { var g = (x.groups || []).filter(function (z) { return z.ready; }).map(function (z) { return z.group.toUpperCase(); }); return g.length ? g.join(' AND ') + ' READY' : x.key === 'workshop' && x.count ? x.count + ' OF ' + x.of + ' READY' : x.state === 'ready' ? 'READY' : x.state === 'allowed' ? 'ALLOWED TO ' + short(x.until).toUpperCase() : 'NOT READY'; }
  function pRows(p, k) {
    return p.items.map(function (x, i) {
      var c = x.state === 'ready' ? 'yes' : x.state === 'allowed' ? 'mid' : 'no';
      return '<button type="button" class="rtLv ' + c + '" data-prog="' + k + ',' + i + '"><i aria-hidden="true">' + (c === 'yes' ? '✓' : c === 'mid' ? '!' : '✕') + '</i><span><b>' + x.label + '</b> <em>' + pState(x) + '</em>' + (x.steps.length && x.state !== 'ready' ? '<small>Next: ' + esc(x.steps[0][0]) + '</small>' : '') + '</span><u aria-hidden="true">›</u></button>';
    }).join('');
  }
  function pMini(p) { return '<span class="rtMini rt3">' + p.items.map(function (x) { return '<span class="' + (x.state === 'ready' ? 'y' : x.state === 'allowed' ? 'm' : 'n') + '"><b>' + ['Trial', 'Workshop', 'Camp'][['trial', 'workshop', 'camp'].indexOf(x.key)] + '</b>' + (x.key === 'workshop' && x.count ? '✓ ' + x.count + ' of ' + x.of : x.state === 'ready' ? '✓ Ready' : x.state === 'allowed' ? 'To ' + short(x.until) : '✕ Not') + '</span>'; }).join('') + '</span>'; }
  function progList() {
    var P = D.programmes || [], h = ''; if (!P.length) return '';
    P.forEach(function (p, k) { if (p.mine) h += '<h3>Trial classes, workshops and camps</h3>' + pRows(p, k); });
    var o = P.map(function (p, k) { return { p: p, k: k }; }).filter(function (z) { return !z.p.mine; });
    if (D.kian) h += '<h3>Trial classes, workshops and camps</h3><div class="sub">Tap a trainer to score a trial, record a workshop or check a camp.</div>' + o.map(function (z) { return '<button type="button" class="card rtBig" data-popen="' + z.k + '"><span class="rtRow"><b>' + esc(z.p.trainer) + (z.p.test ? ' <span class="sub">test login</span>' : '') + '</b><u aria-hidden="true" style="text-decoration:none;opacity:.7">›</u></span>' + pMini(z.p) + '</button>'; }).join('');
    else if (o.length) h += '<details class="card" style="margin-top:14px"><summary>Other trainers: trials, workshops, camps</summary>' + o.map(function (z) { return '<div style="margin-top:12px"><b>' + esc(z.p.trainer) + '</b>' + pMini(z.p) + '</div>'; }).join('') + '</details>' + o.map(function (z) { return ((z.p.items[0] || {}).look || []).map(function (g) { return '<button type="button" class="btn ghost" data-look="' + g + '" data-prog="' + z.k + ',0">Second look: ' + esc(z.p.trainer) + ', ' + g + ' trial</button>'; }).join(''); }).join('');
    return h;
  }
  var TR = null;   // the trial score being filled in; kept on this phone so a refresh does not lose it
  function trKey(t) { return 'rtTrial:' + t; }
  var TG = 'Beginner', FL = null;   // the trial being recorded, and the 3 faults picked for it
  function pick3(t) { var k = t + TG; if (!FL || FL.k !== k) FL = { k: k, f: (D.progRules.faults[TG] || []).map(function (z) { return [Math.random(), z]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 3).map(function (z) { return z[1]; }) }; return FL.f; }
  function trLoad(t) { if (TR && TR.t === t) return TR; TR = { t: t, s: {}, n: '', d: D.today, k: '', f: '' }; try { var o = JSON.parse(localStorage.getItem(trKey(t)) || 'null'); if (o && o.d === D.today) TR = o; } catch (e) {} return TR; }
  function trSave() { try { localStorage.setItem(trKey(TR.t), JSON.stringify(TR)); } catch (e) {} }
  function trSum() {
    var L = D.progRules.lines, n = 0, tot = 0, bad = []; L.forEach(function (l) { var v = TR.s[l.key]; if (v == null) return; n++; tot += v; if (v === 0 || (l.must && v < 2)) bad.push(l.label); });
    var done = n === L.length, ok = done && tot >= D.progRules.pass && !bad.length;
    return '<b>' + tot + ' of ' + D.progRules.max + '</b> <span class="sub">' + (done ? '' : (L.length - n) + ' lines left. ') + '</span>' + (done && TR.f === '0' ? '<b style="color:#FF9C93">NOT YET</b><div class="sub">Every child must finish.</div>' : done ? '<b style="color:' + (ok ? 'var(--teal)' : '#FF9C93') + '">' + (ok ? 'PASS' : 'NOT YET') + '</b>' : '') + (bad.length ? '<div class="sub">Must improve: ' + esc(names(bad)) + '</div>' : '');
  }
  function rubric(edit, sc) {
    var w = ''; return D.progRules.lines.map(function (l) {
      var h = l.when !== w ? '<h4>' + l.when + '</h4>' : ''; w = l.when;
      return h + '<fieldset><legend>' + l.label + (l.must ? ' <span class="sub">must be 2</span>' : '') + '</legend>' + [2, 1, 0].map(function (v) {
        return edit ? '<label class="rtCk"><input type="radio" name="tr_' + l.key + '" data-tr="' + l.key + ',' + v + '"' + (TR.s[l.key] === v ? ' checked' : '') + '><span><b>' + v + '</b> ' + esc(l.s[v]) + '</span></label>'
          : '<div class="rtRb' + (sc && sc[l.key] === v ? ' on' : '') + '"><b>' + v + '</b> ' + esc(l.s[v]) + '</div>'; }).join('') + '</fieldset>';
    }).join('');
  }
  var ck = function (a, t, on) { return '<label class="rtCk"><input type="checkbox" ' + a + (on ? ' checked' : '') + '><span>' + t + '</span></label>'; };
  function second(who, g) {
    return '<div class="sub">Watch 15 minutes of a later trial. This catches a lucky day.</div><label>Date of the trial<input type="date" id="rtSd" value="' + D.today + '" max="' + D.today + '"></label><label>Was the trial still good?<select id="rtSg"><option value="">Choose…</option><option value="1">Yes</option><option value="0">No</option></select></label>' + ta('rtSn', 'What to improve') + btn('psecond', 'Save');
  }
  function trial(p, x, day) {
    var R = D.progRules, h = '<h3>Each trial</h3>' + x.groups.map(function (g) {
      var li = function (ok, t, m) { return '<div class="sub">' + (ok ? '✓ ' : '– ') + t + (m ? ': ' + m : '') + '</div>'; }, c = g.score;
      return '<div class="card"><div class="rtRow"><b>' + g.group + ' trial</b><span class="rtPill ' + (g.ready ? 'yes' : 'no') + '">' + (g.ready ? 'READY' : 'NOT READY') + '</span></div>' + li(g.skill, '1. Robot check') + li(g.practice, '2. Practice trial') +
        li(c && c.ok, '3. Real trial scored by Kian', c ? c.total + ' of ' + R.max + ' on ' + fd(c.day) + (c.ok ? '' : ', not yet') + (c.note ? '. ' + esc(c.note) : '') : '') + li(g.second && g.second.ok, '4. Second look at a later trial', g.second ? (g.second.ok ? fd(g.second.day) : 'not good yet') : g.ready ? 'still to do' : '') + '</div>';
    }).join('');
    var g = x.groups.filter(function (z) { return z.group === TG; })[0] || x.groups[0], b = TG === 'Beginner', why = '<div class="sub">Pass is ' + R.pass + ' of ' + R.max + ', with no 0. Safety and Right level must be 2. Every child must finish: ' + R.lastTask[TG] + '.</div>';
    if (!D.kian) return h + '<h3>How the checks work</h3><details class="card"><summary>Practice trial: what Kian looks at</summary><ul>' + R.practice.map(function (z) { return '<li>' + z + '</li>'; }).join('') + '</ul></details><details class="card"><summary>Real trial: the 8 lines</summary>' + why.replace(' ' + R.lastTask[TG], ' the last task of the lesson') + rubric(false, g.score && g.score.scores) + '</details>';
    trLoad(p.trainer + '|' + TG);
    h += '<h3>Record a check</h3>' + (x.watched ? '' : form('pwatch', 'Watched one trial class', day('rtPw') + btn('pwatch', 'Save'))) +
      '<div class="rtMini rt2">' + x.groups.map(function (z) { return '<button type="button" class="btn small' + (z.group === TG ? '' : ' ghost') + '" data-tg="' + z.group + '" aria-pressed="' + (z.group === TG) + '" style="margin:0">' + z.group + ' trial</button>'; }).join('') + '</div>' +
      form('pskill', '1. Robot check' + (g.skill ? ' (passed)' : ''), '<div class="sub">About 30 minutes. Set up the 3 faults while the trainer is out of the room. The trainer does not see this list.</div>' + ck('id="rtKl"', 'Finished the whole ' + TG + ' trial lesson on the real robot' + (b ? ', with both robots' : '')) + '<fieldset><legend>Fixed without help</legend>' + pick3(p.trainer).map(function (z, i) { return ck('data-fl="' + i + '"', esc(z)); }).join('') + '</fieldset>' + ta('rtKn', 'What to practise') + btn('pskill', 'Save')) +
      form('ppract', '2. Practice trial' + (g.practice ? ' (passed)' : ''), '<div class="sub">Staff act as three children: one fast, one quiet, one stuck. During the drive, let one robot run away. All points are needed.</div><fieldset><legend>The trainer</legend>' + R.practice.map(function (z, i) { return ck('data-pp="' + i + '"', z); }).join('') + '</fieldset>' + ta('rtQn', 'What to improve') + btn('ppract', 'Save')) +
      form('ptrial', '3. Real trial' + (g.score && g.score.ok ? ' (passed)' : ''), why + '<div class="sub" style="margin-top:8px">' + (b ? 'At least ' + R.minKids.Beginner + ' children. ' : 'You or a ready trainer stays beside this trainer. ') + 'Watch the start, 15 minutes in the middle, and the end. Write down your own level for each child before you hear the trainer\'s.</div>' + day('rtPt', TR.d) + '<label>How many children?<input type="number" inputmode="numeric" id="rtPk" min="1" max="20" value="' + (TR.k || '') + '"></label>' + rubric(true) + '<label>Did every child finish? (' + R.lastTask[TG] + ')<select id="rtPf"><option value="">Choose…</option><option value="1"' + (TR.f === '1' ? ' selected' : '') + '>Yes</option><option value="0"' + (TR.f === '0' ? ' selected' : '') + '>No</option></select></label><div id="rtTrSum" class="rtSum" aria-live="polite">' + trSum() + '</div><label>What to improve<textarea id="rtPn" rows="2" maxlength="500">' + esc(TR.n) + '</textarea></label>' + btn('ptrial', 'Save the score'), Object.keys(TR.s).length > 0) +
      (g.score && g.score.ok ? form('psecond', '4. Second look' + (g.second ? (g.second.ok ? ' (good)' : ' (not good)') : ''), second(p.trainer, g)) : '');
    return h;
  }
  function prog(p, x) {
    if (p.small) { if ((x.look || []).indexOf(TG) < 0) TG = (x.look || [TG])[0]; return '<button type="button" class="btn ghost" data-up="1">‹ Back</button>' + (MSG ? '<div class="card" role="status" style="color:var(--teal)">' + esc(MSG) + '</div>' : '') + ((x.look || []).length ? '<h3>' + esc(p.trainer) + ', ' + TG + ' trial</h3>' + form('psecond', 'Second look', second(p.trainer), true) : '<div class="card sub">Nothing to check here now.</div>'); }
    var R = D.progRules, who = p.mine ? 'You' : esc(p.trainer), be = p.mine ? 'You are' : who + ' is', h = '<button type="button" class="btn ghost" data-up="1">‹ Back</button>', t = D.today;
    var job = { trial: 'run a trial class', workshop: 'lead a workshop', camp: 'lead a holiday camp' }[x.key], day = function (id, v) { return '<label>Date of the trial<input type="date" id="' + id + '" value="' + (v || t) + '" max="' + t + '"></label>'; };
    if (MSG) h += '<div class="card" role="status" style="color:var(--teal)">' + esc(MSG) + '</div>';
    if (x.key === 'workshop' && x.count) h += hero('yes', x.count + ' of ' + x.of + ' READY', 'See which workshops below.');
    else if (x.state === 'ready') h += hero('yes', 'READY', be + ' ready to ' + job + '.', x.key !== 'trial' ? '' : x.groups ? 'For the ' + names(x.groups.filter(function (g) { return g.ready; }).map(function (g) { return g.group; })) + ' trial.' : 'For ' + names(x.l1) + ' children.');
    else if (x.state === 'allowed') h += hero('mid', 'ALLOWED', who + ' may ' + job + ' until ' + fd(x.until) + '.', x.why ? esc(x.why) : 'Not ready yet. Finish the steps below before that date.');
    else h += hero('no', 'NOT READY', be + ' not ready to ' + job + '.');
    if (x.steps.length) h += '<h3>What to do next</h3>' + x.steps.map(function (z, j) { return '<div class="rtStep' + (j ? '' : ' now') + '"><i>' + (j + 1) + '</i><span>' + (j ? '' : '<em>Start here</em>') + '<b>' + esc(z[0]) + '</b><small>' + esc(z[1]) + '</small></span></div>'; }).join('');
    if (x.key === 'trial' && x.groups) h += trial(p, x, day);
    else if (x.key === 'trial') {
      if (x.score) h += '<h3>Last trial score</h3><div class="card"><b>' + x.score.total + ' of ' + R.max + ', ' + (x.score.ok ? 'passed' : 'not yet') + '</b><div class="sub">' + fd(x.score.day) + (x.score.note ? '. ' + esc(x.score.note) : '') + '</div></div>';
      if (D.kian) {
        trLoad(p.trainer);
        h += '<h3>Record a check</h3>' + (x.watched ? '' : form('pwatch', '1. Watched one trial class', day('rtPw') + btn('pwatch', 'Save'))) +
          form('ptrial', (x.watched ? '' : '2. ') + 'Score a trial', '<div class="sub">Tap 2, 1 or 0 on each line. Pass is ' + R.pass + ' of ' + R.max + ', with no 0. Safety and Right level must be 2. You do not need to stay the whole time: watch the start, 15 minutes in the middle, and the end.</div>' + day('rtPt', TR.d) + rubric(true) + '<div id="rtTrSum" class="rtSum" aria-live="polite">' + trSum() + '</div>' + '<label>What to improve<textarea id="rtPn" rows="2" maxlength="500">' + esc(TR.n) + '</textarea></label>' + btn('ptrial', 'Save the score'), Object.keys(TR.s).length > 0);
      } else h += '<h3>How your trial is scored</h3><details class="card"><summary>See the 8 lines</summary><div class="sub">Pass is ' + R.pass + ' of ' + R.max + ', with no 0. Safety and Right level must be 2.</div>' + rubric(false, x.score && x.score.scores) + '</details>';
    }
    if (x.key === 'workshop') {
      h += '<h3>Each workshop</h3>' + x.topics.map(function (o) { return '<div class="card"><div class="rtRow"><b>' + esc(o.topic) + '</b><span class="sub">Skill check: ' + (o.tool ? '✓ passed' : 'not yet') + '</span></div><div class="rtMini rt2">' + o.groups.map(function (g) { return '<span class="' + (g.ready ? 'y' : 'n') + '"><b>' + g.group + '</b>' + (g.ready ? '✓ Ready' : '✕ Not ready') + '<small>' + (g.built ? '✓' : '–') + ' built, ' + (g.assist ? '✓' : '–') + ' assisted</small></span>'; }).join('') + '</div></div>'; }).join('');
      var pts = '<ul>' + R.tools.map(function (z) { return '<li>' + z + '</li>'; }).join('') + '</ul><div class="sub">For 3D modelling:</div><ul>' + R.soft.map(function (z) { return '<li>' + z + '</li>'; }).join('') + '</ul>';
      if (D.kian) h += '<h3>Record a check</h3>' + form('pwork', 'Record a workshop check', '<label>Workshop<select id="rtWt"><option value="">Choose…</option>' + x.topics.map(function (o) { return '<option>' + esc(o.topic) + '</option>'; }).join('') + '<option value="__o">Other workshop</option></select></label><label id="rtWoL" hidden>Name of the workshop<input id="rtWo" maxlength="80"></label><label>Group<select id="rtWg"><option value="">Choose…</option>' + R.groups.map(function (g) { return '<option>' + g + '</option>'; }).join('') + '</select></label><fieldset><legend>Tick what they have done</legend>' + ck('id="rtW1"', 'Built the project of this group themselves') + ck('id="rtW2"', 'Passed the skill check: all points below') + ck('id="rtW3"', 'Assisted once with this group') + '</fieldset><details style="margin-top:12px"><summary>Skill check points</summary>' + pts + '</details><div class="sub" style="margin-top:8px">The skill check counts for both groups. The other two are for one group.</div>' + btn('pwork', 'Save'));
      else h += '<details class="card"><summary>What the skill check looks at</summary>' + pts + '</details>';
    }
    if (x.key === 'camp') {
      if (D.kian) h += '<h3>Record a check</h3>' + (x.missions ? '' : form('pmission', 'Camp robot missions are done', '<div class="sub">You saw the missions of this camp work on the robot.</div>' + btn('pmission', 'Yes, I saw them work'))) + form('pcamp', 'Walk through the camp day', '<div class="sub">Ask the trainer each point. Tick it when the answer is clear. All ' + R.camp.length + ' are needed.</div><fieldset><legend>The trainer can explain</legend>' + R.camp.map(function (z, i) { return ck('data-cp="' + i + '"', z); }).join('') + '</fieldset>' + btn('pcamp', 'Save'));
      else h += '<details class="card"><summary>What Kian will ask you</summary><ul>' + R.camp.map(function (z) { return '<li>' + z + '</li>'; }).join('') + '</ul></details>';
    }
    if (D.kian && x.state !== 'ready') h += '<h3>Only you can do this</h3>' + form('pok', 'Give an exception', '<div class="sub">' + who + ' may ' + job + ' without the checks until this date.</div><label>Until<input type="date" id="rtXd" min="' + t + '" max="' + plus(t, R.okDays) + '"></label>' + ta('rtXn', 'Reason') + btn('pok', 'Give the exception'));
    return h;
  }
  function list() {
    var mine = [], rest = [], h = '';
    D.stages.forEach(function (s, k) { (s.mine ? mine : rest).push({ s: s, k: k }); });
    mine.forEach(function (o) {
      var s = o.s, n = notReady(s), w = nextOf(s);
      if (s.away) h += hero('mid', 'AWAY', 'You are marked as away.', 'Your dates have stopped. They go on when you are back.');
      else if (!n.length) h += hero('yes', 'READY', 'You are ready to teach all ' + s.stage + ' levels.');
      else {
        h += hero('no', 'NOT READY', 'You are not ready to teach ' + (n.length === 5 ? 'any ' + s.stage + ' level' : s.stage + ' ' + names(n.map(function (x) { return x.label; }))) + '.', "You may keep teaching until each level's date. After that, you only assist at a level that is not ready.");
        h += '<div class="rtFirst"><div class="sub">Do this first</div><b>' + esc(w.steps[0][0]) + '</b><div class="sub">' + esc(w.steps[0][1]) + '</div><button type="button" class="btn" data-go="' + o.k + ',' + s.levels.indexOf(w) + '">See all steps for ' + w.label + '</button></div>';
        if (!w.dates.chosen && D.today <= D.chooseBy) h += '<div class="sub" style="margin-top:10px">🔒 Choose your own date for each level by ' + fd(D.chooseBy) + '. If you don\'t, the last date is used.</div>';
      }
      h += stage(s, o.k) + badges(s);
    });
    if (mine.length) h += progList() + tttCard(mine[0].s);
    if (D.kian) {
      var gone = rest.filter(function (o) { return o.s.away && !o.s.test; }), here = rest.filter(function (o) { return !o.s.away && !o.s.test; }), r = here.filter(function (o) { return !notReady(o.s).length; }).length, lt = rest.filter(function (o) { return lates(o.s); }).length;
      h += hero(r === here.length ? 'yes' : 'no', r + ' of ' + here.length + ' READY', r === here.length ? 'Every trainer is ready for their stage.' : (here.length - r) + ' trainer stages are not ready.', lt ? lt + ' with a late level, shown first.' : 'Nothing is late today.') + (gone.length ? '<div class="sub" style="margin-top:8px">Not counted: ' + esc(names(gone.map(function (o) { return o.s.trainer; }))) + ', away.</div>' : '');
      if (!D.tttOpen) h += '<div class="rtFirst"><div class="sub">Do this first</div><b>Check the TTT quiz answers</b><div class="sub">Trainers cannot take the quiz until you say the answers are right.</div><button type="button" class="btn" data-ans="1">Read the ' + D.answers.length + ' questions</button></div>';
    }
    if (D.kian || D.max) { rest.sort(function (a, b) { return (a.s.test ? 2 : a.s.away ? 1 : 0) - (b.s.test ? 2 : b.s.away ? 1 : 0) || lates(b.s) - lates(a.s) || a.k - b.k; }); h += '<h3>' + (D.kian ? 'Tap a trainer' : 'Other trainers') + '</h3>' + rest.map(function (o) { return big(o.s, o.k); }).join(''); }
    else if (rest.length) h += '<details class="card" style="margin-top:22px"><summary>See other trainers</summary>' + rest.map(function (o) { return small(o.s); }).join('') + '</details>';
    if (!mine.length) h += progList();
    if (D.kian) h += (D.tttOpen ? '<button type="button" class="btn ghost" data-ans="1">TTT quiz questions and answers</button>' : '') + records();
    return h + rules();
  }
  var KIND = { away: 'away from', back: 'back at work', date: 'chose a date', final: 'date set by Kian', permit: '14-day permit', wrong: 'said something is wrong', answered: 'answered', count: 'counted as missed', ask: 'asked for a teach-back', assist: 'assisted a class', teachback: 'teach-back', observed: 'observed class', own: 'own project checked', bg: 'background check clear', ttt: 'TTT quiz', tttopen: 'quiz opened', pwatch: 'watched a trial', ptrial: 'trial scored', pskill: 'robot check', ppract: 'practice trial', psecond: 'second look', pwork: 'workshop check', pmission: 'camp missions done', pcamp: 'camp walk-through', pok: 'exception', 'void': 'record cancelled' };
  function records() {
    var R = (D.records || []), gone = {}; R.forEach(function (r) { if (r.kind === 'void') gone[r.note] = 1; });
    if (!R.length) return '';
    return '<details class="card"><summary>Records (only you see this)</summary>' + R.map(function (r) { return '<div class="rtRec"><span>' + (gone[r.id] ? '<s>' : '') + '<b>' + esc(r.trainer || 'All') + '</b> ' + (KIND[r.kind] || r.kind) + (r.level ? ', ' + (r.course === 'programme' ? r.level : (r.course === 'beginner' ? 'Beginner ' : 'Intermediate ') + (r.level === 'foundation' ? 'Foundation' : r.level.toUpperCase())) : '') + (r.day ? ', ' + fd(r.day) : '') + (gone[r.id] ? '</s>' : '') + '<small>' + new Date(r.at).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' }) + ' by ' + esc(r.by) + '</small></span>' + (r.kind === 'void' || gone[r.id] ? '' : '<button type="button" class="btn ghost small" data-void="' + esc(r.id) + '" data-t="' + esc(r.trainer) + '">Cancel</button>') + '</div>'; }).join('') + '</details>';
  }
  function rules() {
    var d = function (t, b) { return '<details class="card"><summary>' + t + '</summary><ul>' + b.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></details>'; };
    return '<h3>Rules</h3>' + d('How deadlines work', ['Each level has a last date.', 'You choose your own date, on or before it. It locks when you save.', 'No date chosen by ' + fd(D.chooseBy) + '? The last date is used.', 'Missed it? Say why and set a new date, at most ' + D.newDays + ' days later. It locks too.', 'Missed twice? You meet Kian and he sets the final date.', 'Waiting for someone to check you is not counted as missed.', 'If a level is not ready by its date, you only assist at that level. Kian can give a 14-day permit.', 'Something wrong on the page? Tap "This is wrong". Your date is paused until Kian answers.']) +
      d('What makes a level ready', ['Every lesson finished, every quiz 80% or more, and the builds of the level checked.', 'TTT check passed. It lasts 6 months.', '3 classes assisted at that level, and 1 class observed.', 'Teach-back: 7 of 9 points, on 3 lessons picked by the system.', 'No students at that level? Your checker plays the student.', 'Nobody can check their own work.']) +
      (D.programmes ? d('Trial classes, workshops and camps', [((D.progRules || {}).practice ? 'Trial class, for Beginner and Intermediate apart: robot check, practice trial, one real trial scored by Kian, then a second look at a later trial. New trainers watch one first.' : 'Trial class: ready for Level 1, watched one trial, and one trial scored by Kian.'), 'Workshop: for each workshop and each group, Beginner or Intermediate: build the project, pass the skill check, assist once.', 'Holiday camp: camp missions done, and the whole day explained to Kian.', 'All of them need the TTT check and the background check.', 'They do not change your Beginner or Intermediate levels.', 'Kian can give an exception until a date.']) : '') +
      d('New trainers: time for each level', ['Beginner: 1 week a level full-time, 2 weeks if you come once a week.', 'Intermediate Foundation and Level 1: 1 week each, or 2.', 'Intermediate Level 2 and Level 3: 2 weeks each, or 4.', 'Intermediate Level 4: 3 weeks, or 6.']);
  }
  function form(id, title, body, open) { return '<details class="card rtForm" data-f="' + id + '"' + (open || OPENF === id ? ' open' : '') + '><summary>' + title + '</summary>' + body + (OPENF === id && ERR ? '<div class="rtErr" role="alert">' + esc(ERR) + '</div>' : '') + '</details>'; }
  var ta = function (id, label, ph) { return '<label>' + label + '<textarea id="' + id + '" rows="2" maxlength="500" placeholder="' + (ph || '') + '"></textarea></label>'; };
  var btn = function (act, text, ghost) { return '<button type="button" class="btn' + (ghost ? ' ghost' : '') + '" data-act="' + act + '">' + text + '</button>'; };
  function dateBox(s, x) {
    var d = x.dates, t = D.today, h = '<h3>Deadline</h3><div class="card' + (x.late ? ' rtLate' : '') + '"><div class="rtRow"><span class="sub">' + (d.final ? 'Final date, set by Kian' : d.chosen ? (s.mine ? 'Your date' : 'Their date') : 'Last date') + '</span><b>' + (s.away ? '⏸ Stopped' : x.late ? '⚠ Late' : d.pause ? '⏸ Paused' : d.chosen ? '🔒 Locked' : 'Not chosen yet') + '</b></div><div class="rtDate">' + (s.away && !s.away.back ? 'Set when back' : fd(d.due)) + '</div>' + (d.chosen ? '<div class="sub">Last date for this level: ' + fd(d.company) + '</div>' : '') +
      (d.hist.length ? '<ul class="sub">' + d.hist.map(function (y) { return '<li>' + fd(y.d) + ': ' + (y.counted ? 'missed. ' : 'moved, not counted. ') + esc(y.why) + (D.kian && !y.counted ? ' <button type="button" class="btn ghost small" data-count="' + esc(y.id) + '">Count as missed</button>' : '') + '</li>'; }).join('') + '</ul>' : '');
    if (s.mine && !x.ready && !d.pause && !s.away) {
      if (x.late && (d.final || d.miss >= 1)) h += '<div class="rtErr">This is your second missed date. Meet Kian to agree the final date.</div>';
      else if (x.late) h += '<label>1. Why was it missed?<select id="rtR"><option value="">Choose a reason</option>' + D.reasons.map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('') + '</select></label>' + ta('rtN', '2. What will you do differently?') + '<label>3. New date, at most ' + D.newDays + ' days from today<input type="date" id="rtD" min="' + t + '" max="' + plus(t, D.newDays) + '"></label>' + btn('date', '🔒 Save and lock');
      else if (!d.chosen) h += '<label>Choose your date, on or before ' + fd(d.company) + '<input type="date" id="rtD" min="' + t + '" max="' + d.company + '" value="' + d.company + '"></label>' + btn('date', '🔒 Save and lock') + '<div class="sub">You cannot change it after you save.</div>';
    }
    if (OPENF === 'date' && ERR) h += '<div class="rtErr" role="alert">' + esc(ERR) + '</div>';
    return h + '</div>';
  }
  /* Away (Kian, 29 Dec 2026): marked on the admin login only. */
  function awayBox(s) {
    if (!D.kian || !('planned' in s)) return '';
    var t = D.today, a = s.away, p = s.planned;
    return '<h3>Only you can do this</h3>' + (a ? form('back', 'Back at work', '<div class="sub">' + esc(s.trainer) + ' is away since ' + fd(a.since) + (a.back ? ', back on ' + fd(a.back) : '') + '. The days away are added to the dates.</div><label>First day back at work<input type="date" id="rtBd" value="' + t + '" min="' + a.since + '" max="' + t + '"></label>' + btn('back', 'Save'))
      : p ? form('back', 'Away from ' + fd(p.since) + (p.back ? ' to ' + fd(p.back) : ''), '<div class="sub">This has not started yet.</div>' + btn('back', 'Cancel it'))
      : form('away', 'Mark as away', '<div class="sub">For a longer break. The dates of ' + esc(s.trainer) + ' stop, and the days away are added. For one day off, use Manage, then Mark trainer leave.</div><label>First day away<input type="date" id="rtAwd" value="' + t + '" min="' + plus(t, -90) + '" max="' + plus(t, 90) + '"></label><label>First day back, if you know it<input type="date" id="rtAwb" min="' + plus(t, 1) + '"></label><div class="sub">With a day here, the status ends by itself. If it is empty, tap Back at work when ' + esc(s.trainer) + ' returns.</div>' + btn('away', 'Mark as away')));
  }
  function level(s, i) {
    var x = s.levels[i], d = x.dates, c = x.checks, nm = s.stage + ' ' + x.label, who = s.mine ? 'You are' : esc(s.trainer) + ' is', h = '<button type="button" class="btn ghost" data-up="1">‹ Back</button>';
    if (MSG) h += '<div class="card" role="status" style="color:var(--teal)">' + esc(MSG) + '</div>';
    if (x.ready) h += hero('yes', 'READY', who + ' ready to teach ' + nm + '.', 'All checks passed.') + '<div class="rtBgs" style="justify-content:center;margin-top:12px">' + badge(s, i) + '</div>';
    else if (d.permit) h += hero('mid', 'PERMIT', (s.mine ? 'You may' : esc(s.trainer) + ' may') + ' teach ' + nm + ' until ' + fd(d.permit.to) + '.', 'Not ready yet. Finish the steps below before it ends.');
    else h += hero('no', 'NOT READY', who + ' not ready to teach ' + nm + '.', x.late ? 'This level is late. ' + (D.today > d.company ? (s.mine ? 'You' : esc(s.trainer)) + ' can only assist until it is ready.' : 'The last date is ' + fd(d.company) + '.') : '');
    if (d.pause) h += '<div class="rtFirst"><b>⏸ Date paused</b><div class="sub">' + (s.mine ? 'You' : esc(s.trainer)) + ' reported: ' + esc(d.pause.why) + '</div>' + (D.kian ? ta('rtA', 'Your answer') + btn('answered', 'Send and start the date again') + (OPENF === 'answered' && ERR ? '<div class="rtErr" role="alert">' + esc(ERR) + '</div>' : '') : '<div class="sub">Kian will answer. The date does not run while you wait.</div>') + '</div>';
    else if (d.reply) h += '<div class="card"><b>Kian answered</b><div>' + esc(d.reply) + '</div></div>';
    if (!x.ready) {
      h += '<h3>What to do next</h3>' + x.steps.map(function (z, j) { return '<div class="rtStep' + (j ? '' : ' now') + '"><i>' + (j + 1) + '</i><span>' + (j ? '' : '<em>Start here</em>') + '<b>' + esc(z[0]) + '</b><small>' + esc(z[1]) + '</small></span></div>'; }).join('');
      if (s.mine && x.steps.some(function (z) { return /TTT check/.test(z[0]); }) && D.tttOpen && !D.tttWait) h += '<button type="button" class="btn ghost" data-quiz="1">Start the TTT quiz</button>';
      if (s.mine && !(c.teach && c.teach.ok)) h += c.ask ? '<div class="card sub">✓ You asked for a teach-back on ' + fd(c.ask) + '. ' + x.checker + ' will agree a time with you.</div>' : btn('ask', 'Ask for my teach-back', 1);
    }
    h += dateBox(s, x);
    var done = [x.lessonsTotal ? x.lessonsDone + ' of ' + x.lessonsTotal + ' lessons finished' : '', s.once.ttt ? 'TTT check passed' : '', c.assist + ' of 3 classes assisted', c.teach ? 'Teach-back ' + c.teach.total + ' of 9' : '', c.observed && c.observed.ok ? 'Observed class passed' : ''].filter(Boolean);
    h += '<h3>So far</h3><div class="card">' + done.map(function (z) { return '<div>' + z + '</div>'; }).join('') + ('bg' in s.once ? '<div class="sub" style="margin-top:6px">Background check: ' + (s.once.bg ? 'clear' : 'not recorded yet') + '. Only ' + (s.mine ? 'you and Kian' : 'you and ' + esc(s.trainer)) + ' see this.</div>' : '') + '</div>';
    if (x.canCheck) {
      var t = D.today, date = function (id) { return '<label>Class date<input type="date" id="' + id + '" value="' + t + '" max="' + t + '"></label>'; }, yn = function (id, q) { return '<label>' + q + '<select id="' + id + '"><option value="">Choose…</option><option value="1">Yes</option><option value="0">No</option></select></label>'; };
      h += '<h3>Record a check</h3>' + form('assist', '1. Assisted a class (' + c.assist + ' of 3)', date('rtAd') + '<label>How many classes that day?<select id="rtAn"><option>1</option><option>2</option><option>3</option></select></label>' + btn('assist', 'Save')) +
        form('teachback', '2. Teach-back' + (c.teach ? ' (' + c.teach.total + ' of 9)' : c.ask ? ' (asked on ' + fd(c.ask) + ')' : ''), teach(s, i, x)) +
        form('observed', '3. Observed class' + (c.observed ? (c.observed.ok ? ' (passed)' : ' (not passed)') : ''), date('rtOd') + yn('rtOc', 'Was every child safe, on task and listening?') + yn('rtOe', 'Were children thinking, asking and trying their own ideas?') + ta('rtOn', 'What to improve') + btn('observed', 'Save'));
      if (D.kian && s.course === 'intermediate' && i === 4 && !c.own) h += form('own', '4. Own AI project', '<div class="sub">All six points of Handbook 15.6 are met.</div>' + btn('own', 'Yes, I checked it'));
    }
    if (D.kian) h += '<h3>Only you can do this</h3>' + (s.once.bg ? '' : form('bg', 'Background check is clear', '<div class="sub">You checked ' + esc(s.trainer) + ' against the child registry. Counts for every level.</div>' + btn('bg', 'Yes, it is clear'))) + (x.ready ? '' : form('permit', 'Give a 14-day permit', '<div class="sub">' + esc(s.trainer) + ' may teach this level until ' + fd(plus(D.today, 14)) + '. Permits so far: ' + s.permits + '</div>' + ta('rtP', 'Reason') + btn('permit', 'Give permit'))) + form('final', 'Set the date yourself', '<label>New date<input type="date" id="rtF" min="' + D.today + '"></label>' + btn('final', 'Save the date'), x.late && d.miss >= 1);
    if (s.mine && !d.pause && !x.ready) h += form('wrong', '⚑ This is wrong', ta('rtW', 'What is wrong?', 'Example: my quiz score is not right') + btn('wrong', 'Send to Kian and pause my date', 1));
    return h;
  }
  var TB = null;
  function teach(s, i, x) {
    var key = s.trainer + s.course + i;
    if (!TB || TB.key !== key) { var a = x.topics.slice().map(function (t) { return [Math.random(), t]; }).sort(function (p, q) { return p[0] - q[0]; }).slice(0, 3).map(function (p) { return p[1]; }); while (a.length < 3) a.push(x.topics[a.length % (x.topics.length || 1)] || 'Your choice'); TB = { key: key, t: a }; }
    return '<div class="sub">Picked at random. Tick what they did. Pass is 7 of 9, with at least 1 on each.</div>' + TB.t.map(function (t, k) { return '<fieldset><legend>' + esc(t) + '</legend>' + ["Explained it in a child's words", 'Found the fault without touching the kit', 'Said what the child should do next'].map(function (q, m) { return '<label class="rtCk"><input type="checkbox" data-tb="' + k + ',' + m + '">' + q + '</label>'; }).join('') + '</fieldset>'; }).join('') + '<div id="rtSum"><b>0 of 9</b></div>' + ta('rtTn', 'What to practise') + btn('teachback', 'Save');
  }
  function answers() {
    return '<button type="button" class="btn ghost" data-up="1">‹ Back</button><h3>TTT quiz: questions and answers</h3><div class="sub">Child protection: all 6 right. Safety: 7 of 8. Conduct: 6 of 7. Teaching: 7 of 8. After a fail, a trainer waits until the next day. Trainers never see this list.</div>' + D.answers.map(function (q, i) { return '<div class="card"><div class="sub">' + (i + 1) + '. ' + q.topic + ' · Handbook ' + q.ref + (q.isNew ? ' · <b style="color:#F5C542">New</b>' : '') + '</div><b>' + esc(q.q) + '</b><div style="color:var(--teal);margin-top:6px">✓ ' + esc(q.a) + '</div>' + q.wrong.map(function (w) { return '<div class="sub">✕ ' + esc(w) + '</div>'; }).join('') + '</div>'; }).join('') +
      (D.tttOpen ? '<div class="card">✓ The quiz is open for trainers.</div>' : '<button type="button" class="btn" data-openq="1">I checked the answers. Open the quiz</button>') + '<button type="button" class="btn ghost" data-quiz="1">Try the quiz yourself</button>' + (ERR ? '<div class="rtErr">' + esc(ERR) + '</div>' : '');
  }
  function quiz() {
    var h = '<button type="button" class="btn ghost" data-up="1">‹ Leave the quiz</button>';
    if (Q.error) return h + '<div class="card">' + esc(Q.error) + '</div>';
    if (Q.res) return h + (Q.res.pass ? hero('yes', 'PASSED', 'You passed the TTT check.', 'Next one in 6 months.') : hero('no', 'NOT YET', 'Read the topics marked ✕ in the Trainer Handbook, then try again tomorrow.')) + '<div class="card">' + Q.res.topics.map(function (t) { return '<div class="rtRow"><span>' + (t.ok ? '✓ ' : '✕ ') + t.label + '</span><b>' + t.n + ' of ' + t.of + ' <span class="sub">need ' + t.need + '</span></b></div>'; }).join('') + '</div>' + (Q.res.saved ? '' : '<div class="sub">Your own try is not saved.</div>') + (Q.res.pass || Q.res.saved ? '' : '<button type="button" class="btn" data-quiz="1">Try again</button>');
    if (!Q.quiz) return h + '<div class="card sub">Loading the questions…</div>';
    var q = Q.quiz[Q.i], n = Q.quiz.length;
    return h + '<div class="sub" style="margin-top:14px">Question ' + (Q.i + 1) + ' of ' + n + '</div><div class="rtBar"><i style="width:' + Math.round(100 * (Q.i + 1) / n) + '%"></i></div><h3 style="font-size:20px">' + esc(q.q) + '</h3>' + q.options.map(function (o, k) { return '<button type="button" class="rtOpt' + (Q.a[q.id] === o ? ' on' : '') + '" aria-pressed="' + (Q.a[q.id] === o) + '" data-o="' + k + '">' + esc(o) + '</button>'; }).join('') +
      '<div style="display:flex;gap:8px">' + (Q.i ? '<button type="button" class="btn ghost" data-qn="-1">Back</button>' : '') + '<button type="button" class="btn" data-qn="1"' + (Q.a[q.id] && !BUSY ? '' : ' disabled') + '>' + (Q.i === n - 1 ? (BUSY ? 'Checking…' : 'Finish') : 'Next') + '</button></div>' + (ERR ? '<div class="rtErr" role="alert">' + esc(ERR) + '</div>' : '');
  }
  function render() {
    if (!D) { box.innerHTML = '<div class="card sub">Loading readiness…</div>'; return; }
    if (D.error) { box.innerHTML = '<div class="card">Could not load readiness. Please refresh the page.</div>'; return; }
    var s = V.s != null && D.stages[V.s], pr = V.p != null && (D.programmes || [])[V.p];
    box.innerHTML = Q ? quiz() : V.ans ? answers() : pr && (!pr.small || V.i != null) ? (V.i != null ? prog(pr, pr.items[V.i]) : '<button type="button" class="btn ghost" data-up="1">‹ All trainers</button><h3>' + esc(pr.trainer) + ': trial classes, workshops and camps</h3>' + pRows(pr, V.p)) : s && !s.small ? (V.l != null ? level(s, V.l) : '<button type="button" class="btn ghost" data-up="1">‹ All trainers</button>' + hero(s.away ? 'mid' : notReady(s).length ? 'no' : 'yes', s.away ? 'AWAY' : notReady(s).length ? 'NOT READY' : 'READY', esc(s.trainer) + ', ' + s.stage, notReady(s).length ? 'Tap a level to see why and what is next.' : '') + (MSG ? '<div class="card" role="status" style="color:var(--teal)">' + esc(MSG) + '</div>' : '') + awayBox(s) + stage(s, V.s) + badges(s)) : list();
  }
  function top() { var h = document.querySelector('.wrap h1'); if (h) h.scrollIntoView({ block: 'start' }); window.scrollTo(0, 0); }
  function save(p, f) { if (BUSY) return; BUSY = true; OPENF = f; ERR = ''; MSG = ''; send('rt-save', p); }
  var val = function (id) { var e = $(id); return e ? e.value : ''; };
  box.addEventListener('input', function (e) { if (TR && e.target.id === 'rtPn') { TR.n = e.target.value; trSave(); } if (TR && e.target.id === 'rtPk') { TR.k = e.target.value; trSave(); } });
  box.addEventListener('change', function (e) { var q = e.target.getAttribute && e.target.getAttribute('data-tr');
    if (q) { q = q.split(','); TR.s[q[0]] = +q[1]; trSave(); $('rtTrSum').innerHTML = trSum(); }
    if (TR && e.target.id === 'rtPf') { TR.f = e.target.value; trSave(); $('rtTrSum').innerHTML = trSum(); }
    if (e.target.id === 'rtWt') $('rtWoL').hidden = e.target.value !== '__o';
    if (e.target.hasAttribute && e.target.hasAttribute('data-tb')) $('rtSum').innerHTML = '<b>' + box.querySelectorAll('[data-tb]:checked').length + ' of 9</b>'; });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'), g = function (a) { return b.getAttribute(a); }, p; if (!b || !box.contains(b)) return;
    if (g('data-up')) { ERR = MSG = OPENF = ''; if (Q) Q = null; else if (V.ans) V.ans = 0; else if (V.p != null) { if (V.i != null && D.kian) V.i = null; else V = { s: null, l: null, p: null, i: null }; } else if (V.l != null && !D.stages[V.s].mine) V.l = null; else V = { s: null, l: null, p: null, i: null }; render(); top(); return; }
    if (p = g('data-go')) { p = p.split(','); V = { s: +p[0], l: +p[1], p: null, i: null }; ERR = MSG = OPENF = ''; render(); top(); return; }
    if (p = g('data-tg')) { TG = p; ERR = MSG = OPENF = ''; render(); return; }
    if (p = g('data-prog')) { if (g('data-look')) TG = g('data-look'); p = p.split(','); V = { s: null, l: null, p: +p[0], i: +p[1] }; ERR = MSG = OPENF = ''; render(); top(); return; }
    if (p = g('data-popen')) { V = { s: null, l: null, p: +p, i: null }; ERR = MSG = OPENF = ''; render(); top(); return; }
    if (p = g('data-open')) { V = { s: +p, l: null, p: null, i: null }; ERR = MSG = OPENF = ''; render(); top(); return; }
    if (g('data-ans')) { V.ans = 1; ERR = ''; render(); top(); return; }
    if (g('data-quiz')) { Q = { i: 0, a: {} }; BUSY = false; ERR = ''; render(); top(); send('rt-quiz'); return; }
    if (p = g('data-o')) { var q = Q.quiz[Q.i]; Q.a[q.id] = q.options[+p]; render(); return; }
    if (p = g('data-qn')) { if (+p > 0 && Q.i === Q.quiz.length - 1) { BUSY = true; render(); send('rt-quiz-send', { answers: Q.a }); return; } Q.i += +p; render(); top(); return; }
    if (g('data-openq')) { b.disabled = true; b.textContent = 'Saving…'; save({ kind: 'tttopen' }, 'ans'); return; }
    if (p = g('data-void')) { if (b.textContent !== 'Tap again to cancel it') { b.textContent = 'Tap again to cancel it'; return; } b.disabled = true; save({ kind: 'void', id: p, trainer: g('data-t') }, ''); return; }
    if (V.p != null && D && D.programmes && V.i != null) {
      var a = g('data-act'), pp = D.programmes[V.p], on = function (id) { return !!$(id).checked; }; if (!a) return;
      var Z = { trainer: pp.trainer, course: 'programme', level: pp.items[V.i].key, kind: a };
      if (a === 'pwatch') Z.day = val('rtPw');
      var tf = function (id) { return val(id) === '' ? undefined : val(id) === '1'; }, ticks = function (q) { return [].map.call(box.querySelectorAll('[' + q + ']'), function (c) { return c.checked; }); };
      if (Z.level === 'trial') Z.group = TG;
      if (a === 'pskill') { var fk = ticks('data-fl'); Object.assign(Z, { lesson: on('rtKl'), faults: FL.f.map(function (t, i) { return { t: t, ok: fk[i] }; }), note: val('rtKn') }); }
      if (a === 'ppract') Object.assign(Z, { points: ticks('data-pp'), note: val('rtQn') });
      if (a === 'psecond') Object.assign(Z, { day: val('rtSd'), good: tf('rtSg'), note: val('rtSn') });
      if (a === 'ptrial') Object.assign(Z, { day: val('rtPt'), scores: TR.s, note: val('rtPn'), kids: +val('rtPk'), finished: tf('rtPf') });
      if (a === 'pwork') Object.assign(Z, { topic: val('rtWt') === '__o' ? val('rtWo') : val('rtWt'), group: val('rtWg'), built: on('rtW1'), tool: on('rtW2'), assist: on('rtW3') });
      if (a === 'pcamp') Z.points = [].map.call(box.querySelectorAll('[data-cp]'), function (c) { return c.checked; });
      if (a === 'pok') Object.assign(Z, { day: val('rtXd'), note: val('rtXn') });
      b.disabled = true; b.setAttribute('data-was', b.textContent); b.textContent = 'Saving…'; save(Z, a); return;
    }
    var s = D && D.stages[V.s], x = s && V.l != null && s.levels[V.l];
    if (s && !x && /^(away|back)$/.test(g('data-act') || '')) {
      var A = { trainer: s.trainer, course: s.course, level: '', kind: g('data-act') }; if (A.kind === 'away') { A.day = val('rtAwd'); A.back = val('rtAwb'); } else A.day = val('rtBd');
      b.disabled = true; b.setAttribute('data-was', b.textContent); b.textContent = 'Saving…'; save(A, A.kind); return;
    }
    if (!x) return;
    var P = { trainer: s.trainer, course: s.course, level: x.key };
    if (p = g('data-count')) { b.disabled = true; save(Object.assign(P, { kind: 'count', id: p }), 'date'); return; }
    var k = g('data-act'); if (!k) return; P.kind = k;
    var yn = function (id) { return val(id) === '' ? undefined : val(id) === '1'; };
    if (k === 'date') Object.assign(P, { day: val('rtD'), reason: val('rtR'), note: val('rtN') });
    if (k === 'final') P.day = val('rtF');
    if (k === 'permit') P.note = val('rtP');
    if (k === 'wrong') P.note = val('rtW');
    if (k === 'answered') P.note = val('rtA');
    if (k === 'assist') Object.assign(P, { day: val('rtAd'), n: +val('rtAn') });
    if (k === 'observed') Object.assign(P, { day: val('rtOd'), control: yn('rtOc'), engage: yn('rtOe'), note: val('rtOn') });
    if (k === 'teachback') Object.assign(P, { note: val('rtTn'), topics: TB.t.map(function (t, i) { return { t: t, pts: [0, 1, 2].map(function (m) { return box.querySelector('[data-tb="' + i + ',' + m + '"]').checked; }) }; }) });
    b.disabled = true; b.setAttribute('data-was', b.textContent); b.textContent = 'Saving…'; save(P, k);
  });
  var SAID = { away: 'Marked as away. The dates have stopped.', back: 'Saved. The dates go on.', date: '🔒 Saved. The date is locked.', final: 'Saved. The new date is set.', permit: 'Permit given.', wrong: 'Sent to Kian. Your date is paused.', answered: 'Sent. The date runs again.', ask: 'Sent. Your checker will agree a time with you.', assist: 'Saved.', teachback: 'Saved.', observed: 'Saved.', bg: 'Saved.', own: 'Saved.', count: 'Counted as missed.', pwatch: 'Saved.', ptrial: 'Trial score saved.', pskill: 'Robot check saved.', ppract: 'Practice trial saved.', psecond: 'Second look saved.', pwork: 'Workshop check saved.', pmission: 'Saved.', pcamp: 'Saved.', pok: 'Exception given.' };
  window.RT = {
    receive: function (d) {
      if (!d) return false;
      if (d.source === 'readiness-tab') { D = d; if (D.stages && V.s != null && !D.stages[V.s]) V = { s: null, l: null, p: null, i: null }; if (!Q && !box.contains(document.activeElement && /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName) ? document.activeElement : null)) render(); return true; }
      if (d.source === 'rt-saved') {
        BUSY = false;
        if (d.ok) { if (d.kind === 'pskill') FL = null; MSG = SAID[d.kind] || ''; OPENF = ''; TB = null; if (d.kind === 'ptrial' && TR) { try { localStorage.removeItem(trKey(TR.t)); } catch (e) {} TR = null; } if (document.activeElement && box.contains(document.activeElement)) document.activeElement.blur(); render(); if (V.l != null || V.i != null) top(); return true; }
        ERR = d.error || 'Could not save. Please try again.';
        // keep what the person typed: put the message next to the button instead of drawing the page again
        var b = box.querySelector('[data-was]'); if (b) { b.disabled = false; b.textContent = b.getAttribute('data-was'); b.removeAttribute('data-was'); var m = b.nextElementSibling && b.nextElementSibling.className === 'rtErr' ? b.nextElementSibling : document.createElement('div'); m.className = 'rtErr'; m.setAttribute('role', 'alert'); m.textContent = ERR; b.parentNode.insertBefore(m, b.nextSibling); ERR = ''; } else render();
        return true;
      }
      if (d.source === 'ttt-quiz') { if (Q) { Q.quiz = d.quiz; Q.error = d.error; render(); } return true; }
      if (d.source === 'ttt-result') { BUSY = false; if (Q) { if (d.ok) Q.res = d; else ERR = d.error || 'Could not save. Please try again.'; render(); top(); } return true; }
      return false;
    },
    ready: function () { return !!(D && !D.error && D.stages); },
    end: function (name, course) { var s = this.ready() && D.stages.filter(function (x) { return x.trainer.toLowerCase() === String(name).toLowerCase() && x.course === course && x.end; })[0]; return s ? fd(s.end) : ''; },
    count: function () { if (!this.ready()) return 0; return D.stages.reduce(function (n, s) { return n + (s.small ? 0 : s.levels.filter(function (x) { return D.kian ? x.dates.pause || x.checks.ask || (x.late && x.dates.miss >= 1) : s.mine && x.late; }).length); }, D.kian && !D.tttOpen ? 1 : 0); },
    mount: function (el) { if (el) el.appendChild(box); if (!box.innerHTML) render(); }
  };
  var st = document.createElement('style');
  st.textContent = '#rtApp h3{font:700 17px/1.3 Sora,system-ui,sans-serif;margin:24px 0 8px}#rtApp .card{margin-top:10px}#rtApp summary{cursor:pointer;font-weight:700;min-height:28px}#rtApp li{margin:6px 0}#rtApp ul{padding-left:20px;margin:8px 0}' +
    '.rtHero{border-radius:16px;padding:18px;margin-top:14px;text-align:center;color:#fff;border:3px solid}.rtHero i{display:block;width:52px;height:52px;border-radius:50%;background:#fff;margin:0 auto 6px;font:800 34px/52px Sora,sans-serif}.rtHero b{display:block;font:800 36px/1.1 Sora,sans-serif}.rtHero strong{display:block;font-size:19px;line-height:1.35;margin-top:8px}.rtHero span{display:block;font-size:15px;margin-top:8px}.rtHero.no{background:#B3261E;border-color:#FF8A80}.rtHero.no i{color:#B3261E}.rtHero.yes{background:#00695A;border-color:#00C9A7}.rtHero.yes i{color:#00695A}.rtHero.mid{background:#6B4E00;border-color:#F5C542}.rtHero.mid i{color:#6B4E00}' +
    '#rtApp input[type=date]{-webkit-appearance:none;appearance:none;display:block;box-sizing:border-box;width:100%;min-width:0;max-width:100%;min-height:44px;text-align:left}#rtApp input[type=date]::-webkit-date-and-time-value{text-align:left}#rtApp label,#rtApp fieldset{min-width:0}.rtPill.away{background:#33405C;color:#E6ECF5;white-space:nowrap}.rtFirst{border:2px solid #F5C542;border-radius:14px;padding:14px;margin-top:12px}.rtFirst>b{display:block;font-size:18px}.rtRow{display:flex;justify-content:space-between;align-items:center;gap:10px}.rtPill{font:800 13px Sora,sans-serif;border-radius:99px;padding:5px 12px;color:#fff;white-space:nowrap}.rtPill.no{background:#B3261E}.rtPill.yes{background:#00695A}' +
    '.rtLv{width:100%;display:flex;gap:12px;align-items:center;text-align:left;color:inherit;font:inherit;background:var(--panel);border:1px solid var(--line);border-left:6px solid #FF6B60;border-radius:12px;padding:12px;margin-top:8px;cursor:pointer;min-height:60px}.rtLv.yes{border-left-color:#00C9A7}.rtLv i{flex:none;width:34px;height:34px;border-radius:50%;font:800 18px/34px Sora,sans-serif;text-align:center;color:#fff;background:#B3261E}.rtLv.yes i{background:#00695A}.rtLv span{flex:1}.rtLv em{font-style:normal;font-weight:700;font-size:14px;color:#FF8A80;margin-left:6px}.rtLv.yes em{color:#00C9A7}.rtLv small{display:block;font-size:14px;opacity:.85}.rtLv u{text-decoration:none;font-size:26px;opacity:.7}' +
    '.rtBig{width:100%;text-align:left;color:inherit;font:inherit;cursor:pointer;display:block}.rtBig>.sub{display:block;margin-top:10px}.rtMini{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:10px}.rtMini>span{border:1px solid var(--line);border-radius:8px;padding:6px 2px;text-align:center;font-size:13px}.rtMini b{display:block}.rtMini .y{border-color:#00C9A7;color:#00C9A7}.rtMini .n{border-color:#FF8A80;color:#FF8A80}' +
    '.rtBgs{display:flex;flex-wrap:wrap;gap:8px}.rtBg{border-radius:99px;padding:6px 12px;font-weight:700;font-size:14px;border:2px solid}.rtBg.B{background:#0E4D3F;border-color:#35D07F;color:#B9F6D3}.rtBg.I{background:#4A3B08;border-color:#F5C542;color:#FFE59A}.rtBg.off{border-color:var(--line);color:#9AA6C0}' +
    '.rtStep{display:flex;gap:12px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px;margin-top:8px}.rtStep.now{border:2px solid #F5C542}.rtStep i{flex:none;font:700 15px/28px "JetBrains Mono",monospace;width:28px;height:28px;border-radius:50%;text-align:center;background:var(--teal);color:#0B1120}.rtStep b,.rtStep small{display:block}.rtStep small{font-size:14px;opacity:.85}.rtStep em{font-style:normal;font-weight:700;font-size:13px;color:#F5C542}' +
    '.rtDate{font:700 22px "JetBrains Mono",monospace;margin:4px 0}.rtLate{border-color:#FF8A80!important}.rtErr{color:#FF9C93;font-weight:700;margin-top:10px}#rtApp label{display:block;font-weight:700;margin-top:12px}#rtApp input:not([type=checkbox]),#rtApp select,#rtApp textarea{display:block;width:100%;box-sizing:border-box;min-height:48px;margin-top:6px;padding:10px;border-radius:10px;border:1px solid var(--line);background:#0B1120;color:#fff;font:400 16px "DM Sans",sans-serif;color-scheme:dark}' +
    '#rtApp fieldset{border:1px solid var(--line);border-radius:12px;margin:12px 0 0;padding:4px 12px 10px}#rtApp legend{font-weight:700;padding:0 6px}#rtApp .rtCk{display:flex;gap:10px;align-items:center;font-weight:400;min-height:44px;margin:0}.rtCk input{width:22px;height:22px;flex:none}.rtRec{display:flex;justify-content:space-between;gap:10px;align-items:center;border-top:1px solid var(--line);padding:8px 0}.rtRec small{display:block;opacity:.8}#rtApp .btn.small{width:auto;margin:0;flex:none}' +
    '.rtOpt{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:var(--panel);border:2px solid var(--line);border-radius:12px;padding:14px;min-height:56px;margin-top:10px;cursor:pointer}.rtOpt.on{border-color:var(--teal);background:rgba(0,201,167,.16)}.rtBar{height:8px;border-radius:9px;background:var(--line);margin-top:6px}.rtBar i{display:block;height:8px;border-radius:9px;background:var(--teal)}#rtApp .btn:disabled{opacity:.45}#rtApp button:focus-visible,#rtApp summary:focus-visible{outline:3px solid #fff;outline-offset:2px}';
  st.textContent += '.rtMini.rt3{grid-template-columns:repeat(3,1fr)}.rtMini.rt2{grid-template-columns:repeat(2,1fr)}.rtMini small{display:block;opacity:.85;font-size:12px}.rtMini .m{border-color:#F5C542;color:#F5C542}.rtLv.mid{border-left-color:#F5C542}.rtLv.mid i{background:#F5C542;color:#0B1120}.rtLv.mid em{color:#F5C542}#rtApp h4{font:700 15px/1.3 Sora,system-ui,sans-serif;color:#F5C542;margin:20px 0 0}#rtApp input[type=radio]{display:block;width:22px;height:22px;min-height:0;margin:0;padding:0;flex:none}#rtApp .rtCk{padding:6px 0}.rtRb{padding:6px 8px;border-radius:8px;font-size:15px}.rtRb.on{background:rgba(0,201,167,.18);border:1px solid var(--teal)}.rtSum{position:sticky;bottom:0;background:#0B1120;border:1px solid var(--line);border-radius:12px;padding:12px;margin-top:12px}';
  /* Half the height, same width (Kian, 29 Dec 2026): the sign sits beside the big word. */
  st.textContent += '.rtHero{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:10px;row-gap:2px;padding:10px 12px}.rtHero i{width:26px;height:26px;font-size:17px;line-height:26px;margin:0;flex:none}.rtHero b{font-size:22px;line-height:28px;margin:0}.rtHero strong{flex:1 0 100%;font-size:15px;line-height:20px;margin:0}.rtHero span{flex:1 0 100%;font-size:13px;line-height:18px;margin:0}';
  document.head.appendChild(st);
})();
