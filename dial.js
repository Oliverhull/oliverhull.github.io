/* ─────────────────────────────────────────────────────────────
   Oliver's random number sequence, shown on a dial.
   It appears after 30 seconds with no mouse, keyboard, scroll or touch,
   each time in a randomly chosen skin. Close it with the ×.
   Digits are 1–9.
   ───────────────────────────────────────────────────────────── */
(function () {
  var IDLE_MS = 30000;

  /* ---------- the sequence ---------- */
  var PATTERNS = ["5678", "6789", "135", "215", "672"], PATTERN_CHANCE = 70, MUTATION_CHANCE = 35;
  var DIGIT_WEIGHTS = [3, 3, 2, 1, 4, 4, 4, 3, 2];   // weights for the digits 1 to 9
  function weighted() {
    var total = 0, i; for (i = 0; i < 9; i++) total += DIGIT_WEIGHTS[i];
    var r = Math.random() * total; for (i = 0; i < 9; i++) { r -= DIGIT_WEIGHTS[i]; if (r < 0) return i + 1; } return 9;
  }
  var queue = [];
  function next() {
    if (!queue.length) {
      if (Math.random() * 100 < PATTERN_CHANCE) {
        var p = PATTERNS[Math.floor(Math.random() * PATTERNS.length)].split('').map(Number);
        if (Math.random() * 100 < MUTATION_CHANCE) p[Math.floor(Math.random() * p.length)] = weighted();
        queue = p;
      } else queue = [weighted()];
    }
    return queue.shift();
  }

  /* ---------- drawing helpers ---------- */
  var ANG = function (d) { return (d - 1) * 40; };            // 9 digits, 40° apart, 1 at the top
  function pol(r, a, cx, cy) { a = (a - 90) * Math.PI / 180; return [(cx === undefined ? 50 : cx) + r * Math.cos(a), (cy === undefined ? 50 : cy) + r * Math.sin(a)]; }
  function f(n) { return n.toFixed(2); }
  function numerals(r, size, fill, font, weight, upright) {
    var s = '';
    for (var d = 1; d <= 9; d++) {
      var a = ANG(d), p = pol(r, a);
      s += '<text x="' + f(p[0]) + '" y="' + f(p[1]) + '" text-anchor="middle" dominant-baseline="central" font-size="' + size +
        '" font-family="' + font + '" font-weight="' + (weight || 'normal') + '" fill="' + fill + '"' +
        (upright ? '' : ' transform="rotate(' + a + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"') + '>' + d + '</text>';
    }
    return s;
  }
  function ticks(r1, r2, n, stroke, w) {
    var s = '';
    for (var i = 0; i < n; i++) s += '<line x1="50" y1="' + (50 - r2) + '" x2="50" y2="' + (50 - r1) + '" stroke="' + stroke + '" stroke-width="' + w + '" transform="rotate(' + (360 * i / n) + ' 50 50)"/>';
    return s;
  }
  function sector(r1, r2, a1, a2) {
    var p1 = pol(r2, a1), p2 = pol(r2, a2), p3 = pol(r1, a2), p4 = pol(r1, a1), big = (a2 - a1) > 180 ? 1 : 0;
    return 'M' + f(p1[0]) + ',' + f(p1[1]) + ' A' + r2 + ',' + r2 + ' 0 ' + big + ',1 ' + f(p2[0]) + ',' + f(p2[1]) +
      ' L' + f(p3[0]) + ',' + f(p3[1]) + ' A' + r1 + ',' + r1 + ' 0 ' + big + ',0 ' + f(p4[0]) + ',' + f(p4[1]) + ' Z';
  }
  function gear(cx, cy, r, teeth, inner, fill, stroke) {
    var pts = [], n = teeth * 4;
    for (var i = 0; i < n; i++) { var a = 360 * i / n, rr = (i % 4 < 2) ? r : r * inner, p = pol(rr, a, cx, cy); pts.push(f(p[0]) + ',' + f(p[1])); }
    return '<path d="M' + pts.join(' L') + ' Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width=".5"/>';
  }
  // turn a pointer to a digit, alternating direction like a combination lock
  function turner() {
    var rot = 0, dir = 1;
    return function (d) {
      var target = ANG(d), cur = ((rot % 360) + 360) % 360;
      rot += dir > 0 ? ((target - cur + 360) % 360 || 360) : -((cur - target + 360) % 360 || 360);
      dir = -dir; return rot;
    };
  }
  function css(el, t) { el.style.transform = t; }

  /* ---------- the skins ---------- */
  var SKINS = {
    radar: function (box) {
      var grid = '';
      for (var i = 6; i < 100; i += 8) grid += '<line x1="' + i + '" y1="0" x2="' + i + '" y2="100"/><line x1="0" y1="' + i + '" x2="100" y2="' + i + '"/>';
      box.innerHTML = '<svg viewBox="0 0 100 100"><defs>' +
        '<linearGradient id="rbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fafafa"/><stop offset=".55" stop-color="#9a9a9a"/><stop offset="1" stop-color="#2b2b2b"/></linearGradient>' +
        '<radialGradient id="rsw" cx="50%" cy="50%"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></radialGradient>' +
        '<clipPath id="rc"><circle cx="50" cy="50" r="46"/></clipPath></defs>' +
        '<circle cx="50" cy="50" r="46" fill="url(#rbg)"/>' +
        '<g clip-path="url(#rc)" stroke="#fff" stroke-width=".6" opacity=".85">' + grid + '</g>' +
        numerals(39, 7, '#111', 'Courier New,monospace', 'bold', true) +
        '<g class="mv" id="hand" style="transform-origin:50px 50px"><path d="' + sector(0.01, 44, -28, 0) + '" fill="url(#rsw)"/>' +
        '<line x1="50" y1="50" x2="50" y2="6" stroke="#fff" stroke-width="1.8" stroke-linecap="round" style="filter:drop-shadow(0 0 1.5px #fff)"/></g>' +
        '<circle cx="50" cy="50" r="47" fill="none" stroke="#1a1a1a" stroke-width="2.4"/><circle cx="50" cy="50" r="48.6" fill="none" stroke="#e8e8e8" stroke-width="1"/></svg>';
      var h = box.querySelector('#hand'), t = turner();
      return function (d) { css(h, 'rotate(' + t(d) + 'deg)'); };
    },

    clockwork: function (box) {
      var cu = 'url(#cu)', g = '';
      var G = [[50, 50, 15, 12, -0.6], [34, 33, 10, 9, 0.9], [67, 64, 11, 10, 0.8], [33, 66, 8, 8, -1.1], [67, 34, 7, 7, -1.3]];
      G.forEach(function (q, i) {
        var hole = q[2] * 0.6;
        g += '<g class="mv gear" data-k="' + q[4] + '" style="transform-origin:' + q[0] + 'px ' + q[1] + 'px">' + gear(q[0], q[1], q[2], q[3], .82, cu, '#3a1f0a') +
          '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + f(hole) + '" fill="#1c1006"/>';
        for (var k = 0; k < 4; k++) { var p = pol(hole, k * 90, q[0], q[1]); g += '<line x1="' + q[0] + '" y1="' + q[1] + '" x2="' + f(p[0]) + '" y2="' + f(p[1]) + '" stroke="' + cu + '" stroke-width="' + f(q[2] * .16) + '"/>'; }
        g += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + f(q[2] * .18) + '" fill="#2a1608" stroke="' + cu + '" stroke-width=".8"/></g>';
      });
      box.innerHTML = '<svg viewBox="0 0 100 100"><defs>' +
        '<linearGradient id="cu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0b46a"/><stop offset=".45" stop-color="#b8692a"/><stop offset=".7" stop-color="#7a3f14"/><stop offset="1" stop-color="#d89650"/></linearGradient>' +
        '<radialGradient id="cface" cx="50%" cy="45%"><stop offset="0" stop-color="#3a2614"/><stop offset="1" stop-color="#140b04"/></radialGradient></defs>' +
        '<circle cx="50" cy="50" r="49" fill="url(#cface)"/>' + g +
        '<circle cx="50" cy="50" r="48.6" fill="none" stroke="' + cu + '" stroke-width="1.8"/>' +
        '<circle cx="50" cy="50" r="35" fill="none" stroke="' + cu + '" stroke-width="1.8"/>' +
        ticks(45.5, 47.4, 45, '#d9a35c', .5) + numerals(40.5, 10, '#f3bd78', 'Georgia,Times New Roman,serif', 'bold') +
        '<g class="mv" id="hand" style="transform-origin:50px 50px"><line x1="50" y1="56" x2="50" y2="15" stroke="#39ff6a" stroke-width="1.6" stroke-linecap="round" style="filter:drop-shadow(0 0 1.5px #39ff6a)"/>' +
        '<circle cx="50" cy="50" r="3" fill="' + cu + '" stroke="#2a1608" stroke-width=".5"/></g></svg>';
      var h = box.querySelector('#hand'), gs = box.querySelectorAll('.gear'), t = turner();
      return function (d) { var r = t(d); css(h, 'rotate(' + r + 'deg)'); gs.forEach(function (x) { css(x, 'rotate(' + (r * x.dataset.k) + 'deg)'); }); };
    },

    encoder: function (box) {   // a Gray-code rotary encoder disc
      var RINGS = 6, N = 64, r0 = 7, r1 = 39, w = (r1 - r0) / RINGS, disc = '';
      for (var k = 0; k < RINGS; k++) {
        var bit = RINGS - 1 - k, ra = r0 + k * w, rb = ra + w, start = null;
        for (var p = 0; p <= N; p++) {
          var on = p < N && (((p ^ (p >> 1)) >> bit) & 1);
          if (on && start === null) start = p;
          if (!on && start !== null) { disc += '<path d="' + sector(ra, rb, start * 360 / N, p * 360 / N) + '"/>'; start = null; }
        }
      }
      box.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.5" fill="#000"/>' +
        '<g class="mv" id="disc" style="transform-origin:50px 50px">' + ticks(45.2, 48.6, 96, '#fff', 1) +
        numerals(42, 5.5, '#fff', 'Helvetica,Arial,sans-serif', 'bold') +
        '<circle cx="50" cy="50" r="' + r1 + '" fill="#fff"/><g fill="#000">' + disc + '</g></g>' +
        '<path d="M46.5 0 L53.5 0 L50 5.5 Z" fill="#ff2a2a"/></svg>';
      var disk = box.querySelector('#disc'), t = turner();
      return function (d) { css(disk, 'rotate(' + (-t(d)) + 'deg)'); };
    },

    vu: function (box) {
      box.classList.add('wide');
      var s = '', cx = 60, cy = 74, R = 46;
      for (var d = 1; d <= 9; d++) {
        var a = -50 + (d - 1) * 12.5, p1 = pol(R, a, cx, cy), p2 = pol(R + 5, a, cx, cy), pt = pol(R + 11, a, cx, cy);
        s += '<line x1="' + f(p1[0]) + '" y1="' + f(p1[1]) + '" x2="' + f(p2[0]) + '" y2="' + f(p2[1]) + '" stroke="' + (d > 7 ? '#ff5a5a' : '#cfe2ff') + '" stroke-width="1.2"/>' +
          '<text x="' + f(pt[0]) + '" y="' + f(pt[1]) + '" text-anchor="middle" dominant-baseline="central" font-size="6" font-family="Arial,sans-serif" fill="' + (d > 7 ? '#ff7a7a' : '#cfe2ff') + '">' + d + '</text>';
      }
      box.innerHTML = '<svg viewBox="0 0 120 80"><defs>' +
        '<linearGradient id="vbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a6bd4"/><stop offset=".55" stop-color="#0d3c8c"/><stop offset="1" stop-color="#082459"/></linearGradient>' +
        '<linearGradient id="vframe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset="1" stop-color="#3b424a"/></linearGradient></defs>' +
        '<rect x="1" y="1" width="118" height="78" rx="8" fill="url(#vframe)"/>' +
        '<rect x="5" y="5" width="110" height="70" rx="5" fill="url(#vbg)" stroke="#05142f" stroke-width="1"/>' + s +
        '<text x="60" y="52" text-anchor="middle" font-size="11" font-weight="bold" font-family="Arial,sans-serif" fill="#fff">VU</text>' +
        '<circle cx="16" cy="68" r="1.6" fill="#7ff" style="filter:drop-shadow(0 0 2px #7ff)"/><circle cx="104" cy="68" r="1.6" fill="#7ff" style="filter:drop-shadow(0 0 2px #7ff)"/>' +
        '<g class="mv" id="needle" style="transform-origin:60px 74px"><line x1="60" y1="74" x2="60" y2="24" stroke="#e0231f" stroke-width="1.3" stroke-linecap="round"/></g>' +
        '<circle cx="60" cy="74" r="3" fill="#111"/></svg>';
      var n = box.querySelector('#needle');
      return function (d) { css(n, 'rotate(' + (-50 + (d - 1) * 12.5) + 'deg)'); };
    },

    eye: function (box) {
      var rivets = '';
      for (var i = 0; i < 9; i++) { var p = pol(37, i * 40 + 20); rivets += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="1.8" fill="#6f8fc9" stroke="#1c2a44" stroke-width=".5"/>'; }
      box.innerHTML = '<svg viewBox="0 0 100 100"><defs>' +
        '<radialGradient id="rg" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#e2504a"/><stop offset=".6" stop-color="#9a1712"/><stop offset="1" stop-color="#4a0805"/></radialGradient>' +
        '<radialGradient id="scl" cx="42%" cy="38%"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#e6e6e6"/><stop offset="1" stop-color="#9a9a9a"/></radialGradient>' +
        '<radialGradient id="iris" cx="50%" cy="50%"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#1a5fae"/></radialGradient></defs>' +
        '<g class="mv" id="cog" style="transform-origin:50px 50px">' + gear(50, 50, 47, 9, .84, 'url(#rg)', '#2a0503') + rivets + '</g>' +
        numerals(30, 7.5, '#ffd9cf', 'Arial,sans-serif', 'bold', true) +
        '<circle cx="50" cy="50" r="20" fill="#2b2b2b"/><circle cx="50" cy="50" r="18" fill="url(#scl)"/>' +
        '<g class="mv" id="pupil"><circle cx="50" cy="50" r="8.5" fill="url(#iris)" stroke="#0d2f5c" stroke-width=".6"/><circle cx="50" cy="50" r="4.2" fill="#050505"/>' +
        '<circle cx="47.6" cy="47.4" r="1.6" fill="#fff"/></g>' +
        '<ellipse cx="45" cy="41" rx="7" ry="3.5" fill="#fff" opacity=".35"/></svg>';
      var cog = box.querySelector('#cog'), pu = box.querySelector('#pupil'), t = turner();
      return function (d) {
        var r = t(d), p = pol(8, ANG(d), 0, 0);
        css(cog, 'rotate(' + (r * 0.25) + 'deg)'); css(pu, 'translate(' + f(p[0]) + 'px,' + f(p[1]) + 'px)');
      };
    }
  };

  /* ---------- pop up after 30 seconds of inactivity ---------- */
  var box = document.getElementById('seq'), face = document.getElementById('seqface');
  var timer = null, idle = null, shown = false, lastSkin = null, names = Object.keys(SKINS);

  function show() {
    if (shown) return;
    var pick; do { pick = names[Math.floor(Math.random() * names.length)]; } while (pick === lastSkin && names.length > 1);
    lastSkin = pick; face.className = ''; face.innerHTML = '';
    var turn = SKINS[pick](face);
    box.setAttribute('data-skin', pick); box.hidden = false; shown = true;
    turn(next());
    timer = setInterval(function () { turn(next()); }, 1100);
  }
  function hide() { box.hidden = true; shown = false; clearInterval(timer); activity(); }
  function activity() { clearTimeout(idle); idle = setTimeout(show, IDLE_MS); }

  window.tick = activity;   // the pages inside the frame call this when you move, scroll or type
  ['mousemove', 'keydown', 'scroll', 'touchstart', 'click', 'wheel'].forEach(function (e) { window.addEventListener(e, activity, { passive: true }); });
  document.getElementById('seqx').onclick = hide;
  // clicking the dial leaves the site for a bare page of the sequence itself
  face.style.cursor = 'pointer';
  face.onclick = function () {
    location.href = 'sequence.html';   // a whole new page, just the numbers
  };
  activity();
})();
