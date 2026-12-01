/* ─────────────────────────────────────────────────────────────
   Oliver's random number sequence, on a combination padlock.
   After a minute with no mouse, keyboard, scroll or touch, a padlock
   appears at the bottom of the screen. Its five wheels roll, one after
   another, to the next digits of the sequence (1–9). If the wheels ever
   happen to read 6 7 8 9 1, the lock springs open and takes you to the
   random number sequence page.
   Keep the mouse moving for a second, or press ×, and it goes away.
   Add ?fast to the address to test (it appears after 1 second);
   add ?fast&open to see it open.
   ───────────────────────────────────────────────────────────── */
(function () {
  var FAST = /[?&]fast/.test(location.search);
  var IDLE_MS = FAST ? 1000 : 60000;
  var CODE = '67891';
  var STEP = 13;                       // width of one digit on a wheel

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
    '#lock{position:fixed;right:22px;bottom:14px;width:104px;height:206px;z-index:50;filter:drop-shadow(0 4px 8px rgba(0,0,0,.45));transition:opacity .4s}' +
    '#lock svg{display:block;width:100%;height:100%;overflow:visible}' +
    '#lock .strip{transition:transform .7s cubic-bezier(.3,.1,.25,1)}' +
    '#lock .shackle{transform-origin:22px 64px;transition:transform .45s cubic-bezier(.3,1.6,.5,1)}' + '#lock.opened .frame{stroke:#3f3;filter:drop-shadow(0 0 2px #3f3)}' +
    '#lock .x{opacity:0}#lock.fail .x{opacity:1}#lock.fail{animation:lkshake .45s}' +
    '@keyframes lkshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-3px)}40%{transform:translateX(3px)}60%{transform:translateX(-2px)}80%{transform:translateX(2px)}}' +
    '#lockx{position:absolute;top:-4px;right:-6px;width:20px;height:20px;border-radius:50%;border:1px solid #333;background:#eee;font:bold 12px/1 Arial,sans-serif;color:#111;cursor:pointer;padding:0}' +
    '@media (max-width:700px){#lock{width:84px;height:166px;right:12px;bottom:10px}}';
  document.head.appendChild(st);

  /* ---------- drawing ---------- */
  function svg() {
    var s = '<svg viewBox="0 -26 100 198"><defs>' +
      '<linearGradient id="lkChrome" x1="0" x2="1"><stop offset="0" stop-color="#8a8f94"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".6" stop-color="#b9bec3"/><stop offset="1" stop-color="#5d6267"/></linearGradient>' +
      '<linearGradient id="lkBody" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".5" stop-color="#151515"/><stop offset="1" stop-color="#050505"/></linearGradient>' +
      '<linearGradient id="lkWheel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>' +
      '<linearGradient id="lkSide" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>';
    for (var i = 0; i < 5; i++) s += '<clipPath id="lkc' + i + '"><rect x="52" y="' + (76 + i * 17) + '" width="38" height="13" rx="2"/></clipPath>';
    s += '</defs>';
    // shackle (slides up when it opens)
    s += '<g class="shackle"><path d="M22 110 L22 30 A28 28 0 0 1 78 30 L78 66" fill="none" stroke="url(#lkChrome)" stroke-width="11"/></g>';
    // body
    s += '<path d="M8 58 L92 58 Q96 58 96 62 L96 166 Q96 170 92 170 L8 170 Q4 170 4 166 L4 62 Q4 58 8 58 Z" fill="url(#lkBody)"/>' +
      '<path d="M4 92 L26 80 L26 150 L4 142 Z" fill="#000" opacity=".35"/>' +
      '<rect x="48" y="70" width="46" height="92" rx="4" fill="#0b0b0b" stroke="#2c2c2c" stroke-width="1"/>';
    // wheels
    for (var w = 0; w < 5; w++) {
      var y = 76 + w * 17, strip = '';
      for (var k = 0; k < 27; k++) strip += '<text x="' + (k * STEP) + '" y="' + (y + 6.8) + '" text-anchor="middle" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="10" fill="#111">' + ((k % 9) + 1) + '</text>' +
        '<line x1="' + (k * STEP + STEP / 2) + '" y1="' + y + '" x2="' + (k * STEP + STEP / 2) + '" y2="' + (y + 13) + '" stroke="#777" stroke-width=".4"/>';
      s += '<g clip-path="url(#lkc' + w + ')"><rect x="52" y="' + y + '" width="38" height="13" fill="#e9ebee"/>' +
        '<g class="strip" data-w="' + w + '">' + strip + '</g>' +
        '<rect x="52" y="' + y + '" width="38" height="13" fill="url(#lkSide)"/><rect x="52" y="' + y + '" width="38" height="13" fill="url(#lkWheel)"/></g>' +
        '<rect class="frame" x="64.5" y="' + (y - .5) + '" width="13" height="14" fill="none" stroke="#c9a227" stroke-width=".7"/>' +
        '<g class="x" stroke="#e3131b" stroke-width="1.6" stroke-linecap="round"><line x1="65.5" y1="' + (y + .5) + '" x2="76.5" y2="' + (y + 12.5) + '"/><line x1="76.5" y1="' + (y + .5) + '" x2="65.5" y2="' + (y + 12.5) + '"/></g>';
    }
    return s + '</svg>';
  }

  /* ---------- the lock ---------- */
  var box = null, timer = null, idle = null, wheel = 0, opening = false;
  var pos = [], cur = [];

  function place(w, idx, animate) {
    var g = box.querySelectorAll('.strip')[w];
    g.style.transition = animate ? '' : 'none';
    g.style.transform = 'translateX(' + (71 - idx * STEP) + 'px)';
    if (!animate) g.getBoundingClientRect();   // apply at once before transitions come back
  }

  function roll(w, d) {
    var steps = (d - cur[w] + 9) % 9 || 9;      // wheels only roll forwards; same number = a full turn
    pos[w] += steps; cur[w] = d;
    place(w, pos[w], true);
    if (pos[w] > 17) setTimeout(function () { if (box) { pos[w] -= 9; place(w, pos[w], false); } }, 750);
  }

  function reading() { return cur.join(''); }

  // one try: the five wheels roll in turn, top to bottom, then the lock is tested.
  // Wrong: it gives a little shake, red crosses cover the numbers, and it tries again.
  function attempt() {
    var w = 0;
    (function step() {
      if (!box || opening) return;
      if (w < 5) { roll(w++, next()); timer = setTimeout(step, 1100); return; }
      if (reading() === CODE) { open(); return; }
      box.classList.add('fail');
      timer = setTimeout(function () { if (!box) return; box.classList.remove('fail'); timer = setTimeout(attempt, 400); }, 1300);
    })();
  }

  function open() {
    opening = true; clearTimeout(timer);
    var sh = box.querySelector('.shackle');
    box.classList.add('opened');                                    // the wheels light up
    sh.style.transition = 'none'; sh.style.transform = 'translateY(-14px)';   // and it is simply open, no animation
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
