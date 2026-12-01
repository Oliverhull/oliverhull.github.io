/* ─────────────────────────────────────────────────────────────
   Oliver's random number sequence, shown on a dial.
   It appears after 30 seconds with no mouse, keyboard, scroll or touch,
   each time in a randomly chosen skin. Close it with the ×.
   Digits are 1–9.
   ───────────────────────────────────────────────────────────── */
(function () {
  var IDLE_MS = /[?&]fast/.test(location.search) ? 1000 : 60000;   // add ?fast to the address to test at 1 second
  var GAP_MS = /[?&]fast/.test(location.search) ? 1000 : 90000;    // time between one dial and the next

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

  /* ---------- more skins: knobs, gauges, lights, rulers, displays and odd things ---------- */
  var UID = 0; function uid() { return 'q' + (++UID); }
  function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] !== undefined ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join(''); }
  function lg(id, a, x2, y2) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 === undefined ? 0 : x2) + '" y2="' + (y2 === undefined ? 1 : y2) + '">' + stops(a) + '</linearGradient>'; }
  function rg(id, a, cx, cy, r) { return '<radialGradient id="' + id + '" cx="' + (cx || '50%') + '" cy="' + (cy || '50%') + '" r="' + (r || '50%') + '">' + stops(a) + '</radialGradient>'; }
  function T(x, y, t, size, fill, font, extra) {
    return '<text x="' + f(x) + '" y="' + f(y) + '" text-anchor="middle" dominant-baseline="central" font-size="' + size + '" font-family="' + (font || 'Arial,sans-serif') + '" fill="' + fill + '"' + (extra || '') + '>' + t + '</text>';
  }
  function put(box, vb, defs, body) { box.innerHTML = '<svg viewBox="' + vb + '"><defs>' + defs + '</defs>' + body + '</svg>'; }
  var SHAPE = { vu: 'wide' };
  var SIZES = { sq: [140, 140], wide: [180, 120], tall: [60, 144], long: [230, 63] };
  function DIGITS(fn) { var s = ''; for (var d = 1; d <= 9; d++) s += fn(d); return s; }

  /* knobs: a body that turns, numbers round the outside */
  function knob(o) {
    return function (box) {
      var u = uid(), R = o.R || 30, nr = o.nr || R + 11;
      var defs = rg(u + 'b', o.body, '38%', '30%', '80%') + (o.cap ? rg(u + 'c', o.cap, '40%', '35%', '70%') : '') + (o.ring ? lg(u + 'r', o.ring, 1, 1) : '');
      var s = '<circle cx="50" cy="50" r="49" fill="' + o.face + '"/>';
      if (o.ring) s += '<circle cx="50" cy="50" r="' + (R + 5) + '" fill="url(#' + u + 'r)"/>';
      if (o.leds) s += DIGITS(function (d) { var p = pol(nr + 6.5, ANG(d)); return '<circle class="lit" data-d="' + d + '" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="1.8" fill="#223"/>'; });
      if (o.ticks) s += ticks(R + 3, R + 6, o.ticks, o.num, .5);
      s += numerals(nr, o.size || 8, o.num, o.font || 'Arial,sans-serif', 'bold', true);
      s += '<g class="mv" style="transform-origin:50px 50px">';
      s += o.ridges ? gear(50, 50, R, o.ridges, .95, 'url(#' + u + 'b)', o.edge || '#000') : '<circle cx="50" cy="50" r="' + R + '" fill="url(#' + u + 'b)" stroke="' + (o.edge || '#000') + '" stroke-width=".6"/>';
      if (o.mesh) { var m = ''; for (var x = -1; x <= 1.01; x += .14) for (var y = -1; y <= 1.01; y += .14) if (x * x + y * y < .8) m += '<circle cx="' + f(50 + x * R * .62) + '" cy="' + f(50 + y * R * .62) + '" r=".9" fill="#111"/>'; s += '<circle cx="50" cy="50" r="' + f(R * .66) + '" fill="#5a5a5a"/>' + m; }
      if (o.cap) s += '<circle cx="50" cy="50" r="' + (o.capR || R * .55) + '" fill="url(#' + u + 'c)"/>';
      s += o.lever ? '<rect x="45" y="' + (50 - R - 4) + '" width="10" height="' + (R + 8) + '" rx="3" fill="' + o.ptr + '" stroke="#000" stroke-width=".5"/>'
        : '<line x1="50" y1="' + (50 - R * (o.ptrIn || .3)) + '" x2="50" y2="' + (50 - R + 2.5) + '" stroke="' + o.ptr + '" stroke-width="' + (o.ptrW || 2.4) + '" stroke-linecap="round"/>';
      s += '</g>';
      put(box, '0 0 100 100', defs, s);
      var g = box.querySelector('.mv'), t = turner(), L = box.querySelectorAll('.lit');
      return function (d) {
        css(g, 'rotate(' + t(d) + 'deg)');
        L.forEach(function (e) { var on = +e.dataset.d === d; e.setAttribute('fill', on ? (o.ledOn || '#3cf') : '#223'); e.style.filter = on ? 'drop-shadow(0 0 2px ' + (o.ledOn || '#3cf') + ')' : ''; });
      };
    };
  }

  /* gauges: a needle sweeping over a scale */
  function gauge(o) {
    return function (box) {
      var u = uid(), cx = 50, cy = o.cy || 50, R = o.R || 36, a0 = o.a0, a1 = o.a1;
      var A = function (d) { return a0 + (d - 1) * (a1 - a0) / 8; };
      var defs = rg(u + 'f', o.faceG, '50%', '40%', '70%') + lg(u + 'h', o.rim, 1, 1);
      var s = o.square ? '<rect x="1" y="1" width="98" height="98" rx="8" fill="url(#' + u + 'h)"/><rect x="6" y="6" width="88" height="88" rx="4" fill="url(#' + u + 'f)"/>'
        : '<circle cx="50" cy="50" r="49" fill="url(#' + u + 'h)"/><circle cx="50" cy="50" r="44" fill="url(#' + u + 'f)"/>';
      if (o.red) { s += '<path d="' + sector(R - 3, R + 1, A(o.red) - 4, A(9) + 4) + '" fill="#d22" transform="translate(' + (cx - 50) + ' ' + (cy - 50) + ')"/>'; }
      if (o.under) s += o.under(cx, cy, R);
      for (var i = 0; i <= 32; i++) {
        var a = a0 + i * (a1 - a0) / 32, big = i % 4 === 0, p1 = pol(R, a, cx, cy), p2 = pol(R - (big ? 6 : 3), a, cx, cy);
        if (Math.abs(a1 - a0) >= 360 && i === 32) break;
        s += '<line x1="' + f(p1[0]) + '" y1="' + f(p1[1]) + '" x2="' + f(p2[0]) + '" y2="' + f(p2[1]) + '" stroke="' + o.ink + '" stroke-width="' + (big ? 1 : .5) + '"/>';
      }
      s += DIGITS(function (d) { var p = pol(R - 12, A(d), cx, cy); return T(p[0], p[1], d, o.size || 7, (o.red && d >= o.red) ? '#d22' : o.ink, o.font, ' font-weight="bold"'); });
      if (o.label) s += T(50, o.ly || cy + 16, o.label, o.lsize || 6, o.ink, o.font, ' letter-spacing=".5"');
      var nd = o.needle || 'line';
      s += '<g class="mv" style="transform-origin:' + cx + 'px ' + cy + 'px">';
      if (nd === 'diamond') s += '<path d="M50 ' + (cy - R + 4) + ' L54 ' + cy + ' L50 ' + (cy + R - 4) + ' L46 ' + cy + ' Z" fill="#fff" stroke="#222" stroke-width=".4"/><path d="M50 ' + (cy - R + 4) + ' L54 ' + cy + ' L46 ' + cy + ' Z" fill="#d11"/>';
      else if (nd === 'spade') s += '<path d="M49.2 ' + (cy + 8) + ' L49.2 ' + (cy - R + 12) + ' L46 ' + (cy - R + 12) + ' L50 ' + (cy - R + 3) + ' L54 ' + (cy - R + 12) + ' L50.8 ' + (cy - R + 12) + ' L50.8 ' + (cy + 8) + 'Z" fill="' + o.needleC + '"/>';
      else s += '<line x1="50" y1="' + (cy + (o.tail || 6)) + '" x2="50" y2="' + (cy - R + 3) + '" stroke="' + (o.needleC || '#d11') + '" stroke-width="' + (o.nw || 1.2) + '" stroke-linecap="round"/>';
      s += '</g><circle cx="' + cx + '" cy="' + cy + '" r="' + (o.hub || 3) + '" fill="' + (o.hubC || '#222') + '"/>';
      if (o.over) s += o.over(cx, cy, R);
      if (o.glass !== false) s += '<ellipse cx="38" cy="26" rx="22" ry="10" fill="#fff" opacity=".12" transform="rotate(-25 38 26)"/>';
      put(box, '0 0 100 100', defs, s);
      var g = box.querySelector('.mv'), full = Math.abs(a1 - a0) >= 300, t = full ? turner() : null;
      return function (d) { css(g, 'rotate(' + (full ? t(d) : A(d)) + 'deg)'); };
    };
  }

  /* lights: nine things, one (or several) lit */
  function lights(vb, defs, body, on, off, upto) {
    return function (box) {
      put(box, vb, typeof defs === 'function' ? defs() : defs, typeof body === 'function' ? body() : body);
      var L = box.querySelectorAll('.lit');
      return function (d) {
        L.forEach(function (e) {
          var k = +e.dataset.d, lit = upto ? k <= d : (e.dataset.set ? e.dataset.set.indexOf(d) >= 0 : k === d);
          var c = lit ? (e.dataset.on || on) : (e.dataset.off || off);
          e.setAttribute(e.dataset.attr || 'fill', c);
          if (e.dataset.glow) e.style.filter = lit ? 'drop-shadow(0 0 2px ' + c + ')' : '';
        });
      };
    };
  }

  /* sliders: something moves along a line */
  function slide(shape, vb, defs, body, pos, axis) {
    return function (box) {
      put(box, vb, defs(), body());
      var g = box.querySelectorAll('.mv');
      return function (d) { g.forEach(function (e) { var v = pos(d, e); css(e, axis === 'y' ? 'translateY(' + v + 'px)' : 'translateX(' + v + 'px)'); }); };
    };
  }

  /* ---- knobs (10) ---- */
  SKINS.amber = knob({ face: '#2c2c2c', R: 27, ring: [[0, '#ffd23a'], [1, '#c98a00']], body: [[0, '#3a3a3a'], [1, '#111']], cap: [[0, '#5fe0e8'], [1, '#0a7f8c']], capR: 9, ptr: '#ffd23a', num: '#ffd23a', ptrIn: .45 });
  SKINS.ribbed = knob({ face: '#1b1b1b', R: 30, ridges: 24, body: [[0, '#666'], [1, '#0b0b0b']], cap: [[0, '#eee'], [1, '#777']], capR: 13, ptr: '#fff', num: '#ddd', ptrW: 2 });
  SKINS.cherry = knob({ face: '#efe7dc', R: 26, body: [[0, '#ff5a4a'], [1, '#7a0a05']], cap: [[0, '#f99'], [1, '#900']], capR: 8, ptr: '#fff', num: '#7a0a05', font: 'Georgia,serif', ticks: 36 });
  SKINS.moss = knob({ face: '#c9d3c0', R: 30, body: [[0, '#5fae8a'], [1, '#174a35']], ptr: '#f4f4f4', num: '#174a35', ptrIn: 0, ptrW: 2.8, size: 9 });
  SKINS.bakelite = knob({ face: '#d9cdb4', R: 28, ridges: 10, body: [[0, '#4a3a2c'], [1, '#120c08']], ptr: '#e8dcc0', num: '#2a1d10', font: 'Times New Roman,serif', ticks: 45, size: 9 });
  SKINS.copper = knob({ face: '#24160c', R: 30, body: [[0, '#ffcf7a'], [.6, '#c0641a'], [1, '#5a2405']], cap: [[0, '#ffe6b0'], [1, '#a65315']], capR: 20, ptr: '#3a1500', num: '#ffb55a', ptrIn: .2 });
  SKINS.porcelain = knob({ face: '#7a7a7a', R: 29, ridges: 18, body: [[0, '#ffffff'], [1, '#a9a9a9']], ptr: '#222', num: '#fff', ptrW: 1.8, edge: '#666' });
  SKINS.chromeled = knob({ face: '#111', R: 24, nr: 33, ridges: 30, body: [[0, '#fafafa'], [1, '#6c6c6c']], cap: [[0, '#fff'], [1, '#bbb']], capR: 15, ptr: '#333', num: '#9cf', leds: true, ledOn: '#39f', size: 7 });
  SKINS.lever = knob({ face: '#d8d0e8', R: 24, body: [[0, '#3c3c3c'], [1, '#0b0b0b']], ptr: '#8a5bc4', num: '#3c2266', lever: true, ticks: 27 });
  SKINS.speaker = knob({ face: '#202020', R: 32, ridges: 40, body: [[0, '#dcdcdc'], [1, '#3a3a3a']], ptr: '#ff3b2f', num: '#bbb', mesh: true, ptrIn: .72, size: 6.5, nr: 42 });

  /* ---- gauges (9) ---- */
  SKINS.creamvu = gauge({ a0: -50, a1: 50, cy: 70, R: 46, rim: [[0, '#3a3a3a'], [1, '#050505']], faceG: [[0, '#fff8e2'], [1, '#e3d6b0']], ink: '#222', needleC: '#111', red: 8, label: 'VU', ly: 58, lsize: 8, hub: 0,
    under: function () { return '<path d="M7.5 74 Q50 60 92.5 74 A44 44 0 0 1 7.5 74 Z" fill="#1a1a1a"/>'; } });
  SKINS.speedo = gauge({ a0: -130, a1: 130, rim: [[0, '#cfd4d8'], [1, '#41474d']], faceG: [[0, '#2b2f33'], [1, '#090a0b']], ink: '#f1f1f1', needleC: '#ff6a00', nw: 1.8, red: 8, label: 'x1000 r/min', ly: 70, lsize: 5 });
  SKINS.pressure = gauge({ a0: -135, a1: 135, rim: [[0, '#e9e9e9'], [1, '#8b8b8b']], faceG: [[0, '#fff'], [1, '#e8e8e8']], ink: '#111', needleC: '#111', needle: 'spade', red: 7, label: 'kPa', ly: 70, font: 'Helvetica,Arial,sans-serif' });
  SKINS.barometer = gauge({ a0: -140, a1: 140, rim: [[0, '#f6d98a'], [.5, '#b8862b'], [1, '#6e4a10']], faceG: [[0, '#fbf3df'], [1, '#e6d5ad']], ink: '#3b2a10', needleC: '#2a1b06', needle: 'spade', font: 'Georgia,serif', label: 'CHANGE', ly: 68, lsize: 5,
    over: function () { return T(30, 78, 'RAIN', 4, '#3b2a10', 'Georgia,serif') + T(70, 78, 'FAIR', 4, '#3b2a10', 'Georgia,serif'); } });
  SKINS.ammeter = gauge({ square: true, a0: -45, a1: 45, cy: 82, R: 62, rim: [[0, '#2f2f2f'], [1, '#000']], faceG: [[0, '#fdfdf6'], [1, '#e9e8da']], ink: '#111', needleC: '#111', nw: .8, hub: 4, hubC: '#333', label: 'mA', ly: 66, lsize: 7, size: 6,
    under: function () { return '<path d="' + sector(54, 57, -40, 40) + '" fill="#b9c8d1" transform="translate(0 32)"/>'; } });
  SKINS.compass = gauge({ a0: 0, a1: 320, R: 38, rim: [[0, '#d6b26a'], [1, '#6a4b14']], faceG: [[0, '#fbfaf3'], [1, '#d9d4c0']], ink: '#1d2a3a', needle: 'diamond', hub: 2.5, hubC: '#b8862b', font: 'Georgia,serif', size: 8 });
  SKINS.clock = gauge({ a0: 0, a1: 320, R: 40, rim: [[0, '#222'], [1, '#000']], faceG: [[0, '#fff'], [1, '#f1f1f1']], ink: '#000', needleC: '#000', nw: 2.6, tail: 4, hub: 2.5, font: 'Helvetica,Arial,sans-serif', size: 10, label: 'NINE-HOUR', ly: 66, lsize: 4 });
  SKINS.stopwatch = gauge({ a0: 0, a1: 320, R: 38, rim: [[0, '#f2f2f2'], [.5, '#9a9a9a'], [1, '#e0e0e0']], faceG: [[0, '#fff'], [1, '#ececec']], ink: '#111', needleC: '#d40000', nw: 1, tail: 10, hub: 2, hubC: '#d40000', size: 7,
    over: function () { return '<rect x="45" y="-2" width="10" height="6" rx="1.5" fill="#bdbdbd" stroke="#666" stroke-width=".4"/>'; } });
  SKINS.hygrometer = gauge({ a0: -120, a1: 120, rim: [[0, '#5c3b22'], [1, '#2a170a']], faceG: [[0, '#f2ead6'], [1, '#d7c7a1']], ink: '#2e5560', needleC: '#2e5560', needle: 'spade', font: 'Georgia,serif', label: '% humidity', ly: 70, lsize: 5,
    under: function () { return '<path d="' + sector(30, 37, -120, -40) + '" fill="#e7b04a" opacity=".55"/><path d="' + sector(30, 37, -40, 40) + '" fill="#7cbf8a" opacity=".55"/><path d="' + sector(30, 37, 40, 120) + '" fill="#6ea4d6" opacity=".55"/>'; } });

  /* ---- lights (9) ---- */
  SKINS.nonagon = lights('0 0 100 100', '', function () {
    var s = '<circle cx="50" cy="50" r="49" fill="#000"/>';
    s += DIGITS(function (d) {
      var a = pol(44, ANG(d) - 20), b = pol(44, ANG(d) + 20), m = pol(31, ANG(d));
      return '<path class="lit" data-d="' + d + '" d="M50 50 L' + f(a[0]) + ' ' + f(a[1]) + ' L' + f(b[0]) + ' ' + f(b[1]) + ' Z" fill="#141414" stroke="#000" stroke-width="1.2"/>' +
        T(m[0], m[1], d, 9, '#888', 'Courier New,monospace', ' font-weight="bold"');
    });
    return s;
  }, '#ff2bd6', '#141414');
  SKINS.keypad = lights('0 0 100 100', lg('kp', [[0, '#e9e9e2'], [1, '#bdbdb2']]), function () {
    var s = '<rect x="2" y="2" width="96" height="96" rx="10" fill="#2b2b2b"/>';
    return s + DIGITS(function (d) {
      var x = 10 + ((d - 1) % 3) * 28, y = 10 + Math.floor((d - 1) / 3) * 28;
      return '<rect class="lit" data-d="' + d + '" x="' + x + '" y="' + y + '" width="24" height="24" rx="4" fill="url(#kp)" data-off="url(#kp)"/>' + T(x + 12, y + 12, d, 12, '#222', 'Helvetica,Arial,sans-serif', ' font-weight="bold"');
    });
  }, '#7cff6b', 'url(#kp)');
  SHAPE.ledbar = 'tall';
  SKINS.ledbar = lights('0 0 50 120', '', function () {
    var s = '<rect x="1" y="1" width="48" height="118" rx="5" fill="#111"/>';
    return s + DIGITS(function (d) {
      var y = 108 - d * 11.3, c = d >= 8 ? '#ff2a2a' : d >= 6 ? '#ffd21a' : '#2aff5a';
      return '<rect class="lit" data-d="' + d + '" data-on="' + c + '" data-glow="1" x="12" y="' + f(y) + '" width="20" height="8.5" rx="1.5" fill="#262626"/>' + T(40, y + 4.2, d, 6, '#aaa');
    });
  }, '', '#262626', true);
  SKINS.ledring = lights('0 0 100 100', rg('lr', [[0, '#3a3a3a'], [1, '#121212']]), function () {
    var s = '<circle cx="50" cy="50" r="49" fill="url(#lr)"/>' + T(50, 50, 'SEQ', 9, '#555', 'Courier New,monospace', ' font-weight="bold"');
    return s + DIGITS(function (d) { var p = pol(34, ANG(d)), q = pol(44, ANG(d)); return '<circle class="lit" data-d="' + d + '" data-glow="1" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="5" fill="#3a0000"/>' + T(q[0], q[1], d, 5.5, '#999'); });
  }, '#ff2020', '#3a0000');
  var BR = { 1: [1], 2: [1, 2], 3: [1, 4], 4: [1, 4, 5], 5: [1, 5], 6: [1, 2, 4], 7: [1, 2, 4, 5], 8: [1, 2, 5], 9: [2, 4] };
  SKINS.braille = function (box) {
    var dots = ''; [[1, 38, 30], [2, 38, 50], [3, 38, 70], [4, 62, 30], [5, 62, 50], [6, 62, 70]].forEach(function (p) {
      var set = []; for (var d = 1; d <= 9; d++) if (BR[d].indexOf(p[0]) >= 0) set.push(d);
      dots += '<circle class="lit" data-set="' + set.join('') + '" cx="' + p[1] + '" cy="' + p[2] + '" r="6" fill="#ddd6c2"/>';
    });
    put(box, '0 0 100 100', '', '<rect x="8" y="4" width="84" height="92" rx="4" fill="#efe8d4" stroke="#bfb69c"/>' + dots + '<text class="bn" x="50" y="88" text-anchor="middle" font-size="7" font-family="Georgia,serif" fill="#8a8068">1</text>');
    var L = box.querySelectorAll('.lit'), n = box.querySelector('.bn');
    return function (d) { n.textContent = d; L.forEach(function (e) { var on = e.dataset.set.indexOf(d) >= 0; e.setAttribute('fill', on ? '#5a4a2a' : '#e6dec8'); e.style.filter = on ? 'drop-shadow(.8px 1px .5px rgba(0,0,0,.5))' : ''; }); };
  };
  SKINS.tally = lights('0 0 100 100', '', function () {
    var s = '<rect x="1" y="1" width="98" height="98" rx="3" fill="#1f3a2c" stroke="#7a5a32" stroke-width="3"/>';
    var X = { 1: 14, 2: 22, 3: 30, 4: 38, 6: 58, 7: 66, 8: 74, 9: 82 };
    return s + DIGITS(function (d) {
      var dd = d === 5 ? 'M9 66 L44 34' : 'M' + X[d] + ' 30 L' + (X[d] + 1) + ' 70';
      return '<path class="lit" data-d="' + d + '" data-attr="stroke" d="' + dd + '" stroke="#1f3a2c" stroke-width="3" stroke-linecap="round" fill="none"/>';
    });
  }, '#f2f2ea', 'rgba(255,255,255,.06)', true);
  SHAPE.binary = 'wide';
  SKINS.binary = lights('0 0 120 80', '', function () {
    var s = '<rect x="1" y="1" width="118" height="78" rx="4" fill="#0d1a0d" stroke="#3b3b3b" stroke-width="2"/>';
    [8, 4, 2, 1].forEach(function (b, i) {
      var set = ''; for (var d = 1; d <= 9; d++) if (d & b) set += d;
      s += '<circle class="lit" data-d="0" data-set="' + set + '" data-glow="1" cx="' + (21 + i * 26) + '" cy="34" r="9" fill="#132a13"/>' + T(21 + i * 26, 56, b, 8, '#5f8f5f', 'Courier New,monospace');
    });
    return s + T(60, 70, 'BCD', 5, '#3f6f3f', 'Courier New,monospace');
  }, '#3dff5a', '#132a13');
  SHAPE.punch = 'long';
  SKINS.punch = lights('0 0 160 44', '', function () {
    var s = '<path d="M6 2 L158 2 L158 42 L2 42 L2 6 Z" fill="#f1e2b8" stroke="#c9b27a"/>';
    return s + DIGITS(function (d) { var x = 4 + d * 15.5; return '<rect class="lit" data-d="' + d + '" x="' + (x - 3) + '" y="14" width="6" height="12" fill="#f1e2b8"/>' + T(x, 33, d, 6, '#b24a3a', 'Courier New,monospace'); }) + T(80, 8, 'OLIVER HULL RANDOM NUMBER SEQUENCE', 3.6, '#b24a3a', 'Courier New,monospace');
  }, '#111', '#f1e2b8');
  SKINS.constellation = lights('0 0 100 100', rg('cn', [[0, '#16204a'], [1, '#02040c']]), function () {
    var s = '<circle cx="50" cy="50" r="49" fill="url(#cn)"/>', P = [[28, 22], [47, 16], [66, 26], [76, 46], [62, 60], [44, 54], [30, 70], [50, 82], [72, 78]];
    s += '<path d="M' + P.map(function (p) { return p.join(' '); }).join(' L') + '" stroke="#3a4a8a" stroke-width=".5" fill="none"/>';
    return s + DIGITS(function (d) { var p = P[d - 1]; return '<circle class="lit" data-d="' + d + '" data-glow="1" cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#5a6aa0"/>' + T(p[0] + 5, p[1] - 4, d, 4.5, '#6a7ab0'); });
  }, '#fff7c2', '#5a6aa0');

  /* ---- rulers and other linear things (9) ---- */
  SHAPE.fader = 'tall';
  SKINS.fader = slide('tall', '0 0 50 120', function () { return lg('fd', [[0, '#1a1a1a'], [.5, '#4a4a4a'], [1, '#1a1a1a']], 1, 0); }, function () {
    return '<rect x="1" y="1" width="48" height="118" rx="3" fill="#f3ecd6" stroke="#bdb49a"/><rect x="22" y="10" width="5" height="100" rx="2" fill="#2a2a2a"/>' +
      DIGITS(function (d) { var y = 106 - (d - 1) * 12; return '<line x1="8" y1="' + y + '" x2="15" y2="' + y + '" stroke="#555" stroke-width=".6"/>' + T(41, y, d, 6, '#333'); }) +
      '<g class="mv"><rect x="10" y="98" width="29" height="16" rx="2" fill="url(#fd)" stroke="#000"/><line x1="10" y1="106" x2="39" y2="106" stroke="#eee" stroke-width="1"/></g>';
  }, function (d) { return -(d - 1) * 12; }, 'y');
  SHAPE.ruler = 'long';
  SKINS.ruler = slide('long', '0 0 160 44', function () { return lg('rl', [[0, '#f7d97a'], [1, '#e0b84a']]); }, function () {
    var s = '<rect x="1" y="1" width="158" height="42" rx="2" fill="url(#rl)" stroke="#8a6a1a"/>';
    for (var i = 0; i <= 100; i++) { var x = 10 + i * 1.4, h = i % 10 === 0 ? 12 : i % 5 === 0 ? 8 : 5; s += '<line x1="' + f(x) + '" y1="1" x2="' + f(x) + '" y2="' + (1 + h) + '" stroke="#222" stroke-width=".35"/>'; }
    for (var c = 0; c <= 10; c++) s += T(10 + c * 14, 20, c, 6, '#222', 'Helvetica,Arial,sans-serif');
    return s + T(140, 36, 'cm', 5, '#222') + '<g class="mv"><line x1="24" y1="0" x2="24" y2="44" stroke="#e01010" stroke-width="1"/><path d="M20 44 L28 44 L24 38 Z" fill="#e01010"/></g>';
  }, function (d) { return (d - 1) * 14; });
  SHAPE.thermo = 'tall';
  SKINS.thermo = slide('tall', '0 0 50 120', function () { return '<clipPath id="tc"><rect x="22" y="8" width="6" height="96"/></clipPath>'; }, function () {
    return '<rect x="1" y="1" width="48" height="118" rx="6" fill="#fff" stroke="#c9c9c9"/><rect x="21" y="6" width="8" height="100" rx="4" fill="#eef4f8" stroke="#9ab"/>' +
      '<g clip-path="url(#tc)"><g class="mv"><rect x="22" y="94" width="6" height="200" fill="#d31d1d"/></g></g><circle cx="25" cy="108" r="7" fill="#d31d1d"/>' +
      DIGITS(function (d) { var y = 94 - (d - 1) * 10; return '<line x1="31" y1="' + y + '" x2="35" y2="' + y + '" stroke="#333" stroke-width=".5"/>' + T(41, y, d, 6, '#333'); }) + T(10, 14, '°', 7, '#555');
  }, function (d) { return -(d - 1) * 10; }, 'y');
  SHAPE.tape = 'long';
  SKINS.tape = slide('long', '0 0 160 44', function () { return lg('tp', [[0, '#ffe23a'], [1, '#e8b800']]) + '<clipPath id="tw"><rect x="44" y="10" width="114" height="24"/></clipPath>'; }, function () {
    var tape = '<rect x="0" y="10" width="420" height="24" fill="url(#tp)"/>';
    for (var i = 0; i <= 140; i++) { var x = 60 + i * 2.6, h = i % 10 === 0 ? 10 : 5; tape += '<line x1="' + f(x) + '" y1="10" x2="' + f(x) + '" y2="' + (10 + h) + '" stroke="#111" stroke-width=".4"/>'; if (i % 10 === 0 && i) tape += T(x, 27, i / 10, 7, i % 50 === 0 ? '#c00' : '#111', 'Arial Black,Arial,sans-serif'); }
    return '<g clip-path="url(#tw)"><g class="mv">' + tape + '</g></g><line x1="100" y1="6" x2="100" y2="38" stroke="#e00" stroke-width="1"/>' +
      '<rect x="1" y="2" width="46" height="40" rx="9" fill="#222"/><circle cx="24" cy="22" r="11" fill="#d9d9d9"/><circle cx="24" cy="22" r="4" fill="#444"/>';
  }, function (d) { return 40 - d * 26; });
  SHAPE.sliderule = 'long';
  SKINS.sliderule = slide('long', '0 0 160 44', function () { return ''; }, function () {
    var s = '<rect x="1" y="4" width="158" height="36" fill="#f6f3ea" stroke="#999"/><rect x="1" y="15" width="158" height="14" fill="#fffdf6" stroke="#bbb" stroke-width=".5"/>';
    for (var v = 1; v <= 10.001; v += .1) { var x = 10 + Math.log10(v) * 140, big = Math.abs(v - Math.round(v)) < .01; s += '<line x1="' + f(x) + '" y1="15" x2="' + f(x) + '" y2="' + (15 + (big ? 6 : 3)) + '" stroke="#222" stroke-width=".3"/>'; }
    s += DIGITS(function (d) { return T(10 + Math.log10(d) * 140, 25, d, 5, '#222', 'Times New Roman,serif'); }) + T(150, 10, 'C', 5, '#666');
    return s + '<g class="mv"><rect x="4" y="1" width="12" height="42" rx="1" fill="#bfe3ff" fill-opacity=".35" stroke="#8aa" stroke-width=".5"/><line x1="10" y1="1" x2="10" y2="43" stroke="#d00" stroke-width=".6"/></g>';
  }, function (d) { return Math.log10(d) * 140; });
  SHAPE.caliper = 'long';
  SKINS.caliper = slide('long', '0 0 160 44', function () { return lg('cl', [[0, '#f4f6f8'], [1, '#9aa3ab']]); }, function () {
    var s = '<rect x="6" y="6" width="152" height="10" fill="url(#cl)" stroke="#666" stroke-width=".4"/><path d="M6 6 L18 6 L18 40 L12 40 L6 22 Z" fill="url(#cl)" stroke="#666" stroke-width=".4"/>';
    for (var i = 0; i <= 90; i++) { var x = 20 + i * 1.4; s += '<line x1="' + f(x) + '" y1="6" x2="' + f(x) + '" y2="' + (6 + (i % 10 === 0 ? 5 : 2.5)) + '" stroke="#111" stroke-width=".3"/>'; }
    s += DIGITS(function (d) { return T(20 + d * 14, 13.5, d, 3.5, '#111'); });
    return s + '<g class="mv"><path d="M18 4 L40 4 L40 20 L26 20 L26 40 L20 40 L18 22 Z" fill="url(#cl)" stroke="#555" stroke-width=".4"/><rect x="26" y="5" width="12" height="4" fill="#fff" stroke="#999" stroke-width=".2"/><line x1="20" y1="8" x2="20" y2="16" stroke="#d00" stroke-width=".5"/></g>';
  }, function (d) { return d * 14; });
  SHAPE.raingauge = 'tall';
  SKINS.raingauge = slide('tall', '0 0 50 120', function () { return '<clipPath id="rgc"><rect x="13" y="14" width="24" height="98"/></clipPath>' + lg('rgw', [[0, '#7cc4ff'], [1, '#1f6fc4']]); }, function () {
    return '<path d="M5 2 L45 2 L37 14 L13 14 Z" fill="#cfe3ef" stroke="#7a9aaa" stroke-width=".6"/><rect x="13" y="14" width="24" height="98" fill="#eef7fc" stroke="#7a9aaa" stroke-width=".6"/>' +
      '<g clip-path="url(#rgc)"><g class="mv"><rect x="13" y="106" width="24" height="200" fill="url(#rgw)" fill-opacity=".85"/></g></g>' +
      DIGITS(function (d) { var y = 106 - d * 10; return '<line x1="13" y1="' + y + '" x2="19" y2="' + y + '" stroke="#245" stroke-width=".5"/>' + T(26, y, d, 5.5, '#245'); }) + T(25, 117, 'mm', 4.5, '#245');
  }, function (d) { return -d * 10; }, 'y');
  SHAPE.radio = 'long';
  SKINS.radio = slide('long', '0 0 160 44', function () { return lg('rd', [[0, '#3a2a10'], [1, '#120a02']]); }, function () {
    var s = '<rect x="1" y="1" width="158" height="42" rx="4" fill="#5a3a1a"/><rect x="5" y="5" width="150" height="34" rx="2" fill="url(#rd)"/>';
    s += DIGITS(function (d) { var x = 6 + d * 15.5; return T(x, 15, d, 7, '#ffbf5a', 'Georgia,serif', ' style="filter:drop-shadow(0 0 1.5px #ff9a1a)"') + '<line x1="' + x + '" y1="22" x2="' + x + '" y2="28" stroke="#ffbf5a" stroke-width=".5"/>'; });
    s += T(80, 34, 'MW  ·  kHz × 100', 4, '#a87a3a', 'Georgia,serif');
    return s + '<g class="mv"><line x1="21.5" y1="5" x2="21.5" y2="39" stroke="#ff3a1a" stroke-width="1.2"/></g>';
  }, function (d) { return (d - 1) * 15.5; });
  SHAPE.level = 'long';
  SKINS.level = slide('long', '0 0 160 44', function () { return lg('lv', [[0, '#d9ff6a'], [1, '#7fbf1a']]) + rg('lb', [[0, '#fff'], [1, '#f5ffd0', .6]]); }, function () {
    var s = '<rect x="1" y="6" width="158" height="32" rx="3" fill="#2a63d8"/><rect x="14" y="14" width="132" height="16" rx="8" fill="url(#lv)" stroke="#355" stroke-width=".6"/>';
    s += DIGITS(function (d) { var x = 14 + d * 13.2; return '<line x1="' + x + '" y1="14" x2="' + x + '" y2="30" stroke="#234" stroke-width=".4"/>' + T(x, 35, d, 4.5, '#fff'); });
    return s + '<g class="mv"><ellipse cx="27.2" cy="22" rx="6" ry="5" fill="url(#lb)" stroke="#9a9" stroke-width=".3"/></g>';
  }, function (d) { return (d - 1) * 13.2; });

  /* ---- number displays (5) ---- */
  var SEG = { 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgecd', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  SKINS.sevenseg = function (box) {
    var R = { a: [34, 13, 32, 7], d: [34, 80, 32, 7], g: [34, 46.5, 32, 7], f: [26, 20, 7, 27], b: [67, 20, 7, 27], e: [26, 53, 7, 27], c: [67, 53, 7, 27] }, s = '';
    for (var k in R) s += '<rect class="lit" data-s="' + k + '" x="' + R[k][0] + '" y="' + R[k][1] + '" width="' + R[k][2] + '" height="' + R[k][3] + '" rx="3" fill="#2a0505"/>';
    put(box, '0 0 100 100', '', '<rect x="2" y="2" width="96" height="96" rx="6" fill="#120202" stroke="#333" stroke-width="2"/><g transform="skewX(-7) translate(6 0)">' + s + '</g><circle cx="82" cy="86" r="3" fill="#2a0505"/>');
    var L = box.querySelectorAll('.lit');
    return function (d) { L.forEach(function (e) { var on = SEG[d].indexOf(e.dataset.s) >= 0; e.setAttribute('fill', on ? '#ff2a1a' : '#2a0505'); e.style.filter = on ? 'drop-shadow(0 0 2px #ff2a1a)' : ''; }); };
  };
  SHAPE.nixie = 'tall';
  SKINS.nixie = lights('0 0 50 120', rg('nx', [[0, '#5a4030', .35], [1, '#1a1008', .9]]), function () {
    var s = '<rect x="5" y="2" width="40" height="104" rx="18" fill="url(#nx)" stroke="#8a7a6a" stroke-width=".8"/>';
    for (var x = 9; x < 42; x += 3) s += '<line x1="' + x + '" y1="20" x2="' + x + '" y2="92" stroke="#3a3028" stroke-width=".3"/>';
    s += DIGITS(function (d) { return '<text class="lit" data-d="' + d + '" data-glow="1" x="25" y="58" text-anchor="middle" dominant-baseline="central" font-size="46" font-family="Georgia,serif" fill="none" stroke="#4a3c30" stroke-width=".7">' + d + '</text>'; });
    return s + '<rect x="9" y="104" width="32" height="14" rx="2" fill="#1a1a1a"/>';
  }, '#ff8a1a', 'none');
  SKINS.nixie = (function (base) { return function (box) { var t = base(box), L = box.querySelectorAll('.lit'); return function (d) { t(d); L.forEach(function (e) { var on = +e.dataset.d === d; e.setAttribute('stroke', on ? '#ffb24a' : '#3a3028'); e.setAttribute('stroke-opacity', on ? 1 : .55); if (on) e.parentNode.insertBefore(e, e.parentNode.querySelector('rect:last-of-type')); }); }; }; })(SKINS.nixie);
  SHAPE.odometer = 'wide';
  SKINS.odometer = slide('wide', '0 0 120 80', function () { return '<clipPath id="od"><rect x="44" y="14" width="32" height="52"/></clipPath>' + lg('ods', [[0, '#000', .8], [.3, '#000', 0], [.7, '#000', 0], [1, '#000', .8]]); }, function () {
    var strip = ''; for (var d = 0; d <= 10; d++) strip += T(60, 40 + (d - 1) * 30, ((d + 8) % 9) + 1, 26, '#fff', 'Helvetica,Arial,sans-serif', ' font-weight="bold"');
    return '<rect x="1" y="1" width="118" height="78" rx="6" fill="#262a2e"/><rect x="40" y="10" width="40" height="60" fill="#444"/><g clip-path="url(#od)"><rect x="44" y="14" width="32" height="52" fill="#111"/><g class="mv">' + strip + '</g></g><rect x="44" y="14" width="32" height="52" fill="url(#ods)"/>' +
      '<rect x="12" y="30" width="22" height="20" fill="#111"/>' + T(23, 40, '0', 16, '#777', 'Helvetica,Arial,sans-serif') + '<rect x="86" y="30" width="22" height="20" fill="#111"/>' + T(97, 40, '0', 16, '#777', 'Helvetica,Arial,sans-serif');
  }, function (d) { return -(d - 1) * 30; }, 'y');
  SKINS.flip = function (box) {
    put(box, '0 0 100 100', lg('fl', [[0, '#2e2e2e'], [1, '#111']]), '<rect x="12" y="8" width="76" height="84" rx="6" fill="#0a0a0a"/><g class="card" style="transform-origin:50px 50px"><rect x="15" y="11" width="70" height="78" rx="4" fill="url(#fl)"/>' +
      '<text class="n" x="50" y="53" text-anchor="middle" dominant-baseline="central" font-size="62" font-family="Helvetica,Arial,sans-serif" font-weight="bold" fill="#f2f2f2">1</text></g><line x1="15" y1="50" x2="85" y2="50" stroke="#000" stroke-width="1.5"/><circle cx="14" cy="50" r="2" fill="#555"/><circle cx="86" cy="50" r="2" fill="#555"/>');
    var c = box.querySelector('.card'), n = box.querySelector('.n');
    return function (d) { c.style.transition = 'transform .15s ease-in'; c.style.transform = 'scaleY(.04)'; setTimeout(function () { n.textContent = d; c.style.transition = 'transform .2s ease-out'; c.style.transform = 'scaleY(1)'; }, 160); };
  };
  SKINS.roman = function (box) {
    var R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
    put(box, '0 0 100 100', lg('st', [[0, '#d8d3c6'], [1, '#9e978a']], 1, 1), '<path d="M10 30 Q10 6 50 6 Q90 6 90 30 L90 94 L10 94 Z" fill="url(#st)" stroke="#6e685c"/>' +
      '<text class="n" x="50" y="58" text-anchor="middle" dominant-baseline="central" font-size="30" font-family="Times New Roman,serif" fill="#4a4438" style="transition:opacity .3s;filter:drop-shadow(.6px .8px 0 #f4f0e6)">I</text>');
    var n = box.querySelector('.n');
    return function (d) { n.style.opacity = 0; setTimeout(function () { n.textContent = R[d]; n.setAttribute('font-size', R[d].length > 3 ? 24 : 30); n.style.opacity = 1; }, 300); };
  };

  /* ---- odd ones (12) ---- */
  SKINS.fly = function (box) {   // a housefly on a sheet of paper, turning to face each number
    var legs = '';
    [[-1, -6, -11, -12], [-1, 0, -12, 1], [-1, 5, -10, 13], [1, -6, 11, -12], [1, 0, 12, 1], [1, 5, 10, 13]].forEach(function (l) { legs += '<path d="M' + (50 + l[0] * 3) + ' ' + (50 + l[1]) + ' Q' + (50 + l[2] * .7) + ' ' + (50 + l[1] - 2) + ' ' + (50 + l[2]) + ' ' + (50 + l[3]) + '" stroke="#111" stroke-width=".7" fill="none"/>'; });
    put(box, '0 0 100 100', rg('fw', [[0, '#e8f4ff', .55], [1, '#9ab', .35]]),
      '<circle cx="50" cy="50" r="49" fill="#fbfbf7" stroke="#ccc"/>' + numerals(41, 9, '#333', 'Comic Sans MS,Chalkboard,cursive', 'normal', true) +
      '<g class="mv" style="transform-origin:50px 50px">' + legs +
      '<ellipse cx="44" cy="55" rx="5" ry="13" fill="url(#fw)" stroke="#7a8a9a" stroke-width=".3" transform="rotate(-18 44 55)"/><ellipse cx="56" cy="55" rx="5" ry="13" fill="url(#fw)" stroke="#7a8a9a" stroke-width=".3" transform="rotate(18 56 55)"/>' +
      '<ellipse cx="50" cy="57" rx="4.5" ry="9" fill="#2a2a2a"/><ellipse cx="50" cy="47" rx="4" ry="4.5" fill="#3a3a3a"/><circle cx="50" cy="40.5" r="3.8" fill="#222"/>' +
      '<circle cx="47.8" cy="39.5" r="2.2" fill="#a0141a"/><circle cx="52.2" cy="39.5" r="2.2" fill="#a0141a"/></g>');
    var g = box.querySelector('.mv'), t = turner();
    return function (d) { css(g, 'rotate(' + t(d) + 'deg)'); };
  };
  SKINS.rotary = function (box) {   // a telephone dial: pulls round to the finger stop, then springs back
    var HA = function (d) { return 115 - 30 * (d + 1); }, holes = '', nums = '';
    for (var d = 1; d <= 9; d++) { var p = pol(33, HA(d)); holes += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="7.5" fill="#000"/>'; nums += T(p[0], p[1], d, 8, '#111', 'Helvetica,Arial,sans-serif', ' font-weight="bold"'); }
    var u = uid();
    put(box, '0 0 100 100', '<mask id="' + u + '"><circle cx="50" cy="50" r="46" fill="#fff"/>' + holes + '<circle cx="50" cy="50" r="17" fill="#000"/></mask>',
      '<circle cx="50" cy="50" r="49" fill="#efefe8"/>' + nums + '<g class="mv" style="transform-origin:50px 50px"><circle cx="50" cy="50" r="46" fill="#151515" mask="url(#' + u + ')"/></g>' +
      '<circle cx="50" cy="50" r="15" fill="#fff" stroke="#aaa"/>' + T(50, 47, 'OLIVER', 4.5, '#333') + T(50, 54, 'HULL', 4.5, '#333') +
      '<path d="M' + pol(44, 128).map(f).join(' ') + ' L' + pol(28, 120).map(f).join(' ') + '" stroke="#bbb" stroke-width="3" stroke-linecap="round"/>');
    var g = box.querySelector('.mv');
    return function (d) { css(g, 'rotate(' + (30 * (d + 1) - 8) + 'deg)'); setTimeout(function () { css(g, 'rotate(0deg)'); }, 650); };
  };
  SKINS.abacus = function (box) {   // three rods of three beads: push the number across
    var C = ['#e8322a', '#f3b200', '#2a8f4a', '#2a63d8', '#c43cc4', '#ff7a1a', '#18a8b0', '#e8322a', '#6a3cc4'], s = '';
    for (var r = 0; r < 3; r++) s += '<line x1="10" y1="' + (26 + r * 24) + '" x2="90" y2="' + (26 + r * 24) + '" stroke="#6a4a2a" stroke-width="1.5"/>';
    for (var d = 1; d <= 9; d++) { var r2 = Math.floor((d - 1) / 3), k = (d - 1) % 3; s += '<g class="mv bead" data-d="' + d + '" data-k="' + k + '"><ellipse cx="' + (18 + k * 11) + '" cy="' + (26 + r2 * 24) + '" rx="5.5" ry="8" fill="' + C[d - 1] + '" stroke="#0003"/></g>'; }
    put(box, '0 0 100 100', '', '<rect x="3" y="8" width="94" height="84" rx="3" fill="none" stroke="#8a5a2a" stroke-width="6"/><rect x="6" y="11" width="88" height="78" fill="#f4ecd8"/>' + s);
    var B = box.querySelectorAll('.bead');
    return function (d) { B.forEach(function (e) { css(e, 'translateX(' + (+e.dataset.d <= d ? 50 : 0) + 'px)'); }); };
  };
  SKINS.scope = function (box) {   // an oscilloscope: as many waves as the number
    put(box, '0 0 100 100', rg('sc', [[0, '#0d3a20'], [1, '#021008']]), '<rect x="1" y="1" width="98" height="98" rx="8" fill="#555"/><rect x="7" y="7" width="86" height="86" rx="10" fill="url(#sc)"/>' +
      (function () { var g = ''; for (var i = 1; i < 8; i++) g += '<line x1="' + (7 + i * 10.75) + '" y1="7" x2="' + (7 + i * 10.75) + '" y2="93" stroke="#1f6a3a" stroke-width=".3"/><line x1="7" y1="' + (7 + i * 10.75) + '" x2="93" y2="' + (7 + i * 10.75) + '" stroke="#1f6a3a" stroke-width=".3"/>'; return g; })() +
      '<path class="w" fill="none" stroke="#6aff9a" stroke-width="1.2" style="filter:drop-shadow(0 0 2px #3f6)"/><text class="n" x="86" y="15" text-anchor="end" font-size="6" font-family="Courier New,monospace" fill="#6aff9a">1 Hz</text>');
    var w = box.querySelector('.w'), n = box.querySelector('.n');
    return function (d) { var p = 'M9 50'; for (var x = 0; x <= 82; x += 1) p += ' L' + (9 + x) + ' ' + f(50 - 26 * Math.sin(x / 82 * d * 2 * Math.PI) * (.85 + Math.random() * .15)); w.setAttribute('d', p); n.textContent = d + ' Hz'; };
  };
  SKINS.sundial = function (box) {
    var A = function (d) { return -96 + (d - 1) * 24; };
    put(box, '0 0 100 100', rg('sd', [[0, '#e9c46a'], [1, '#8a6414']], '40%', '35%', '75%'),
      '<circle cx="50" cy="50" r="49" fill="url(#sd)"/><circle cx="50" cy="50" r="45" fill="none" stroke="#5a3f08" stroke-width=".6"/>' +
      DIGITS(function (d) { var p = pol(38, A(d), 50, 58), q = pol(30, A(d), 50, 58), r = pol(4, A(d), 50, 58); return T(p[0], p[1], d, 7, '#3a2604', 'Georgia,serif', ' font-style="italic"') + '<line x1="' + f(r[0]) + '" y1="' + f(r[1]) + '" x2="' + f(q[0]) + '" y2="' + f(q[1]) + '" stroke="#5a3f08" stroke-width=".4"/>'; }) +
      '<g class="mv" style="transform-origin:50px 58px"><path d="M50 58 L47 26 L53 26 Z" fill="#000" opacity=".38"/></g><path d="M50 58 L50 22 L53 58 Z" fill="#4a3206"/>' + T(50, 82, 'TEMPUS FUGIT', 4, '#3a2604', 'Georgia,serif'));
    var g = box.querySelector('.mv');
    return function (d) { css(g, 'rotate(' + A(d) + 'deg)'); };
  };
  SKINS.plasma = function (box) {   // lightning from the core to the number
    put(box, '0 0 100 100', rg('pl', [[0, '#3a0a5a'], [.8, '#12021f'], [1, '#000']]) + rg('pc', [[0, '#fff'], [.4, '#ff9af0'], [1, '#7a1aa0']]),
      '<circle cx="50" cy="50" r="49" fill="url(#pl)"/>' + numerals(41, 7, '#d9a8ff', 'Arial,sans-serif', 'bold', true) +
      '<g class="bolts" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 2px #f6f)"></g><circle cx="50" cy="50" r="8" fill="url(#pc)"/><ellipse cx="36" cy="22" rx="14" ry="6" fill="#fff" opacity=".12" transform="rotate(-30 36 22)"/>');
    var g = box.querySelector('.bolts');
    function bolt(a, r, w, c) { var p = 'M50 50', n = 9; for (var i = 1; i <= n; i++) { var q = pol(r * i / n, a + (i < n ? (Math.random() - .5) * 22 : 0)); p += ' L' + f(q[0]) + ' ' + f(q[1]); } return '<path d="' + p + '" stroke="' + c + '" stroke-width="' + w + '"/>'; }
    return function (d) { var s = ''; for (var i = 0; i < 4; i++) s += bolt(Math.random() * 360, 18 + Math.random() * 16, .5, '#b45cff'); s += bolt(ANG(d), 35, 1.6, '#ffd6ff') + bolt(ANG(d), 35, .6, '#fff'); g.innerHTML = s; };
  };
  SKINS.orb = function (box) {   // a crystal ball: the number surfaces from the mist
    put(box, '0 0 100 100', rg('ob', [[0, '#c98aff'], [.5, '#5a1a9a'], [1, '#14022a']], '40%', '35%', '70%') + rg('om', [[0, '#fff', .35], [1, '#fff', 0]]),
      '<ellipse cx="50" cy="92" rx="26" ry="5" fill="#000" opacity=".3"/><circle cx="50" cy="48" r="43" fill="url(#ob)"/><circle class="mist" cx="50" cy="52" r="26" fill="url(#om)"/>' +
      '<text class="n" x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="40" font-family="Georgia,serif" fill="#ffe9ff" style="transition:opacity .4s,filter .4s;filter:blur(0)">1</text>' +
      '<ellipse cx="34" cy="26" rx="13" ry="7" fill="#fff" opacity=".35" transform="rotate(-35 34 26)"/>');
    var n = box.querySelector('.n');
    return function (d) { n.style.opacity = 0; n.style.filter = 'blur(4px)'; setTimeout(function () { n.textContent = d; n.style.opacity = .95; n.style.filter = 'blur(0)'; }, 420); };
  };
  SKINS.metronome = function (box) {
    var A = function (d) { return -36 + (d - 1) * 9; };
    put(box, '0 0 100 100', lg('mt', [[0, '#8a4a1a'], [1, '#3a1a06']], 1, 0),
      '<path d="M34 6 L66 6 L88 96 L12 96 Z" fill="url(#mt)"/><path d="M38 14 L62 14 L76 78 L24 78 Z" fill="#f3e6c8"/>' +
      DIGITS(function (d) { var p = pol(52, A(d), 50, 78); return T(p[0], p[1] + 2, d, 5, '#5a2a0a', 'Georgia,serif'); }) +
      '<g class="mv" style="transform-origin:50px 78px"><line x1="50" y1="78" x2="50" y2="18" stroke="#222" stroke-width="1.6"/><path d="M45 40 L55 40 L54 48 L46 48 Z" fill="#c9a24a" stroke="#333" stroke-width=".4"/></g>' +
      '<rect x="12" y="82" width="76" height="14" fill="#2a1206"/><circle cx="50" cy="78" r="2.5" fill="#c9a24a"/>');
    var g = box.querySelector('.mv');
    return function (d) { css(g, 'rotate(' + A(d) + 'deg)'); };
  };
  SKINS.balance = function (box) {   // scales: the beam tips to point at the number
    var A = function (d) { return (d - 5) * 5; };
    put(box, '0 0 100 100', lg('bb', [[0, '#f2d27a'], [1, '#9a7020']]),
      '<rect x="0" y="0" width="100" height="100" rx="6" fill="#efe9dc"/><path d="' + sector(22, 26, -24, 24)+ '" fill="#e5d6ae" transform="translate(0 -8)"/>' +
      DIGITS(function (d) { var p = pol(25, (d - 5) * 12, 50, 40); return T(p[0], p[1], d, 5, '#5a4010', 'Georgia,serif'); }) +
      '<rect x="48" y="40" width="4" height="46" fill="url(#bb)"/><path d="M34 92 L66 92 L60 86 L40 86 Z" fill="url(#bb)"/>' +
      '<g class="mv beam" style="transform-origin:50px 40px"><rect x="14" y="38.5" width="72" height="3" rx="1.5" fill="url(#bb)"/></g><g class="mv ptr" style="transform-origin:50px 40px"><line x1="50" y1="40" x2="50" y2="18" stroke="#3a2a08" stroke-width="1"/></g>' +
      '<g class="mv pan" data-s="-1"><path d="M16 40 L8 62 M16 40 L24 62" stroke="#7a5a1a" stroke-width=".4"/><path d="M6 62 L26 62 Q16 70 6 62 Z" fill="url(#bb)"/></g>' +
      '<g class="mv pan" data-s="1"><path d="M84 40 L76 62 M84 40 L92 62" stroke="#7a5a1a" stroke-width=".4"/><path d="M74 62 L94 62 Q84 70 74 62 Z" fill="url(#bb)"/></g><circle cx="50" cy="40" r="2.2" fill="#3a2a08"/>');
    var beam = box.querySelector('.beam'), ptr = box.querySelector('.ptr'), P = box.querySelectorAll('.pan');
    return function (d) { var a = A(d); css(beam, 'rotate(' + a + 'deg)'); css(ptr, 'rotate(' + (d - 5) * 12 + 'deg)'); P.forEach(function (e) { var s = +e.dataset.s; css(e, 'translate(' + f(s * 34 * (Math.cos(a * Math.PI / 180) - 1)) + 'px,' + f(s * 34 * Math.sin(a * Math.PI / 180)) + 'px)'); }); };
  };
  SKINS.orbit = function (box) {   // the moon goes round to the number
    var stars = ''; for (var i = 0; i < 30; i++) { var a = Math.random() * 360, r = 10 + Math.random() * 38, p = pol(r, a); stars += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(Math.random() * .5 + .2) + '" fill="#fff" opacity=".7"/>'; }
    put(box, '0 0 100 100', rg('ea', [[0, '#7ad0ff'], [.6, '#1a6ad0'], [1, '#062a6a']], '35%', '35%', '70%') + rg('mo', [[0, '#fff'], [1, '#9a9a9a']], '35%', '35%', '70%'),
      '<circle cx="50" cy="50" r="49" fill="#05061a"/>' + stars + '<circle cx="50" cy="50" r="30" fill="none" stroke="#3a3f6a" stroke-width=".4" stroke-dasharray="1 1.5"/>' +
      numerals(42, 6.5, '#9aa3d8', 'Helvetica,Arial,sans-serif', 'normal', true) + '<circle cx="50" cy="50" r="10" fill="url(#ea)"/>' +
      '<g class="mv" style="transform-origin:50px 50px"><circle cx="50" cy="20" r="4" fill="url(#mo)"/></g>');
    var g = box.querySelector('.mv'), t = turner();
    return function (d) { css(g, 'rotate(' + t(d) + 'deg)'); };
  };
  SKINS.aperture = function (box) {   // a camera lens: the ring turns and the iris opens to the number
    var u = uid();
    put(box, '0 0 100 100', rg(u + 'g', [[0, '#5fd0ff'], [.5, '#0a3a6a'], [1, '#020814']], '40%', '35%', '70%'),
      '<circle cx="50" cy="50" r="49" fill="#1a1a1a"/>' + '<g class="mv ring" style="transform-origin:50px 50px">' + gear(50, 50, 48, 60, .97, '#2a2a2a', '#000') + numerals(42, 6, '#f4f4f4', 'Helvetica,Arial,sans-serif', 'bold', true) + '</g>' +
      '<path d="M48 0 L52 0 L50 4 Z" fill="#ffcc00"/><circle cx="50" cy="50" r="34" fill="#0b0b0b" stroke="#444" stroke-width=".8"/><circle cx="50" cy="50" r="31" fill="url(#' + u + 'g)"/>' +
      '<circle class="iris lit" cx="50" cy="50" r="10" fill="none" stroke="#050505" stroke-width="30" style="transition:r .8s,stroke-width .8s"/>' +
      '<ellipse cx="40" cy="38" rx="9" ry="5" fill="#fff" opacity=".25" transform="rotate(-30 40 38)"/><circle cx="60" cy="62" r="2" fill="#fff" opacity=".3"/>');
    var ring = box.querySelector('.ring'), iris = box.querySelector('.iris'), t = turner();
    return function (d) { css(ring, 'rotate(' + (-t(d)) + 'deg)'); var h = 3 + d * 3; iris.style.r = (h + 31) / 2 + 'px'; iris.style.strokeWidth = (31 - h) + 'px'; };
  };
  SHAPE.protractor = 'wide';
  SKINS.protractor = function (box) {
    var cx = 60, cy = 72, A = function (d) { return -80 + (d - 1) * 20; }, s = '';
    for (var i = 0; i <= 180; i += 5) { var a = -90 + i, p1 = pol(52, a, cx, cy), p2 = pol(i % 10 ? 49 : 46, a, cx, cy); s += '<line x1="' + f(p1[0]) + '" y1="' + f(p1[1]) + '" x2="' + f(p2[0]) + '" y2="' + f(p2[1]) + '" stroke="#123" stroke-width=".3"/>'; }
    s += DIGITS(function (d) { var p = pol(40, A(d), cx, cy); return T(p[0], p[1], d, 6, '#123'); });
    put(box, '0 0 120 80', '', '<path d="M6 72 A54 54 0 0 1 114 72 Z" fill="#cfeaff" fill-opacity=".55" stroke="#4a7a9a" stroke-width=".6"/><path d="M30 72 A30 30 0 0 1 90 72" fill="none" stroke="#4a7a9a" stroke-width=".4"/>' + s +
      '<g class="mv" style="transform-origin:60px 72px"><line x1="60" y1="72" x2="60" y2="14" stroke="#c40000" stroke-width=".8"/><circle cx="60" cy="16" r="1.4" fill="#c40000"/></g><circle cx="60" cy="72" r="2" fill="#123"/>');
    var g = box.querySelector('.mv');
    return function (d) { css(g, 'rotate(' + A(d) + 'deg)'); };
  };

  /* ---------- after a minute of stillness a dial appears, then another every minute ---------- */
  // 1 min = 1 dial, 2 min = 2, 3 min = 3 ... each a random skin, size and place. Moving resets the clock;
  // the dials already out stay until you close them.
  var deck = [], idle = null, lastSkin = null, names = Object.keys(SKINS), dials = 0;

  function spawn() {
    if (dials < names.length) {
      // deal from a shuffled deck so every dial turns up once before any repeats
      if (!deck.length) { deck = names.slice(); for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x0 = deck[i]; deck[i] = deck[j]; deck[j] = x0; } }
      var pick = deck.pop();
      var box = document.createElement('div'), face = document.createElement('div'), x = document.createElement('button');
      box.className = 'seq'; box.setAttribute('data-skin', pick); box.setAttribute('aria-label', "Oliver's random number sequence");
      face.className = 'face'; x.className = 'seqx'; x.type = 'button'; x.innerHTML = '&times;'; x.setAttribute('aria-label', 'Close');
      box.appendChild(face); box.appendChild(x);
      document.body.appendChild(box);
      var turn = SKINS[pick](face);
      // the first sits in the corner at the usual size; the rest land anywhere, from tiny to huge
      var scale = dials === 0 ? 1 : Math.exp(Math.log(0.35) + Math.random() * (Math.log(3) - Math.log(0.35)));
      var base = SIZES[SHAPE[pick] || 'sq'], m = innerWidth < 700 ? .8 : 1;
      var w = base[0] * m * scale, h = base[1] * m * scale;
      box.style.width = w + 'px'; box.style.height = h + 'px';
      if (dials === 0) { box.style.right = '18px'; box.style.bottom = '18px'; }
      else {
        box.style.left = Math.round(Math.random() * Math.max(0, innerWidth - w)) + 'px';
        box.style.top = Math.round(Math.random() * Math.max(0, innerHeight - h)) + 'px';
      }
      box.style.zIndex = 10 + dials;
      dials++;
      turn(next());
      var timer = setInterval(function () { turn(next()); }, 900 + Math.random() * 500);   // each keeps its own time
      box._timer = timer;
      x.onclick = function (e) { e.stopPropagation(); clearInterval(timer); box.remove(); dials--; activity(); };
      face.onclick = function () { location.href = 'sequence.html'; };   // a whole new page, just the numbers
    }
    idle = setTimeout(spawn, GAP_MS);
  }
  // keep the mouse moving for a second and the dials all go away
  var shakeStart = 0, lastMove = 0, travel = 0, px = null, py = null;
  function clearAll() {
    document.querySelectorAll('.seq').forEach(function (b) {
      clearInterval(b._timer); b.classList.remove('seq'); b.style.transition = 'opacity .4s'; b.style.opacity = 0;
      setTimeout(function () { b.remove(); }, 450);
    });
    dials = 0;
  }
  function shake(x, y) {
    var now = Date.now();
    if (now - lastMove > 350 || px === null) { shakeStart = now; travel = 0; }   // a pause starts the count again
    else travel += Math.abs(x - px) + Math.abs(y - py);
    px = x; py = y; lastMove = now;
    if (dials > 0 && now - shakeStart >= 1000) { clearAll(); shakeStart = now; travel = 0; }
  }
  function activity(e) {
    if (e && (e.type === 'mousemove' || e.type === 'touchmove')) {
      var t = e.touches ? e.touches[0] : e;
      if (t && t.screenX !== undefined) shake(t.screenX, t.screenY);
    }
    clearTimeout(idle); idle = setTimeout(spawn, IDLE_MS);
  }

  window.DIALS = { skins: SKINS, shape: SHAPE, sizes: SIZES };
  window.tick = activity;   // the pages inside the frame call this when you move, scroll or type
  ['mousemove', 'keydown', 'scroll', 'touchstart', 'touchmove', 'click', 'wheel'].forEach(function (e) { window.addEventListener(e, activity, { passive: true }); });
  activity();
})();
