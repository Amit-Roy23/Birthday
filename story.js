/* The surprises under the cake. All the words, photos, times and riddles are in CONFIG, in index.html.
   This file is only how they behave. Each chapter has: html() draws it, wire(el) makes it work. */
const STORY = (() => {
const $ = id => document.getElementById(id), C = CONFIG;
const KEYS = Object.keys(C.surprises);
let A, st, opened = null, minute = 0, seer, run = 0;       // A: helpers from the cake page. st: her saved progress. run: cancels old timers
const fresh = () => ({wish: 0, tall: 0, far: 0, picks: 0, boxes: [], flash: 0, ask: 0, seen: []});
const at = k => { const n = C.surprises[k], d = new Date(A.open[n.night]); d.setHours(n.hour); return d; };
const isOpen = k => at(k) <= A.now();
const e = s => A.esc(s);
const later = (f, ms) => { const r = run; setTimeout(() => r === run && f(), ms); };
const again = (el, c) => { el.classList.remove(c); el.getBoundingClientRect(); el.classList.add(c); };   // replay an animation
const when = k => at(k).toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}) + (C.surprises[k].hour ? ', ' + at(k).toLocaleTimeString('en-US', {hour: 'numeric'}) : '');
const pic = (f, alt, cls = '') => `<button class="pic ${cls}" data-big="${e(f)}" aria-label="See larger: ${e(alt)}"><img src="${e(f)}" alt="${e(alt)}"></button>`;
const many = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
const HEART = '<svg class="heart" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29Q-6 13 3 4q8-7 13 4 5-11 13-4 9 9-13 25z"/></svg>';

