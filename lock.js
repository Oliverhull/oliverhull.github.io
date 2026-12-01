/* ─────────────────────────────────────────────────────────────
   Oliver's random number sequence, on a combination padlock.
   After a minute with no mouse, keyboard, scroll or touch, a padlock
   appears at the bottom of the screen. Its five wheels roll, one after
   another, to the next digits of the sequence (1–9). Each wheel is checked
   as it lands: a right number (6, 7, 8, 9, 1) goes green and the next wheel
   rolls; a wrong one and it starts again from the top. Get all five and the
   lock opens and takes you to the random number sequence page.
   Keep the mouse moving for a second, or press ×, and it goes away.
   Add ?fast to the address to test (it appears after 1 second);
   add ?fast&open to see it open.
   ───────────────────────────────────────────────────────────── */
(function () {
  var FAST = /[?&]fast/.test(location.search);
  var IDLE_MS = FAST ? 1000 : 60000;
  var CODE = '67891';
  var STEP = 24;                       // width of one digit on a wheel

  /* ---------- the sequence ---------- */
  var PATTERNS = ["5678", "6789", "135", "215", "672"], PATTERN_CHANCE = 70, MUTATION_CHANCE = 35;
  var DIGIT_WEIGHTS = [3, 3, 2, 1, 4, 4, 4, 3, 2];   // weights for the digits 1 to 9
  function weighted() {
    var total = 0, i; for (i = 0; i < 9; i++) total += DIGIT_WEIGHTS[i];
    var r = Math.random() * total; for (i = 0; i < 9; i++) { r -= DIGIT_WEIGHTS[i]; if (r < 0) return i + 1; } return 9;
  }
  var queue = /[?&]open/.test(location.search) ? [6, 7, 8, 9, 1] : [];   // ?open = test the opening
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

  /* ---------- styles ---------- */
  var st = document.createElement('style');
  st.textContent =
    '#lock{position:fixed;right:22px;bottom:14px;width:104px;height:228px;z-index:50;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));transition:opacity .4s}' +
    '#lock svg{display:block;width:100%;height:100%;overflow:visible}' +
    '#lock .strip{transition:transform .7s cubic-bezier(.3,.1,.25,1)}' +
    '#lock.opened .frame,#lock .frame.ok{stroke:#3f3;filter:drop-shadow(0 0 3px #3f3)}' +
    '#lock .x{opacity:0}#lock .x.bad{opacity:1}#lock.fail{animation:lkshake .45s}' +
    '@keyframes lkshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-3px)}40%{transform:translateX(3px)}60%{transform:translateX(-2px)}80%{transform:translateX(2px)}}' +
    '#lockx{position:absolute;top:-4px;right:-6px;width:20px;height:20px;border-radius:50%;border:1px solid #333;background:#eee;font:bold 12px/1 Arial,sans-serif;color:#111;cursor:pointer;padding:0}' +
    '@media (max-width:700px){#lock{width:84px;height:184px;right:12px;bottom:10px}}';
  document.head.appendChild(st);

  /* ---------- drawing: the photo of the padlock, with live number wheels over its windows ---------- */
  var WIN_X = 191, WIN_W = 48, WIN_H = 20, WIN_Y = [222, 262, 301, 339, 378];
  function svg() {
    var s = '<svg viewBox="44 -34 222 486"><defs>' +
      '<linearGradient id="lkShade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>' +
      '<linearGradient id="lkSide" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>';
    for (var i = 0; i < 5; i++) s += '<clipPath id="lkc' + i + '"><rect x="' + WIN_X + '" y="' + WIN_Y[i] + '" width="' + WIN_W + '" height="' + WIN_H + '"/></clipPath>';
    s += '</defs>';
    s += '<g class="shackle"><image href="lock/shackle.png" x="0" y="0" width="309" height="210"/></g>';
    s += '<image href="lock/body.png" x="0" y="0" width="309" height="450"/>';
    for (var w = 0; w < 5; w++) {
      var y = WIN_Y[w], strip = '';
      for (var k = 0; k < 27; k++) {
        var x = k * STEP;
        strip += '<rect x="' + x + '" y="' + y + '" width="' + STEP + '" height="' + WIN_H + '" fill="#9b9b9b"/>' +
          '<rect x="' + (x + 2.5) + '" y="' + y + '" width="' + (STEP - 5) + '" height="' + WIN_H + '" fill="#f6f6f6"/>' +
          '<rect x="' + (x + 2.5) + '" y="' + y + '" width="1.5" height="' + WIN_H + '" fill="#cfcfcf"/>' +
          '<text x="' + (x + STEP / 2) + '" y="' + (y + WIN_H / 2 + .5) + '" text-anchor="middle" dominant-baseline="central" font-family="Helvetica,Arial,sans-serif" font-size="17" fill="#111">' + ((k % 9) + 1) + '</text>';
      }
      s += '<g clip-path="url(#lkc' + w + ')"><g class="strip">' + strip + '</g>' +
        '<rect x="' + WIN_X + '" y="' + y + '" width="' + WIN_W + '" height="' + WIN_H + '" fill="url(#lkSide)"/>' +
        '<rect x="' + WIN_X + '" y="' + y + '" width="' + WIN_W + '" height="' + WIN_H + '" fill="url(#lkShade)"/></g>' +
        '<rect class="frame" x="' + (WIN_X + 1) + '" y="' + (y - 1) + '" width="' + (STEP - 2) + '" height="' + (WIN_H + 2) + '" fill="none" stroke="none" stroke-width="2"/>' +   // just the left number, the one that counts
        '<g class="x" stroke="#e3131b" stroke-width="3" stroke-linecap="round"><line x1="' + (WIN_X + 3) + '" y1="' + (y + 1) + '" x2="' + (WIN_X + STEP - 3) + '" y2="' + (y + WIN_H - 1) + '"/><line x1="' + (WIN_X + STEP - 3) + '" y1="' + (y + 1) + '" x2="' + (WIN_X + 3) + '" y2="' + (y + WIN_H - 1) + '"/></g>';
    }
    return s + '</svg>';
  }

  /* ---------- the lock ---------- */
  var box = null, timer = null, idle = null, wheel = 0, opening = false;
  var pos = [], cur = [];

  function place(w, idx, animate) {
    var g = box.querySelectorAll('.strip')[w];
    g.style.transition = animate ? '' : 'none';
    g.style.transform = 'translateX(' + (WIN_X - idx * STEP) + 'px)';   // the left number is the one that counts
    if (!animate) g.getBoundingClientRect();   // apply at once before transitions come back
  }

  function roll(w, d) {
    var steps = (d - cur[w] + 9) % 9 || 9;      // wheels only roll forwards; same number = a full turn
    pos[w] += steps; cur[w] = d;
    place(w, pos[w], true);
    if (pos[w] > 17) setTimeout(function () { if (box) { pos[w] -= 9; place(w, pos[w], false); } }, 750);
  }

  function reading() { return cur.join(''); }

  // the wheels roll one at a time, top to bottom, and each is checked as it lands:
  // right (6, then 7, 8, 9, 1) and that row goes green and the next wheel rolls;
  // wrong and the lock shakes, that wheel is crossed out in red, and it starts again from the top.
  function attempt() {
    var w = 0, frames = box.querySelectorAll('.frame');
    for (var f = 0; f < frames.length; f++) frames[f].classList.remove('ok');
    (function step() {
      if (!box || opening) return;
      roll(w, next());
      timer = setTimeout(function () {
        if (!box || opening) return;
        if (cur[w] === +CODE[w]) {
          frames[w].classList.add('ok');
          w++;
          if (w === 5) { open(); return; }
          timer = setTimeout(step, 300);
        } else {
          var cross = box.querySelectorAll('.x')[w];
          cross.classList.add('bad'); box.classList.add('fail');          // shake, and cross out only the wheel that was wrong
          timer = setTimeout(function () { if (!box) return; cross.classList.remove('bad'); box.classList.remove('fail'); timer = setTimeout(attempt, 250); }, 750);
        }
      }, 850);
    })();
  }

  function open() {
    opening = true; clearTimeout(timer);
    var sh = box.querySelector('.shackle');
    box.classList.add('opened');                                    // the wheels light up
    sh.style.transition = 'none'; sh.style.transform = 'translateY(-30px)';   // and it is simply open, no animation
    setTimeout(function () { location.href = 'sequence.html'; }, 1800);
  }

  function show() {
    if (box) return;
    box = document.createElement('div'); box.id = 'lock';
    box.setAttribute('aria-label', "Oliver's random number sequence");
    box.innerHTML = svg() + '<button type="button" id="lockx" aria-label="Close">&times;</button>';
    document.body.appendChild(box);
    for (var w = 0; w < 5; w++) { cur[w] = 1 + Math.floor(Math.random() * 9); pos[w] = 9 + cur[w] - 1; place(w, pos[w], false); }
    opening = false;
    box.querySelector('#lockx').onclick = function (e) { e.stopPropagation(); hide(); };
    attempt();
  }

  function hide() {
    if (!box || opening) return;
    var b = box; box = null; clearTimeout(timer);
    b.style.opacity = 0; setTimeout(function () { b.remove(); }, 450);
  }

  /* ---------- keep the mouse moving for a second and it goes away ---------- */
  var moveStart = 0, lastMove = 0;
  function moved() {
    var now = Date.now();
    if (now - lastMove > 350) moveStart = now;   // a pause starts the count again
    lastMove = now;
    if (box && now - moveStart >= 1000) hide();
  }
  function activity(e) {
    if (e && (e.type === 'mousemove' || e.type === 'touchmove')) moved();
    clearTimeout(idle); idle = setTimeout(show, IDLE_MS);
  }

  window.tick = activity;   // the pages inside the frame call this when you move, scroll or type
  ['mousemove', 'keydown', 'scroll', 'touchstart', 'touchmove', 'click', 'wheel'].forEach(function (e) { window.addEventListener(e, activity, { passive: true }); });
  activity();
})();