/* Two little cartoon people, used in the height case and on the train */
const YOU = `<svg viewBox="0 0 100 200" aria-hidden="true"><path d="M22 58q-4-46 28-46t28 46l4 52H18z" fill="#2b1712"/><path d="M34 190v-50h12v50zM54 190v-50h12v50z" fill="#3f6fa8"/><path d="M28 192h19v8H26zM53 192h19l2 8H53z" fill="#fff"/><path d="M50 88q28 0 30 60-30 10-60 0 2-60 30-60z" fill="#b9a5ec"/><circle cx="50" cy="56" r="25" fill="#dca57e"/><path d="M25 54q0-28 25-28t25 28q-10-14-25-13-15-1-25 13z" fill="#2b1712"/><g fill="#2b1712"><circle cx="41" cy="59" r="3.4"/><circle cx="59" cy="59" r="3.4"/></g><path d="M42 69q8 7 16 0" fill="none" stroke="#97163a" stroke-width="3.4" stroke-linecap="round"/><path d="M33 26l-5-20 13 9 9-14 9 14 13-9-5 20z" fill="#ffd65c"/></svg>`;
const ME = `<svg viewBox="0 0 100 200" aria-hidden="true"><path d="M32 190v-56h15v56zM53 190v-56h15v56z" fill="#3a3540"/><path d="M26 192h21v8H24zM53 192h21l2 8H53z" fill="#fff"/><path d="M50 76q32 0 33 68-33 10-66 0 1-68 33-68z" fill="#23202b"/><circle cx="50" cy="48" r="26" fill="#a9714a"/><path d="M23 46q-6-32 14-34 6-10 18-5 18-2 21 14 5 10 1 25-7-14-13-17-14 5-26 1-10 4-15 16z" fill="#17100f"/><g fill="none" stroke="#17100f" stroke-width="2.6"><circle cx="40" cy="51" r="8"/><circle cx="60" cy="51" r="8"/><path d="M48 50h4"/></g><g fill="#17100f"><circle cx="40" cy="51" r="2.8"/><circle cx="60" cy="51" r="2.8"/></g><path d="M41 64q9 8 18 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const mini = `<svg class="pal" viewBox="215 285 170 190" aria-hidden="true">${'@'}</svg>`;

/* ---------- 1 January: two wishes ---------- */
const met = {
  html: () => `<div class="sky" aria-hidden="true">${many(46, i => `<i style="left:${(i * 37.7) % 100}%;top:${(i * 53.3) % 100}%;--s:${1 + i % 3}px;animation-delay:-${i % 7 * .6}s"></i>`)}<b id="comet"></b></div>
    <div class="wrap mid"><h2>${e(C.surprises.met.title)}</h2><p>${e(C.met.intro)}</p>
    <div id="cards">${C.met.wishes.map((w, i) => `<div class="card" data-i="${i}">${i < st.wish ? met.card(w) : met.back}</div>`).join('')}</div>
    <button class="main gold" id="wishgo">Make a wish</button><p class="end" id="metend">${e(C.met.end)}</p></div>`,
  back: '<div class="back"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4q6 40 46 46-40 6-46 46-6-40-46-46 40-6 46-46z"/></svg></div>',
  card: ([f, n, t]) => `<div class="front">${pic(f, n)}<div class="five" aria-label="Five stars">${many(5, i => `<svg viewBox="0 0 24 24" style="animation-delay:${.25 + i * .12}s"><path d="M12 1l3.3 7.2 7.7.9-5.7 5.3 1.5 7.7-6.8-3.9-6.8 3.9 1.5-7.7L1 9.1l7.7-.9z"/></svg>`)}</div><strong>${e(n)}</strong><p>${e(t)}</p></div>`,
  wire(el) {
    const all = C.met.wishes.length;
    const upd = () => { $('wishgo').hidden = st.wish >= all; $('wishgo').textContent = st.wish ? 'Make one more wish' : 'Make a wish'; $('metend').hidden = st.wish < all; };
    let busy = false; upd();
    $('wishgo').onclick = () => {
      if (busy) return; busy = true; $('wishgo').disabled = true;
      again(el, 'falling'); A.chime(0, 4, 7, 11, 14);
      later(() => {
        const i = st.wish++, c = el.querySelector(`.card[data-i="${i}"]`); A.save(); el.classList.remove('falling');
        c.innerHTML = met.card(C.met.wishes[i]); c.classList.add('won'); A.chime(12, 16, 19, 24); A.burst(80, c);
        c.scrollIntoView({block: 'nearest'}); busy = false; $('wishgo').disabled = false; upd();
      }, A.calm ? 50 : 1500);
    };
  },
};

/* ---------- 1 January: the height case ---------- */
const tall = {
  html: () => `<div class="wrap two"><div><h2>${e(C.surprises.tall.title)}</h2><p id="court" aria-live="polite">${e(C.tall.intro)}</p>
      <label for="how">Height of ${e(C.yourName)}</label><input type="range" id="how" min="35" max="180" value="${125 + st.tall * 14}"><div class="ends"><span>Very small</span><span>Tall</span></div></div>
    <div><div id="wallchart"><div class="ruler" aria-hidden="true">${many(11, i => `<i class="${i % 5 ? '' : 'l'}"></i>`)}</div><div class="p you">${YOU}<span>You</span></div><div class="p me" id="him">${ME}<span>Me</span></div>${mini.replace('@', A.crumbArt(true))}</div></div></div>
    <div class="wrap mid" id="exhibit" hidden><div class="proof">${pic(C.tall.photo, 'The two of us together, he is clearly taller')}<div class="mark" style="top:16.3%"><span>Me</span></div><div class="mark hers" style="top:26.5%"><span>You</span></div></div><p class="verdict">${e(C.tall.verdict)}</p></div>`,
  wire() {
    const h = $('how'), him = $('him'), set = v => him.style.setProperty('--h', v / 100), last = C.tall.lines.length;
    set(h.value); if (st.tall >= last) $('exhibit').hidden = false;
    h.oninput = () => { him.classList.remove('spring'); set(h.value); };
    h.onchange = () => {
      if (h.value >= 125 + st.tall * 14) return;
      h.disabled = true;
      later(() => {
        st.tall = Math.min(last, st.tall + 1); A.save(); him.classList.add('spring');
        h.value = 125 + st.tall * 14; set(h.value); h.disabled = false; A.chime(-7, 0, 5, 12);
        $('court').textContent = C.tall.lines[st.tall - 1];
        if (st.tall === last && $('exhibit').hidden) later(() => { const x = $('exhibit'); x.hidden = false; x.classList.add('in'); x.scrollIntoView({block: 'center'}); later(() => A.burst(70, x), 1500); }, 1500);
      }, 450);
    };
  },
};

/* ---------- 2 January: drag the train from West Bengal to Jhansi ---------- */
const FORT = '<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M0 150V62h12V50h14v12h12V50h14v12h12V34h10V22h12v12h12V22h12v12h12V22h12v12h10v28h12V50h14v12h12V50h14v12h12v88z" fill="#a4552f"/><path d="M134 34v116h54V62h-12V50h-14v12h-12V50h-6V34z" fill="#863f21"/><path d="M76 150v-42q0-10 7-13 1-8 10-9 6-9 12 0 9 1 10 9 7 3 7 13v42z" fill="#3b1a12"/><g fill="#ffd65c"><path d="M20 84h9v15h-9zM164 84h9v15h-9zM82 52h8v14h-8zM108 52h8v14h-8z"/></g></svg>';
const BRIDGE = '<svg viewBox="0 0 240 150" aria-hidden="true"><g fill="none" stroke="#3d5a6e" stroke-width="5"><path d="M0 112h240M0 112Q36 100 58 22q62 62 124 0 22 78 58 90"/><path d="M58 22v128M182 22v128M58 22l31 90 31-60 31 60 31-90M58 70l31 42M182 70l-31 42M24 112l34-42M216 112l-34-42M120 52v60" stroke-width="3.5"/></g></svg>';
const TRAIN = `<svg viewBox="0 0 170 84" aria-hidden="true"><path d="M4 66V36q0-18 26-22l20-4h112q6 0 6 6v50z" fill="#b21f48"/><path d="M4 50h164v8H4z" fill="#ffd65c"/><path d="M10 40q2-14 22-17h12v20H9z" fill="#cfe8f2"/><g fill="#cfe8f2"><rect x="58" y="16" width="34" height="28" rx="4"/><rect x="100" y="18" width="24" height="20" rx="4"/><rect x="132" y="18" width="24" height="20" rx="4"/></g><svg x="58" y="15" width="34" height="29" viewBox="18 2 64 56" >${ME.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><g class="wheel">${[30, 58, 118, 146].map(x => `<g><circle cx="${x}" cy="70" r="11" fill="#33040f"/><path d="M${x - 8} 70h16M${x} 62v16" stroke="#f59fb0" stroke-width="2.5"/></g>`).join('')}</g></svg>`;
const far = {
  html: () => `<div class="wrap mid"><h2>${e(C.surprises.far.title)}</h2><p>${e(C.far.intro)}</p><div id="km" role="status"></div></div>
    <div id="calls">${C.far.calls.map(([f, t], i) => `<figure class="phone" data-i="${i}"><div class="glass"><div class="ring"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 5q4-2 6 2l3 6q1 3-2 5-2 1 0 4 3 5 7 7 3 2 4 0 2-3 5-2l6 3q4 2 2 6-3 7-11 5Q7 35 4 14q0-6 5-9z" fill="#fff"/></svg><span>Calling</span></div>${pic(f, 'Video call. ' + t)}</div><figcaption>${e(t)}</figcaption></figure>`).join('')}</div>
    <div id="rail"><div class="hills" aria-hidden="true"></div><i class="cloud" aria-hidden="true"></i><i class="cloud c2" aria-hidden="true"></i><div class="town">${FORT}<span>${e(C.far.her)}</span></div><div class="town east">${BRIDGE}<span>${e(C.far.him)}</span></div>
      <div class="track" aria-hidden="true"></div><div class="wait" aria-hidden="true">${YOU}${HEART}</div><div id="train" aria-hidden="true"><i class="smoke"></i><i class="smoke"></i><i class="smoke"></i>${TRAIN}</div>
      <input type="range" id="ride" dir="rtl" min="0" max="100" step="1" value="${st.far}" aria-label="Drag the train to ${e(C.far.her)}"></div>
    <div class="wrap mid" id="arrive" hidden><h3>${e(C.far.arrive)}</h3><div class="arches">${C.far.photos.map(([f, t]) => `<figure>${pic(f, t)}<figcaption>${e(t)}</figcaption></figure>`).join('')}</div></div>`,
  wire(el) {
    const r = $('ride'), n = C.far.calls.length; let old = +r.value, stop, home = false;
    const upd = first => {
      const v = +r.value; st.far = Math.max(st.far, v);
      el.style.setProperty('--v', v / 100);
      $('km').innerHTML = `<span class="num">${Math.round(C.far.km * (100 - v) / 100).toLocaleString('en-IN')}</span> km between us`;
      el.querySelectorAll('.phone').forEach((p, i) => {
        const on = st.far >= (i + 1) * 100 / (n + 1);
        if (on && !p.classList.contains('on')) { p.classList.add('on'); if (!first) A.chime(7 + i * 2, 12 + i * 2); }
      });
      if (st.far === 100 && !home) { home = true; $('arrive').hidden = false; el.classList.add('home'); if (!first) { r.blur(); A.chime(0, 4, 7, 12, 16, 19); A.burst(160, $('rail')); later(() => $('arrive').scrollIntoView({block: 'center'}), 1500); } }
    };
    r.oninput = () => { el.classList.add('moving'); el.classList.toggle('reverse', r.value < old); old = +r.value; clearTimeout(stop); stop = setTimeout(() => el.classList.remove('moving'), 250); upd(); };
    r.onchange = () => { if (r.value >= 97) { r.value = 100; upd(); } A.save(); };
    upd(true);
  },
};

/* ---------- 2 January, 10 PM: three boxes ---------- */
const SKIN = [['#e2264d', '#b21f48', '#ffd65c'], ['#8f63d9', '#7046b8', '#fff'], ['#2fa6a4', '#1f8482', '#ff9d1f']];
const boxArt = i => { const [a, b, c] = SKIN[i]; return `<svg viewBox="0 0 140 170" aria-hidden="true"><path class="beam" d="M44 78L0-40h140L96 78z" fill="#ffe9a8"/><path d="M18 72h104v86H18z" fill="${a}"/><path d="M96 72h26v86H96z" fill="${b}"/><path d="M61 72h18v86H61z" fill="${c}"/><g class="lid2"><path d="M10 50h120v26H10z" fill="${a}"/><path d="M96 50h34v26H96z" fill="${b}"/><path d="M61 50h18v26H61z" fill="${c}"/><path d="M70 50Q22 52 26 26q6-22 44 24 38-46 44-24 4 26-44 24z" fill="${c}"/><circle cx="70" cy="48" r="8" fill="${c}" stroke="${a}" stroke-width="3"/></g><g class="face"><circle cx="50" cy="104" r="5" fill="#1d0a26"/><circle cx="90" cy="104" r="5" fill="#1d0a26"/><path d="M62 114q8 8 16 0" fill="none" stroke="#1d0a26" stroke-width="3.5" stroke-linecap="round"/></g></svg>`; };
/* Forgiving about capitals, spaces, dots and one wrong letter in longer words */
const tidy = s => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const off1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); };
const hits = (said, list, loose) => { const t = tidy(said), ws = t.split(' '); return list.map(w => tidy(w)).some(w => w.includes(' ') ? ` ${t} `.includes(` ${w} `) : ws.some(x => x === w || (loose && w.length > 4 && off1(x, w)))); };
const gifts = {
  html: () => `<div class="drape l" aria-hidden="true"></div><div class="drape r" aria-hidden="true"></div><div class="spot" aria-hidden="true"></div>
    <div class="wrap mid"><h2>${e(C.surprises.gifts.title)}</h2><p id="sign" aria-live="polite"></p>
    <div id="boxes">${C.gifts.boxes.map((b, i) => `<div class="slot" data-i="${i}"><button class="box" data-i="${i}"></button></div>`).join('')}</div>
    <div id="riddle"></div><p class="end" id="giftend" hidden>${e(C.gifts.end)}</p></div>`,
  wire(el) {
    const B = C.gifts.boxes, G = C.gifts, sign = $('sign'), panel = $('riddle'), slots = [...el.querySelectorAll('.slot')];
    let cur = null, miss = [0, 0, 0], busy = false, order = [0, 1, 2];
    const say = t => { sign.textContent = t; again(sign, 'pop'); };
    const place = () => slots.forEach((s, i) => s.style.setProperty('--x', order[i] - i));
    const riddling = () => st.picks >= 3;
    const paint = () => {
      slots.forEach((s, i) => {
        const b = s.firstElementChild, got = st.boxes.includes(i);
        if (b.dataset.got !== String(got)) { b.dataset.got = got; b.innerHTML = got ? `<img src="${e(B[i].photo)}" alt="">` : boxArt(i); }
        b.classList.toggle('got', got); b.classList.toggle('cur', cur === i); b.classList.remove('open');
        b.setAttribute('aria-label', got ? B[i].name : `Box ${i + 1}, ${['red', 'purple', 'teal'][i]}`);
      });
      $('giftend').hidden = st.boxes.length < 3; el.classList.toggle('all', st.boxes.length === 3);
    };
    const show = i => {
      cur = i; const b = B[i];
      panel.className = st.boxes.includes(i) ? 'reveal' : 'ask';
      panel.innerHTML = st.boxes.includes(i)
        ? `${pic(b.photo, b.name)}<div><h3>${e(b.name)}</h3><p>${e(b.words)}</p></div>`
        : `<p class="verse">${b.riddle.map((l, j) => `<span style="animation-delay:${j * .5}s">${e(l)}</span>`).join('')}</p>
           <form id="guess" autocomplete="off"><label for="say${i}">What am I?</label><div class="row"><input id="say${i}" type="text" maxlength="40" enterkeyhint="done"><button class="main gold">Open it</button></div></form>
           <p id="reply" role="status"></p><button class="plain" id="hintgo">Give me a hint</button>`;
      paint();
      if (!st.boxes.includes(i)) { $('guess').onsubmit = ev => { ev.preventDefault(); guess(i, $('say' + i).value); }; $('hintgo').onclick = () => hint(i); }
      panel.scrollIntoView({block: 'nearest'});
    };
    const hint = i => { const h = B[i].hints; $('reply').textContent = 'Hint: ' + h[Math.min(miss[i]++, h.length - 1)]; again($('reply'), 'pop'); };
    const guess = (i, t) => {
      if (busy || !tidy(t)) return;
      if (hits(t, B[i].answers, true)) return unlock(i);
      const near = B[i].near.find(([w]) => hits(t, w)); A.chime(-5, -8); again(slots[i].firstElementChild, 'no');
      if (near) { $('reply').textContent = near[1]; again($('reply'), 'pop'); } else { hint(i); $('reply').textContent = 'Not that. ' + $('reply').textContent; }
      $('say' + i).select();
    };
    const unlock = i => {
      busy = true; const b = slots[i].firstElementChild; document.activeElement?.blur();
      $('reply').textContent = 'Yes!'; $('hintgo').hidden = true; again(b, 'open'); A.chime(0, 4, 7, 12, 16);
      slots[i].scrollIntoView({block: 'center'});
      later(() => { st.boxes.push(i); A.save(); busy = false; show(i); A.burst(130, panel); if (st.boxes.length === 3) later(() => { say(G.all); A.burst(200, el); A.chime(0, 4, 7, 12, 7, 12, 16, 19); }, 1300); }, A.calm ? 50 : 1300);
    };
    const pick = i => {
      const n = st.picks; busy = true; A.chime([3, 7, 0][n], [0, 3, 7][n]);
      if (n === 0) { again(slots[i].firstElementChild, 'shy'); order = order.map((p, j) => j === i ? order[(i + 1) % 3] : j === (i + 1) % 3 ? order[i] : p); later(place, 250); }
      if (n === 1) [350, 800, 1250].forEach((ms, k) => later(() => { order = [order[1], order[2], order[0]]; if (k === 1) order = [order[1], order[0], order[2]]; place(); }, ms - 300));
      if (n === 2) { order = [0, 1, 2]; place(); slots.forEach(s => again(s.firstElementChild, 'no')); }
      say(G.dodge[n]);
      later(() => { st.picks++; A.save(); if (n < 2) busy = false; }, n === 1 ? 1500 : 900);
      if (n === 2) later(() => { slots.forEach(s => again(s.firstElementChild, 'jump')); say(G.all); sign.classList.add('huge'); A.chime(0, 4, 7, 12); A.burst(140, $('boxes')); later(() => { sign.classList.remove('huge'); say(G.rule); busy = false; }, 3400); }, 1900);
    };
    $('boxes').onclick = ev => { const b = ev.target.closest('.box'); if (!b || busy) return; riddling() ? show(+b.dataset.i) : pick(+b.dataset.i); };
    sign.textContent = st.boxes.length === 3 ? G.all : riddling() ? G.rule : G.sign;
    place(); paint();
  },
};

/* ---------- 3 January: three flashes ---------- */
const bad = {
  html: () => `<div class="wrap two"><div><h2>${e(C.surprises.bad.title)}</h2><p id="badsay" aria-live="polite">${e(C.bad.intro)}</p><button class="main" id="snap">Take a photo</button><p class="end" id="badend">${e(C.bad.end)}</p></div>
    <div id="cover"><strong class="mast" aria-hidden="true">${e(C.herName.split(/\s+/)[0] || 'Queen')}</strong>${pic(C.bad.photo, 'You in the leather jacket')}<div class="lines">${C.bad.cover.map(t => `<span>${e(t)}</span>`).join('')}</div><i id="flash"></i></div></div>`,
  wire() {
    const n = C.bad.lines.length, c = $('cover');
    const upd = () => { c.dataset.n = st.flash; c.classList.toggle('done', st.flash >= n); $('snap').textContent = st.flash >= n ? 'One more, for me' : st.flash ? 'Again' : 'Take a photo'; $('badend').hidden = st.flash < n; if (st.flash) $('badsay').textContent = C.bad.lines[Math.min(st.flash, n) - 1]; };
    upd();
    $('snap').onclick = () => { again($('flash'), 'go'); again(c, 'kick'); A.chime(24); const was = st.flash; st.flash = Math.min(n, st.flash + 1); A.save(); upd(); if (was < n && st.flash === n) later(() => A.burst(120, c), 500); };
  },
};

/* ---------- 3 January: what he sees ---------- */
const eyes = {
  html: () => `<div class="wrap two"><div id="gaze" data-look="${st.ask >= 3 ? 'all' : ''}"><img src="${e(C.eyes.photo)}" alt="My favourite photo of you, smiling under a blue sky">${many(4, i => `<i style="animation-delay:${i * .9}s"></i>`)}</div>
    <div><h2>${e(C.surprises.eyes.title)}</h2><p>${e(C.eyes.intro)}</p><div id="chat" aria-live="polite">${C.eyes.ask.slice(0, st.ask).map(eyes.said).join('')}</div><button class="main" id="askgo"></button><p class="end" id="eyesend">${e(C.eyes.end)}</p></div></div>`,
  said: ([q, a, z]) => `<p class="q">${e(q)}</p><p class="a">${e(a)} <em>${e(z)}</em></p>`,
  wire() {
    const Q = C.eyes.ask, b = $('askgo'), upd = () => { b.hidden = st.ask >= Q.length; b.disabled = false; b.textContent = Q[st.ask]?.[0] || ''; $('eyesend').hidden = st.ask < Q.length; };
    upd();
    b.onclick = () => {
      const [q, a, z, look] = Q[st.ask]; b.disabled = true; b.textContent = 'He is typing';
      const p = document.createElement('p'), x = document.createElement('p'), em = document.createElement('em');
      p.className = 'q'; p.textContent = q; x.className = 'a typing'; const t = document.createTextNode(''); x.append(t); $('chat').append(p, x);
      let i = 0; const go = () => { if (i < a.length) { t.data = a.slice(0, ++i); return later(go, A.calm ? 0 : i > a.length - 6 ? 170 : 45); }
        $('gaze').dataset.look = look;
        later(() => { t.data = a + ' '; em.textContent = z; x.append(em); x.classList.remove('typing'); A.chime(12, 7, 4, 0); later(() => { st.ask++; A.save(); upd(); if (st.ask === Q.length) A.burst(90, $('gaze')); }, A.calm ? 0 : 1300); }, A.calm ? 0 : 1100); };
      later(go, 500);
    };
  },
};

const CH = {met, tall, far, gifts, bad, eyes};

/* ---------- opening, the list of surprises, and the pointer to what is new ---------- */
const go = k => $('ch-' + k)?.scrollIntoView();
const newest = () => KEYS.filter(k => isOpen(k) && !st.seen.includes(k));
function nav() {
  $('surprises').innerHTML = `<h2>The surprises</h2><p>They wait under the cake, and each one opens by itself.</p><div id="tiles">${KEYS.map(k => {
    const on = isOpen(k), s = C.surprises[k], soon = at(k) - A.now() < 864e5;
    return `<button data-go="${k}" class="${on ? st.seen.includes(k) ? '' : 'new' : 'shut'}" ${on ? '' : 'disabled'}><strong>${on ? e(s.title) : 'Sealed'}</strong><span>${e(s.tease)}</span><small>${on ? 'Open' : soon ? 'Opens in ' + A.left(at(k)) : 'Opens ' + when(k)}</small></button>`;
  }).join('')}</div>`;
  const n = newest()[0]; $('below').hidden = !n;
  if (n) { $('below').dataset.go = n; $('below').innerHTML = `<span>New below the cake</span><strong>${e(C.surprises[n].title)}</strong>`; }
}
function show(live) {
  for (const k of KEYS) {
    if (!isOpen(k) || $('ch-' + k)) continue;
    const s = document.createElement('section'); s.id = 'ch-' + k; s.className = 'ch'; s.innerHTML = CH[k].html();
    $('story').append(s); CH[k].wire(s); seer.observe(s);
    if (live) { const t = $('toast'); t.dataset.go ||= k; if (t.hidden || k === 'gifts') { t.dataset.go = k; t.textContent = `Just opened: ${C.surprises[k].title}`; } t.hidden = false; setTimeout(() => { t.hidden = true; }, 20000); A.chime(0, 7, 12); }
  }
}
function tick() {
  if (!A) return;
  const sig = KEYS.filter(isOpen).join(), min = Math.floor(A.now() / 6e4);
  if (sig === opened && min === minute) return;
  const live = opened !== null && sig !== opened;     // it opened while she was looking
  opened = sig; minute = min; if (live || !$('story').childElementCount) show(live); nav();
}
function start(api) {
  A = api; st = A.state(); run++; opened = null; $('story').innerHTML = ''; $('toast').hidden = true;
  seer?.disconnect();
  seer = new IntersectionObserver(es => es.forEach(x => {
    x.target.classList.toggle('here', x.isIntersecting);      // animations only run while on screen
    const k = x.target.id.slice(3);
    if (x.isIntersecting && !st.seen.includes(k)) { x.target.classList.add('came'); st.seen.push(k); A.save(); nav(); }
  }), {rootMargin: '-25% 0px'});
}
document.addEventListener('click', ev => {
  const g = ev.target.closest('[data-go]'), p = ev.target.closest('[data-big]'), d = $('big');
  if (g) { $('toast').hidden = true; go(g.dataset.go); }
  else if (p) { d.innerHTML = `<img src="${e(p.dataset.big)}" alt="${e(p.querySelector('img').alt)}"><button class="main">Close</button>`; d.showModal(); }
  else if (d.open && ev.target.closest('#big')) d.close();
});
document.addEventListener('error', ev => { if (ev.target.tagName === 'IMG') ev.target.classList.add('lost'); }, true);   // a missing photo leaves a quiet blank
return {fresh, start, tick};
})();
