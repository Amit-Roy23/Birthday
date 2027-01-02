/* The surprises under the cake. All the words, photos, times and riddles are in CONFIG, in index.html.
   This file is only how they behave. Each chapter has: html() draws it, wire(el) makes it work. */
const STORY = (() => {
const $ = id => document.getElementById(id), C = CONFIG;
const KEYS = Object.keys(C.surprises);
let A, st, opened = null, minute = 0, seer, run = 0;       // A: helpers from the cake page. st: her saved progress. run: cancels old timers
const fresh = () => ({push: 0, lamps: [], wish: 0, tall: 0, far: 0, picks: 0, boxes: [], hints: {}, flash: 0, ask: 0, heart: 0, seen: []});
const at = k => { const n = C.surprises[k], d = new Date(A.open[n.night]); d.setHours(n.hour); return d; };
const isOpen = k => at(k) <= A.now();
const e = s => A.esc(s);
const later = (f, ms) => { const r = run; setTimeout(() => r === run && f(), ms); };
const again = (el, c) => { el.classList.remove(c); el.getBoundingClientRect(); el.classList.add(c); };   // replay an animation
const when = k => at(k).toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}) + (C.surprises[k].hour ? ', ' + at(k).toLocaleTimeString('en-US', {hour: 'numeric'}) : '');
/* ---------- locked photos ----------
   The key is never in these files. It comes in the link (#love-KEY) and is then remembered on her device. */
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const shut = f => { const n = f.replace(/^photos\/|\.webp$/g, ''); return (C.locked || []).includes(n) ? n : ''; };
const ready = {}; let usedKey = '';
const source = f => { const n = shut(f); return n ? `src="${ready[n] || BLANK}" data-lock="${n}"` : `src="${A.esc(f)}"`; };
const soon = (im, on) => { const b = im.parentElement; b?.classList.toggle('soon', on); if (b?.matches('.pic')) b.disabled = on; };
const fillIn = () => document.querySelectorAll('img[data-lock]').forEach(im => { const u = ready[im.dataset.lock]; if (u && im.src !== u) im.src = u; soon(im, !u); });
async function unlock() {
  let k = (location.hash.match(/^#love-([\w-]{22})$/) || [])[1];
  try { if (k) localStorage.setItem('cake-key', k); else k = localStorage.getItem('cake-key'); } catch {}
  if (!k || k === usedKey) return fillIn();
  usedKey = k;
  try {
    const raw = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    await Promise.all((C.locked || []).map(async n => {
      for (let go = 0; go < 3 && !ready[n]; go++) try {
        const res = await fetch(`photos/${n}.lock`); if (!res.ok) throw 0;
        const d = await res.arrayBuffer(); ready[n] = URL.createObjectURL(new Blob([await crypto.subtle.decrypt({name: 'AES-GCM', iv: d.slice(0, 12)}, key, d.slice(12))], {type: 'image/webp'}));
      } catch { await new Promise(r => setTimeout(r, 800)); }
      fillIn();
    }));
  } catch { fillIn(); }
}
const pic = (f, alt, cls = '') => `<button class="pic ${cls}" data-big="1" aria-label="See larger: ${e(alt)}"><img ${source(f)} alt="${e(alt)}"></button>`;
const many = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
const HEART = '<svg class="heart" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29Q-6 13 3 4q8-7 13 4 5-11 13-4 9 9-13 25z"/></svg>';

/* ---------- little sounds, all made here ---------- */
function tone(f, to, len, {type = 'sine', vol = .16, at = 0} = {}) {
  const a = A.audio(); if (!a) return; const [c, out] = a, t = c.currentTime + .01 + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
let hiss;
function noise(len, f, to, {vol = .2, at = 0} = {}) {
  const a = A.audio(); if (!a) return; const [c, out] = a, t = c.currentTime + .01 + at;
  if (!hiss) { hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = hiss; b.type = 'bandpass'; b.Q.value = 1.2;
  b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(b).connect(g).connect(out); n.start(t); n.stop(t + len);
}
const FX = {
  pop: () => tone(420, 940, .09, {vol: .14}),
  boing: () => { tone(150, 520, .18, {type: 'triangle', vol: .25}); tone(520, 260, .16, {type: 'triangle', vol: .18, at: .17}); tone(260, 420, .2, {type: 'triangle', vol: .12, at: .32}); },
  squish: () => tone(500, 170, .16, {type: 'triangle', vol: .16}),
  squeak: () => { tone(900, 1600, .09); tone(1500, 1050, .1, {at: .1}); },
  giggle: () => [0, .09, .18, .3, .39].forEach((t, i) => tone(880 + i % 2 * 260, 1080 + i % 2 * 200, .07, {at: t, vol: .1})),
  steps: () => [0, .06, .12, .18, .24, .3].forEach((t, i) => tone(i % 2 ? 620 : 760, 300, .045, {type: 'square', vol: .045, at: t})),
  whoosh: () => noise(.5, 300, 2600, {vol: .3}),
  fall: () => { tone(2200, 300, 1.3, {vol: .08}); noise(1.4, 3200, 400, {vol: .16}); },
  twinkle: () => [1568, 2093, 2637, 3136, 2349, 3520].forEach((f, i) => tone(f, f, .3, {at: i * .07, vol: .06})),
  chug: () => { noise(.09, 500, 260, {vol: .3}); noise(.07, 900, 500, {vol: .14, at: .1}); },
  whistle: () => [622, 784, 932].forEach(f => { tone(f, f * 1.02, .22, {vol: .07}); tone(f, f * .98, .6, {vol: .07, at: .28}); }),
  ring: () => [0, .16].forEach(t => { tone(1318, 1318, .1, {at: t, vol: .08}); tone(1661, 1661, .1, {at: t + .06, vol: .08}); }),
  shutter: () => { noise(.05, 4200, 2600, {vol: .5}); noise(.07, 2400, 1500, {vol: .4, at: .11}); tone(2600, 5200, .35, {vol: .03, at: .15}); },
  beat: () => { tone(110, 48, .16, {vol: .5}); tone(95, 42, .2, {vol: .4, at: .22}); },
  wink: () => { tone(740, 1480, .12, {at: .02}); tone(1480, 1976, .2, {at: .15, vol: .1}); },
  gavel: () => [0, .22].forEach(t => { noise(.05, 900, 400, {vol: .6, at: t}); tone(190, 90, .1, {vol: .4, at: t}); }),
  boom: () => { noise(.7, 420, 60, {vol: .45}); [.12, .19, .24, .33, .41, .5].forEach(t => noise(.035, 5200, 3000, {vol: .1, at: t})); },
  up: () => tone(380, 1500, .6, {vol: .03}),
  key: () => tone(1100 + Math.random() * 300, 900, .025, {type: 'square', vol: .02}),
  drip: () => tone(500, 1300, .12, {vol: .08}),
  star: i => { const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][i % 13] / 12); tone(f, f, .5, {vol: .14}); tone(f * 2, f * 2, .35, {vol: .05}); },
};

/* ---------- little things that fly out when she taps ---------- */
const SHAPE = {
  heart: ['M12 22Q-4 10 2 3q6-5 10 3 4-8 10-3 6 7-10 19z', ['#e2264d', '#ff7f9c', '#ff9db2']],
  petal: ['M12 1q10 8 6 17-6 7-12 0-4-9 6-17z', ['#8f63d9', '#b794f0', '#6b3fbd']],
  star: ['M12 0q1.5 10.5 12 12-10.5 1.5-12 12-1.5-10.5-12-12 10.5-1.5 12-12z', ['#ffd65c', '#fff', '#ffe9a8']],
  bubble: ['M12 1a11 11 0 1 0 .1 0z', ['#ffffffb0', '#d7ecfa']],
};
function puff(x, y, kind = 'heart', n = 6, far = 70) {
  if (A.calm) return;
  const box = $('puffs'), [d, cs] = SHAPE[kind];
  for (let i = 0; i < n && box.childElementCount < 90; i++) {
    const a = Math.random() * 6.28, v = far * (.4 + Math.random() * .8), b = document.createElement('b');
    b.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(a) * v}px;--y:${Math.sin(a) * v - far * .5}px;--r:${Math.random() * 500 - 250}deg;--s:${.6 + Math.random() * .8}`;
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}" fill="${cs[i % cs.length]}"/></svg>`; box.append(b); setTimeout(() => b.remove(), 1000);
  }
}
const puffAt = (el, kind, n, far) => { const r = el.getBoundingClientRect(); puff(r.left + r.width / 2, r.top + r.height / 2, kind, n, far); };
let guideT;
function guide(t) {
  const g = $('guide'); g.querySelector('p').textContent = t; g.querySelector('i').innerHTML = mini.replace('@', A.crumbArt(true));
  g.classList.add('on'); FX.squeak(); clearTimeout(guideT); guideT = setTimeout(() => g.classList.remove('on'), 5200);
}
const flutter = n => `<div class="flies" aria-hidden="true">${many(n, i => `<i style="--d:${-i * 7.3}s;--t:${16 + i * 5}s;top:${12 + (i * 29) % 66}%"><svg viewBox="0 0 40 30"><g class="wl"><path d="M20 15Q8-6 1 5q-3 9 12 11-9 3-5 9 7 6 12-10z"/></g><g class="wr"><path d="M20 15Q32-6 39 5q3 9-12 11 9 3 5 9-7 6-12-10z"/></g></svg></i>`)}</div>`;

/* Two little cartoon people, used in the height case and on the train */
const YOU = `<svg viewBox="0 0 100 200" aria-hidden="true"><path d="M22 58q-4-46 28-46t28 46l4 52H18z" fill="#2b1712"/><path d="M34 190v-50h12v50zM54 190v-50h12v50z" fill="#3f6fa8"/><path d="M28 192h19v8H26zM53 192h19l2 8H53z" fill="#fff"/><path d="M50 88q28 0 30 60-30 10-60 0 2-60 30-60z" fill="#b9a5ec"/><circle cx="50" cy="56" r="25" fill="#dca57e"/><path d="M25 54q0-28 25-28t25 28q-10-14-25-13-15-1-25 13z" fill="#2b1712"/><g fill="#2b1712"><circle cx="41" cy="59" r="3.4"/><circle cx="59" cy="59" r="3.4"/></g><path d="M42 69q8 7 16 0" fill="none" stroke="#97163a" stroke-width="3.4" stroke-linecap="round"/><path d="M33 26l-5-20 13 9 9-14 9 14 13-9-5 20z" fill="#ffd65c"/></svg>`;
const ME = `<svg viewBox="0 0 100 200" aria-hidden="true"><path d="M32 190v-56h15v56zM53 190v-56h15v56z" fill="#3a3540"/><path d="M26 192h21v8H24zM53 192h21l2 8H53z" fill="#fff"/><path d="M50 76q32 0 33 68-33 10-66 0 1-68 33-68z" fill="#23202b"/><circle cx="50" cy="48" r="26" fill="#a9714a"/><path d="M23 46q-6-32 14-34 6-10 18-5 18-2 21 14 5 10 1 25-7-14-13-17-14 5-26 1-10 4-15 16z" fill="#17100f"/><g fill="none" stroke="#17100f" stroke-width="2.6"><circle cx="40" cy="51" r="8"/><circle cx="60" cy="51" r="8"/><path d="M48 50h4"/></g><g fill="#17100f"><circle cx="40" cy="51" r="2.8"/><circle cx="60" cy="51" r="2.8"/></g><path d="M41 64q9 8 18 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const mini = `<svg class="pal" viewBox="215 285 170 190" aria-hidden="true">${'@'}</svg>`;

/* ---------- 1 January, 12 AM: push the old year out ---------- */
const LAMP = '<svg viewBox="0 0 60 84" aria-hidden="true"><path d="M12 10q18-14 36 0l8 52q-26 14-52 0z" fill="#ff9d3f"/><path d="M22 6q8-4 16 0l3 62q-11 4-22 0z" fill="#ffd27a"/><path d="M4 62q26 14 52 0v5q-26 14-52 0z" fill="#c4562a"/><path d="M30 44q9 12 3 19-3 3-6 0-6-7 3-19z" fill="#fff6cf"/></svg>';
const year = {
  html: () => { const Y = C.year; return `<div class="sky" aria-hidden="true">${many(60, i => `<i style="left:${(i * 47.3) % 100}%;top:${(i * 29.1 + i * i) % 78}%;--s:${1 + i % 3}px;animation-delay:-${i % 8 * .5}s"></i>`)}</div><canvas id="bang" aria-hidden="true"></canvas>
    <div class="wrap mid"><h2 id="yearsay" aria-live="polite"></h2>
      <div id="digits">${[...Y.to].map((d, i) => d === Y.from[i] ? `<span style="--i:${i}">${e(d)}</span>` : `<span class="slot2" style="--i:${i}"><b class="new7">${e(d)}</b><button id="old" aria-label="Push the ${e(Y.from[i])} out"><i>${e(Y.from[i])}<svg viewBox="0 0 60 34" aria-hidden="true"><g fill="#fff"><circle cx="17" cy="20" r="12"/><circle cx="43" cy="20" r="12"/></g><g fill="#33040f"><circle cx="20" cy="22" r="6"/><circle cx="40" cy="22" r="6"/></g><path d="M5 5l20 7M55 5l-20 7" stroke="#33040f" stroke-width="5" stroke-linecap="round"/></svg></i></button></span>`).join('')}</div>
      <div id="after"><p class="big2">${e(Y.words)}</p><p>${e(Y.tap)}</p><button class="main gold" id="write">Write my name in the sky</button>
        <p class="ask2">${e(Y.ask)}</p><div id="lamps">${Y.wishes.map((_, i) => `<button class="lamp" data-i="${i}" style="--i:${i}" aria-label="Lantern ${i + 1}">${LAMP}</button>`).join('')}</div><ul id="asked"></ul><p class="end" id="yearend">${e(Y.end)}</p></div></div>
    <div class="roofs" aria-hidden="true"><div class="home2">${FORT}<div class="who2">${YOU}</div></div><div class="home2 far2">${BRIDGE}<div class="who2">${ME}</div></div></div>`; },
  wire(el) {
    const Y = C.year, cv = $('bang'), g = cv.getContext('2d'), HUE = ['#ffd65c', '#ff7f9c', '#8fd3ff', '#b794f0', '#ff9d3f', '#fff']; let P = [], raf = 0, w = 0, h = 0, was = 0;
    const size = () => { const W = el.clientWidth, H = el.clientHeight; if (W !== w || H !== h) { w = cv.width = W; h = cv.height = H; } };
    const draw = t => {
      const k = Math.min(3, (t - was) / 16.7 || 1); was = t;
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.17)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
      const next = [];
      for (const p of P) {
        p.t += k;
        if (p.rocket) { const f = Math.min(1, p.t / 38), q = 1 - (1 - f) ** 2; p.x = p.x0; p.y = p.y0 + (p.y1 - p.y0) * q; if (f === 1) { next.push(...blast(p.x, p.y, p.kind)); continue; } g.globalAlpha = 1; g.fillStyle = '#ffe9a8'; g.fillRect(p.x - 1.5, p.y - 4, 3, 8); next.push(p); continue; }
        if (p.to) { const f = Math.min(1, p.t / 45), q = 1 - (1 - f) ** 3; p.x = p.x0 + (p.to[0] - p.x0) * q; p.y = p.y0 + (p.to[1] - p.y0) * q + Math.max(0, p.t - 170) ** 2 * .012; }
        else { p.vx *= .965 ** k; p.vy = p.vy * .965 ** k + .045 * k; p.x += p.vx * k; p.y += p.vy * k; }
        if (p.t > p.life) continue;
        g.globalAlpha = Math.min(1, (p.life - p.t) / 28) * (p.t > 40 && Math.random() < .25 ? .4 : 1); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill(); next.push(p);
      }
      P = next; g.globalAlpha = 1; raf = P.length ? requestAnimationFrame(draw) : (g.clearRect(0, 0, w, h), 0);
    };
    const go2 = () => { size(); if (!raf) { was = performance.now(); raf = requestAnimationFrame(draw); } };
    const blast = (x, y, kind) => {
      const c = HUE[Math.random() * HUE.length | 0], c2 = HUE[Math.random() * HUE.length | 0], n = 64, z = Math.min(1.25, .7 + w / 1600); if (el.classList.contains('here')) FX.boom();
      return Array.from({length: n}, (_, i) => {
        const a = i / n * 6.283; let vx, vy;
        if (kind === 'heart') { vx = .36 * 16 * Math.sin(a) ** 3; vy = -.36 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); }
        else if (kind === 'ring') { const v = i % 2 ? 6 : 3.2; vx = Math.cos(a) * v; vy = Math.sin(a) * v; }
        else { const v = 1.5 + Math.random() * 5.5; vx = Math.cos(a) * v; vy = Math.sin(a) * v; }
        return {x, y, vx: vx * z, vy: vy * z, t: 0, life: 75 + Math.random() * 35, r: 1.4 + Math.random() * 1.3, c: kind === 'heart' ? '#ff5c7f' : i % 2 ? c : c2};
      });
    };
    const fire = (x, y, kind) => { if (A.calm || P.length > 900) return; go2(); P.push({rocket: 1, x0: x, y0: h, y1: y, t: 0, kind: kind || ['heart', 'ring', 'ball'][Math.random() * 3 | 0]}); if (el.classList.contains('here')) FX.up(); };
    /* the letters are drawn small and hidden, and each dot of them becomes a spark */
    const spell = word => {
      if (A.calm) return; go2(); const o = document.createElement('canvas'), W = o.width = Math.min(w * .88, 760) | 0, H = o.height = W * .42 | 0, q = o.getContext('2d'); let fs = H * .9;
      q.font = `${fs}px Caprasimo,Georgia,serif`; fs *= Math.min(1, W * .94 / q.measureText(word).width); q.font = `${fs}px Caprasimo,Georgia,serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(word, W / 2, H / 2);
      const d = q.getImageData(0, 0, W, H).data, gap = Math.max(5, W / 85), dots = []; for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) if (d[((y | 0) * W + (x | 0)) * 4 + 3] > 120) dots.push([x, y]);
      const b = el.getBoundingClientRect(), top = Math.max(20, Math.min(h - H - 40, innerHeight * .42 - b.top - H / 2)), cx = w / 2; FX.boom(); FX.twinkle();
      for (const [x, y] of dots) P.push({x: cx, y: top + H / 2, x0: cx, y0: top + H / 2, to: [cx - W / 2 + x, top + y], t: -Math.random() * 8, life: 215 + Math.random() * 30, r: gap * .3, c: HUE[(x / W * 5 | 0) % 6]});
    };
    const show = () => {      // clear the stage, write the name, bring everything back
      if (el.classList.contains('stage')) return; el.classList.add('stage'); go('year');
      later(() => spell(Y.write), 750); later(() => el.classList.remove('stage'), A.calm ? 0 : 5200);
    };
    const out = () => st.push >= Y.stuck.length;
    const upd = () => { const d = out(); el.classList.toggle('fine', d); $('yearsay').textContent = d ? Y.title : Y.stuck[st.push]; $('old').style.setProperty('--p', st.push); $('old').disabled = d; $('yearend').hidden = st.lamps.length < Y.wishes.length;
      el.querySelectorAll('.lamp').forEach((b, i) => { b.disabled = st.lamps.includes(i); }); $('asked').innerHTML = st.lamps.map(i => `<li>${e(Y.wishes[i])}</li>`).join(''); };
    upd();
    $('old').onclick = () => {
      st.push++; A.save(); again($('old'), 'shove'); puffAt($('old'), 'star', 8, 90);
      if (!out()) { FX.squish(); FX.squeak(); return upd(); }
      upd(); el.classList.add('fresh2'); FX.fall();
      later(() => { FX.boing(); FX.gavel(); A.burst(140, $('digits')); A.chime(0, 4, 7, 12, 16, 19, 24); }, 900);
      const r = () => { const b = el.getBoundingClientRect(); return -b.top + innerHeight * (.12 + Math.random() * .45); };
      many(12, i => later(() => fire(w * (.1 + Math.random() * .8), r(), i % 3 ? '' : 'heart'), 1000 + i * 330)); go2(); later(show, 5600);
    };
    $('write').onclick = show;
    el.addEventListener('click', ev => { if (!out() || ev.target.closest('button')) return; const b = el.getBoundingClientRect(); fire(ev.clientX - b.left, ev.clientY - b.top); });
    $('lamps').onclick = ev => { const b = ev.target.closest('.lamp'); if (!b || b.disabled) return; const i = +b.dataset.i; b.classList.add('gone'); st.lamps.push(i); A.save(); FX.whoosh(); FX.star(st.lamps.length * 2); upd(); if (st.lamps.length === Y.wishes.length) later(() => { [.2, .5, .8].forEach(x => fire(w * x, Math.max(60, innerHeight * .25 - el.getBoundingClientRect().top), 'heart')); A.chime(0, 7, 12, 16); }, 1200); };
    const idle = () => { if (out() && !el.classList.contains('stage') && el.classList.contains('here') && P.length < 260 && !document.hidden) fire(el.clientWidth * (.08 + Math.random() * .84), Math.max(40, innerHeight * (.1 + Math.random() * .4) - el.getBoundingClientRect().top)); later(idle, 2600 + Math.random() * 1800); };
    later(idle, 2500);
  },
};

/* ---------- 1 January: an invitation, and a Decline button with legs ---------- */
const met = {
  html: () => `<div class="sky" aria-hidden="true">${many(46, i => `<i style="left:${(i * 37.7) % 100}%;top:${(i * 53.3) % 100}%;--s:${1 + i % 3}px;animation-delay:-${i % 7 * .6}s"></i>`)}<b id="comet"></b></div>
    <div class="isle" aria-hidden="true"></div><div class="isle two" aria-hidden="true"></div>
    <div class="wrap mid"><h2>${e(C.surprises.met.title)}</h2><p>${e(C.met.intro)}</p>
    <div id="arena"><div id="invite" role="group" aria-label="Request to join your world"><div class="who">${ME}</div><div class="what"><strong>${e(C.yourName)}</strong><span>${e(C.met.ask)}</span><small>${e(C.met.small)}</small></div>
      <div class="picks"><button class="main gold" id="yes">Accept</button><button class="main" id="no"><span>${e(C.met.no[0])}</span><svg viewBox="0 0 60 22" aria-hidden="true"><path class="l1" d="M22 0v14h-9"/><path class="l2" d="M38 0v14h-9"/></svg></button></div></div></div>
    <p class="joined">${e(C.met.yes)}</p><div id="cards">${st.wish ? C.met.wishes.map(met.card).join('') : ''}</div><p class="end" id="metend">${e(C.met.end)}</p></div>`,
  card: ([f, n, t]) => `<div class="card"><div class="front">${pic(f, n)}<div class="five" aria-label="Five stars">${many(5, i => `<svg viewBox="0 0 24 24" style="animation-delay:${.35 + i * .12}s"><path d="M12 1l3.3 7.2 7.7.9-5.7 5.3 1.5 7.7-6.8-3.9-6.8 3.9 1.5-7.7L1 9.1l7.7-.9z"/></svg>`)}</div><strong>${e(n)}</strong><p>${e(t)}</p></div></div>`,
  wire(el) {
    const upd = () => { el.classList.toggle('inside', st.wish > 0); $('metend').hidden = !st.wish; };
    upd();
    const no = $('no'), yes = $('yes'); let n = 0, x = 0, y = 0, t0 = 0;
    const flee = (px, py) => {
      if (Date.now() - t0 < 160) return; t0 = Date.now();
      const a = $('arena').getBoundingClientRect(), b = no.getBoundingClientRect(), k = yes.getBoundingClientRect(), hx = b.left - x, hy = b.top - y;   // hx, hy: where it stood at first
      const top = Math.max(a.top, 8), end = Math.max(top + 1, Math.min(a.bottom, innerHeight - 30) - b.height - 20); let best, far = -1;
      for (let i = 0; i < 24; i++) {
        const l = a.left + Math.random() * (a.width - b.width), u = top + Math.random() * (end - top);
        if (l < k.right + 10 && l + b.width > k.left - 10 && u < k.bottom + 24 && u + b.height > k.top - 24) continue;   // never on top of Accept
        const d = Math.hypot(l + b.width / 2 - px, u + b.height / 2 - py); if (d > far) { far = d; best = [l, u]; }
      }
      if (!best) return;
      no.classList.toggle('back', best[0] < b.left); x = best[0] - hx; y = best[1] - hy; no.style.transform = `translate(${x}px,${y}px)`;
      no.firstElementChild.textContent = C.met.no[++n % C.met.no.length]; no.classList.add('run'); FX.steps(); if (n % 3 === 0) later(FX.giggle, 250);
      clearTimeout(no.t); no.t = setTimeout(() => no.classList.remove('run'), 520);
    };
    $('arena').addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse') return; const b = no.getBoundingClientRect(); if (ev.clientX > b.left - 46 && ev.clientX < b.right + 46 && ev.clientY > b.top - 46 && ev.clientY < b.bottom + 46) flee(ev.clientX, ev.clientY); });
    no.addEventListener('pointerdown', ev => { ev.preventDefault(); flee(ev.clientX, ev.clientY); });
    no.onclick = () => { const b = no.getBoundingClientRect(); flee(b.left, b.top); };
    yes.onclick = () => {
      if (st.wish) return; st.wish = C.met.wishes.length; A.save();
      $('invite').classList.add('ok'); FX.wink(); puffAt(yes, 'star', 16, 140);
      later(() => { again(el, 'falling'); FX.fall(); }, 500);
      later(() => {
        el.classList.remove('falling'); $('cards').innerHTML = C.met.wishes.map(met.card).join(''); upd();
        el.querySelectorAll('.card').forEach((c, i) => { c.style.animationDelay = i * .45 + 's'; c.classList.add('won'); });
        FX.twinkle(); A.chime(0, 4, 7, 12, 16, 19); A.burst(110, $('cards')); $('cards').scrollIntoView({block: 'center'});
      }, A.calm ? 50 : 2000);
    };
  },
};

/* ---------- 1 January: the height case ---------- */
const tall = {
  html: () => `<div class="tape" aria-hidden="true"></div><div class="wrap two"><div><h2>${e(C.surprises.tall.title)}</h2><p id="court" aria-live="polite">${e(C.tall.intro)}</p>
      <label for="how">Height of ${e(C.yourName)}</label><input type="range" id="how" min="35" max="180" value="${125 + st.tall * 14}"><div class="ends"><span>Very small</span><span>Tall</span></div></div>
    <div><div id="wallchart"><div class="ruler" aria-hidden="true">${many(11, i => `<i class="${i % 5 ? '' : 'l'}"></i>`)}</div><div class="p you">${YOU}<span>You</span></div><div class="p me" id="him">${ME}<span>Me</span></div>${mini.replace('@', A.crumbArt(true))}</div></div></div>
    <div class="wrap mid" id="exhibit" hidden><div class="proof">${pic(C.tall.photo, 'The two of us together, he is clearly taller')}<div class="mark" style="top:16.3%"><span>Me</span></div><div class="mark hers" style="top:26.5%"><span>You</span></div></div><p class="verdict">${e(C.tall.verdict)}</p></div>`,
  wire() {
    const h = $('how'), him = $('him'), set = v => him.style.setProperty('--h', v / 100), last = C.tall.lines.length;
    set(h.value); if (st.tall >= last) $('exhibit').hidden = false;
    h.oninput = () => { him.classList.remove('spring'); set(h.value); };
    h.onchange = () => {
      if (h.value >= 125 + st.tall * 14) return;
      h.disabled = true; FX.squish();
      later(() => {
        st.tall = Math.min(last, st.tall + 1); A.save(); him.classList.add('spring');
        h.value = 125 + st.tall * 14; set(h.value); h.disabled = false; FX.boing(); puffAt(him, 'star', 10, 110);
        $('court').textContent = C.tall.lines[st.tall - 1];
        if (st.tall === last && $('exhibit').hidden) later(() => { const x = $('exhibit'); x.hidden = false; x.classList.add('in'); FX.gavel(); x.scrollIntoView({block: 'center'}); later(() => A.burst(70, x), 1500); }, 1500);
      }, 450);
    };
  },
};

/* ---------- 2 January: drag the train from West Bengal to Jhansi ---------- */
const FORT = '<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M0 150V62h12V50h14v12h12V50h14v12h12V34h10V22h12v12h12V22h12v12h12V22h12v12h10v28h12V50h14v12h12V50h14v12h12v88z" fill="#a4552f"/><path d="M134 34v116h54V62h-12V50h-14v12h-12V50h-6V34z" fill="#863f21"/><path d="M76 150v-42q0-10 7-13 1-8 10-9 6-9 12 0 9 1 10 9 7 3 7 13v42z" fill="#3b1a12"/><g fill="#ffd65c"><path d="M20 84h9v15h-9zM164 84h9v15h-9zM82 52h8v14h-8zM108 52h8v14h-8z"/></g></svg>';
const BRIDGE = '<svg viewBox="0 0 240 150" aria-hidden="true"><g fill="none" stroke="#3d5a6e" stroke-width="5"><path d="M0 112h240M0 112Q36 100 58 22q62 62 124 0 22 78 58 90"/><path d="M58 22v128M182 22v128M58 22l31 90 31-60 31 60 31-90M58 70l31 42M182 70l-31 42M24 112l34-42M216 112l-34-42M120 52v60" stroke-width="3.5"/></g></svg>';
const TRAIN = `<svg viewBox="0 0 170 84" aria-hidden="true"><path d="M4 66V36q0-18 26-22l20-4h112q6 0 6 6v50z" fill="#b21f48"/><path d="M4 50h164v8H4z" fill="#ffd65c"/><path d="M10 40q2-14 22-17h12v20H9z" fill="#cfe8f2"/><g fill="#cfe8f2"><rect x="58" y="16" width="34" height="28" rx="4"/><rect x="100" y="18" width="24" height="20" rx="4"/><rect x="132" y="18" width="24" height="20" rx="4"/></g><svg x="58" y="15" width="34" height="29" viewBox="18 2 64 56" >${ME.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><g class="wheel">${[30, 58, 118, 146].map(x => `<g><circle cx="${x}" cy="70" r="11" fill="#33040f"/><path d="M${x - 8} 70h16M${x} 62v16" stroke="#f59fb0" stroke-width="2.5"/></g>`).join('')}</g></svg>`;
const far = {
  html: () => `<div class="sun" aria-hidden="true"></div>${flutter(3)}<div class="wrap mid"><h2>${e(C.surprises.far.title)}</h2><p>${e(C.far.intro)}</p><div id="km" role="status"></div></div>
    <div id="calls">${C.far.calls.map(([f, t], i) => `<figure class="phone" data-i="${i}"><div class="glass"><div class="ring"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 5q4-2 6 2l3 6q1 3-2 5-2 1 0 4 3 5 7 7 3 2 4 0 2-3 5-2l6 3q4 2 2 6-3 7-11 5Q7 35 4 14q0-6 5-9z" fill="#fff"/></svg><span>Calling</span></div>${pic(f, 'Video call. ' + t)}</div><figcaption>${e(t)}</figcaption></figure>`).join('')}</div>
    <div id="rail"><div class="hills" aria-hidden="true"></div><i class="cloud" aria-hidden="true"></i><i class="cloud c2" aria-hidden="true"></i><div class="town">${FORT}<span>${e(C.far.her)}</span></div><div class="town east">${BRIDGE}<span>${e(C.far.him)}</span></div>
      <div class="track" aria-hidden="true"></div><div class="wait" aria-hidden="true">${YOU}${HEART}</div><div id="train" aria-hidden="true"><i class="smoke"></i><i class="smoke"></i><i class="smoke"></i>${TRAIN}</div>
      <input type="range" id="ride" dir="rtl" min="0" max="100" step="1" value="${st.far}" aria-label="Drag the train to ${e(C.far.her)}"></div>
    <div class="wrap mid" id="arrive" hidden><h3>${e(C.far.arrive)}</h3><div class="arches">${C.far.photos.map(([f, t]) => `<figure>${pic(f, t)}<figcaption>${e(t)}</figcaption></figure>`).join('')}</div></div>`,
  wire(el) {
    const r = $('ride'), n = C.far.calls.length; let old = +r.value, stop, puffed = 0, home = false;
    const upd = first => {
      const v = +r.value; st.far = Math.max(st.far, v);
      el.style.setProperty('--v', v / 100);
      $('km').innerHTML = `<span class="num">${Math.round(C.far.km * (100 - v) / 100).toLocaleString('en-IN')}</span> km between us`;
      el.querySelectorAll('.phone').forEach((p, i) => {
        const on = st.far >= (i + 1) * 100 / (n + 1);
        if (on && !p.classList.contains('on')) { p.classList.add('on'); if (!first) { FX.ring(); puffAt(p, 'heart', 10, 110); } }
      });
      if (st.far === 100 && !home) { home = true; $('arrive').hidden = false; el.classList.add('home'); if (!first) { r.blur(); FX.whistle(); later(() => A.chime(0, 4, 7, 12, 16, 19), 700); A.burst(160, $('rail')); later(() => $('arrive').scrollIntoView({block: 'center'}), 1500); } }
    };
    r.oninput = () => { if (Date.now() - puffed > 230) { puffed = Date.now(); FX.chug(); } el.classList.add('moving'); el.classList.toggle('reverse', r.value < old); old = +r.value; clearTimeout(stop); stop = setTimeout(() => el.classList.remove('moving'), 250); upd(); };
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
  html: () => `<div class="drape l" aria-hidden="true"></div><div class="drape r" aria-hidden="true"></div><div class="spot" aria-hidden="true"></div><div class="dust" aria-hidden="true">${many(18, i => `<i style="left:${(i * 41) % 97}%;--d:${-i * 1.3}s;--t:${9 + i % 5 * 2}s"></i>`)}</div>
    <div class="wrap mid"><h2>${e(C.surprises.gifts.title)}</h2><p id="sign" aria-live="polite"></p>
    <div id="boxes">${C.gifts.boxes.map((b, i) => `<div class="slot" data-i="${i}"><button class="box" data-i="${i}"></button></div>`).join('')}</div>
    <div id="riddle"></div><div id="opened"></div><p class="end" id="giftend" hidden>${e(C.gifts.end)}</p></div>`,
  wire(el) {
    const B = C.gifts.boxes, G = C.gifts, sign = $('sign'), panel = $('riddle'), slots = [...el.querySelectorAll('.slot')];
    let cur = null, tries = 0, busy = false, order = [0, 1, 2];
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
      for (const i of st.boxes) if (!$('gift' + i)) {          // once a gift is out, its photo stays out
        const d = document.createElement('article'); d.id = 'gift' + i; d.className = 'reveal'; d.innerHTML = `${pic(B[i].photo, B[i].name)}<div><h3>${e(B[i].name)}</h3><p>${e(B[i].words)}</p></div>`; $('opened').append(d);
      }
      $('giftend').hidden = st.boxes.length < 3; el.classList.toggle('all', st.boxes.length === 3);
    };
    const show = i => {
      const b = B[i];
      if (st.boxes.includes(i)) { FX.pop(); $('gift' + i).scrollIntoView({block: 'center'}); return again($('gift' + i), 'wob'); }
      cur = i; FX.squeak(); panel.className = 'ask';
      panel.innerHTML = `<p class="verse">${b.riddle.map((l, j) => `<span style="animation-delay:${j * .5}s">${e(l)}</span>`).join('')}</p>
        <form id="guess" autocomplete="off"><label for="say${i}">What am I?</label><div class="row"><input id="say${i}" type="text" maxlength="40" enterkeyhint="done"><button class="main gold">Open it</button></div></form>
        <p id="reply" role="status"></p><div id="hintbox"></div>`;
      hintbox(i);
      paint(); { $('guess').onsubmit = ev => { ev.preventDefault(); guess(i, $('say' + i).value); }; }
      panel.scrollIntoView({block: 'nearest'});
    };
    /* One hint for each box, ever: one letter of the word, never the first. It is saved, so a refresh gives no second one. */
    const hintbox = (i, neu) => {
      const at = st.hints[i], w = [...B[i].word], h = $('hintbox');
      if (at === undefined) { h.innerHTML = `<button class="plain" id="hintgo">${e(G.hint)}</button>`; $('hintgo').onclick = () => hint(i); return; }
      h.innerHTML = `<div class="tiles${neu ? ' neu' : ''}" role="img" aria-label="One letter of it is ${e(w[at])}"><span class="got"><b>${e(w[at])}</b></span></div>`;      // only the letter: not its place, not how long the word is
    };
    const hint = i => {
      if (busy || st.hints[i] !== undefined) return;
      const w = [...B[i].word], can = w.map((l, j) => j).filter(j => w[j] !== w[0]);      // never the first letter, even where it comes again
      st.hints[i] = can[Math.floor(Math.random() * can.length)]; A.save(); hintbox(i, true); FX.twinkle(); later(() => { const t = panel.querySelector('.tiles .got'); if (t) puffAt(t, 'star', 12, 90); }, 700);
    };
    const guess = (i, t) => {
      if (busy || !tidy(t)) return;
      if (hits(t, B[i].answers, true)) return unlock(i);
      const near = B[i].near.find(([w]) => hits(t, w)); FX.squish(); again(slots[i].firstElementChild, 'no');
      $('reply').textContent = near ? near[1] : G.wrong[tries++ % G.wrong.length]; again($('reply'), 'pop');
      $('say' + i).select();
    };
    const unlock = i => {
      busy = true; const b = slots[i].firstElementChild; document.activeElement?.blur();
      $('reply').textContent = 'Yes!'; $('hintbox').hidden = true; again(b, 'open'); FX.whoosh(); puffAt(b, i === 1 ? 'petal' : i ? 'star' : 'heart', 26, 190); A.chime(0, 4, 7, 12, 16);
      slots[i].scrollIntoView({block: 'center'});
      later(() => { st.boxes.push(i); A.save(); wall.hangGift(i); busy = false; cur = null; panel.innerHTML = ''; panel.className = ''; paint(); const g = $('gift' + i); g.classList.add('grow'); g.scrollIntoView({block: 'center'}); FX.twinkle(); A.burst(130, g); if (st.boxes.length === 3) later(() => { say(G.all); A.burst(200, el); A.chime(0, 4, 7, 12, 7, 12, 16, 19); }, 1300); }, A.calm ? 50 : 1300);
    };
    const pick = i => {
      const n = st.picks; busy = true; [FX.boing, FX.whoosh, FX.giggle][n](); later(FX.giggle, 700);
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

/* ---------- 3 January: three flashes, then pick-up lines ---------- */
const bad = {
  html: () => `<div class="news" aria-hidden="true"><div>${many(4, () => `<span>${e(C.bad.news)}</span>`)}</div></div><div class="bulbs" aria-hidden="true">${many(9, i => `<i style="left:${(i * 47 + 6) % 96}%;top:${(i * 31 + 12) % 86}%;animation-delay:${-i * .83}s"></i>`)}</div>
    <div class="wrap two"><div><h2>${e(C.surprises.bad.title)}</h2><p id="badsay" aria-live="polite">${e(C.bad.intro)}</p>
      <div id="flirt"><div class="guy">${ME}</div><div class="bubble" aria-live="polite"><p id="line"></p><small id="score"></small></div></div>
      <button class="main" id="snap">Take a photo</button><p class="end" id="badend">${e(C.bad.end)}</p></div>
    <div id="cover"><strong class="mast" aria-hidden="true">${e(C.herName.split(/\s+/)[0] || 'Queen')}</strong>${pic(C.bad.photo, 'You in the leather jacket')}<div class="lines">${C.bad.cover.map(t => `<span>${e(t)}</span>`).join('')}</div><i id="flash"></i></div></div>`,
  wire() {
    const n = C.bad.lines.length, c = $('cover'), [L, R] = C.bad.pickup;
    $('line').innerHTML = L.split(' ').map((w, i) => `<span style="--i:${i}">${e(w)}</span>`).join(' '); $('score').textContent = R; $('flirt').style.setProperty('--n', L.split(' ').length);
    const upd = () => { const ok = st.flash >= n; c.dataset.n = st.flash; c.classList.toggle('done', ok); $('flirt').hidden = !ok; $('snap').hidden = ok; $('snap').textContent = st.flash ? 'Again' : 'Take a photo'; $('badend').hidden = !ok; if (st.flash) $('badsay').textContent = C.bad.lines[Math.min(st.flash, n) - 1]; };
    upd();
    $('snap').onclick = () => {
      if (st.flash >= n) return;
      again($('flash'), 'go'); again(c, 'kick'); FX.shutter(); st.flash++; A.save(); upd();
      if (st.flash === n) later(() => { A.burst(120, c); FX.twinkle(); puffAt(c, 'heart', 26, 260); $('flirt').classList.add('say'); later(() => { FX.wink(); FX.beat(); puffAt(c, 'heart', 30, 320); again(c, 'kick'); }, 900 + L.split(' ').length * 190); }, 500);
    };
  },
};

/* ---------- 3 January: what he sees ---------- */
const eyes = {
  html: () => `<div class="sea" aria-hidden="true">${many(16, i => `<i style="left:${(i * 37) % 98}%;--s:${10 + (i * 13) % 34}px;--d:${-i * 1.1}s;--t:${8 + i % 5 * 2}s"></i>`)}</div><div class="wrap two"><div id="gaze" data-look="${st.ask >= 3 ? 'all' : ''}"><img ${source(C.eyes.photo)} alt="My favourite photo of you, smiling under a blue sky">${many(4, i => `<i style="animation-delay:${i * .9}s"></i>`)}</div>
    <div><h2>${e(C.surprises.eyes.title)}</h2><p>${e(C.eyes.intro)}</p><div id="chat" aria-live="polite">${C.eyes.ask.slice(0, st.ask).map(eyes.said).join('')}</div><button class="main" id="askgo"></button><p class="end" id="eyesend">${e(C.eyes.end)}</p></div></div>`,
  said: ([q, a, z]) => `<p class="q">${e(q)}</p><p class="a">${e(a)} <em>${e(z)}</em></p>`,
  wire() {
    const Q = C.eyes.ask, b = $('askgo'), upd = () => { b.hidden = st.ask >= Q.length; b.disabled = false; b.textContent = Q[st.ask]?.[0] || ''; $('eyesend').hidden = st.ask < Q.length; };
    upd();
    b.onclick = () => {
      const [q, a, z, look] = Q[st.ask]; b.disabled = true; b.textContent = 'He is typing';
      const p = document.createElement('p'), x = document.createElement('p'), em = document.createElement('em');
      p.className = 'q'; p.textContent = q; x.className = 'a typing'; const t = document.createTextNode(''); x.append(t); $('chat').append(p, x);
      let i = 0; const go = () => { if (i < a.length) { t.data = a.slice(0, ++i); if (i % 2) FX.key(); return later(go, A.calm ? 0 : i > a.length - 6 ? 170 : 45); }
        $('gaze').dataset.look = look;
        later(() => { t.data = a + ' '; em.textContent = z; x.append(em); x.classList.remove('typing'); A.chime(12, 7, 4, 0); FX.drip(); later(FX.beat, 500); puffAt($('gaze'), 'bubble', 14, 200); later(() => { st.ask++; A.save(); upd(); if (st.ask === Q.length) A.burst(90, $('gaze')); }, A.calm ? 0 : 1300); }, A.calm ? 0 : 1100); };
      later(go, 500);
    };
  },
};

/* ---------- 3 January: join the stars and find the names ---------- */
const DOTS = 13;
const spot = k => { const t = Math.PI * 2 * k / DOTS; return [200 + 10.2 * 16 * Math.sin(t) ** 3, 168 - 10.2 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))].map(v => Math.round(v * 10) / 10); };
const PTS = Array.from({length: DOTS}, (_, k) => spot(k));
const heart = {
  html: () => `<div class="sky" aria-hidden="true">${many(70, i => `<i style="left:${(i * 61.8) % 100}%;top:${(i * 38.2 + i * i) % 100}%;--s:${1 + i % 3}px;animation-delay:-${i % 9 * .5}s"></i>`)}<b class="meteor"></b><b class="meteor m2"></b></div>
    <div class="wrap mid"><h2>${e(C.surprises.heart.title)}</h2><p>${e(C.heart.intro)}</p>
    <svg id="heartsky" viewBox="0 0 400 370" role="group" aria-label="${DOTS} stars to join"><defs><radialGradient id="glow"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>
      <g class="whole"><path class="fill" d="${Array.from({length: 61}, (_, i) => { const t = Math.PI * 2 * i / 60; return (i ? 'L' : 'M') + (200 + 163 * Math.sin(t) ** 3).toFixed(1) + ' ' + (168 - 10.2 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))).toFixed(1); }).join('')}z"/>
      <g id="joins"></g><path id="loose"/>
      ${PTS.map(([x, y], i) => `<g class="st" data-i="${i}" transform="translate(${x} ${y})"><circle class="g" r="24" fill="url(#glow)"/><path d="M0-13q1.5 11.5 13 13-11.5 1.5-13 13-1.5-11.5-13-13 11.5-1.5 13-13z" style="animation-delay:${-i * .37}s"/></g>`).join('')}
      <g class="names" text-anchor="middle"><text x="200" y="160">${e(C.heart.names[0])}</text><path d="M200 200q-19-14-12-22 7-6 12 4 5-10 12-4 7 8-12 22z"/><text x="200" y="243">${e(C.heart.names[1])}</text></g></g></svg>
    <button class="plain" id="nextstar">Join the next star for me</button><p class="end" id="heartend">${e(C.heart.end)}</p></div>`,
  wire(el) {
    const sv = $('heartsky'), stars = [...sv.querySelectorAll('.st')]; let down = false;
    const line = (a, b, neu) => `<path class="${neu ? 'neu' : ''}" pathLength="1" d="M${a.join(' ')}L${b.join(' ')}"/>`;
    const upd = neu => {      // st.heart: how many stars are joined. One more than all of them closes the heart
      const n = st.heart, end = n > DOTS, segs = Math.max(0, n - 1);
      $('joins').innerHTML = many(segs, i => line(PTS[i], PTS[(i + 1) % DOTS], neu && i === segs - 1));
      stars.forEach((g, i) => { g.classList.toggle('on', i < n); g.classList.toggle('next', !end && i === n % DOTS); });
      el.classList.toggle('done', end); $('nextstar').hidden = end; $('heartend').hidden = !end; if (end) $('loose').setAttribute('d', '');
    };
    const step = () => {
      if (st.heart > DOTS) return;
      const g = stars[st.heart % DOTS]; st.heart++; A.save(); FX.star(st.heart - 1); upd(true); puffAt(g, 'star', 7, 60);
      if (st.heart > DOTS) { down = false; el.classList.add('fresh'); FX.twinkle(); [500, 1500, 2500].forEach(ms => later(FX.beat, ms)); later(() => { A.chime(0, 4, 7, 12, 16, 19, 24); A.burst(200, sv); puffAt(sv, 'heart', 40, 320); }, 700); }
    };
    const at = ev => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(sv.getScreenCTM().inverse()); return [p.x, p.y]; };
    const reach = ev => { const p = at(ev), q = PTS[st.heart % DOTS]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 30) step(); return p; };
    sv.addEventListener('pointerdown', ev => { if (st.heart > DOTS) return; down = true; sv.setPointerCapture(ev.pointerId); reach(ev); });
    sv.addEventListener('pointermove', ev => { if (!down || st.heart > DOTS) return; const p = reach(ev); if (st.heart && st.heart <= DOTS) $('loose').setAttribute('d', `M${PTS[(st.heart - 1) % DOTS].join(' ')}L${p.join(' ')}`); });
    for (const n of ['pointerup', 'pointercancel']) sv.addEventListener(n, () => { down = false; $('loose').setAttribute('d', ''); });
    $('nextstar').onclick = step; upd();
  },
};

/* ---------- 3 January: every photo on one string ---------- */
const wall = {
  html: () => `${flutter(5)}<div class="wrap mid"><h2>${e(C.surprises.wall.title)}</h2><p>${e(C.wall.intro)}</p></div>
    <div id="string">${C.wall.photos.map(wall.fig).join('')}</div>
    <div class="wrap mid"><p class="end">${e(C.wall.end)}</p></div>`,
  fig: ([f, t], i) => `<figure style="--i:${i};--a:${[-3, 2, -1.5, 3, -2][i % 5]}deg"><i class="bulb"></i><i class="bulb b2"></i><div class="hang">${pic(f, t)}<figcaption>${e(t)}</figcaption></div></figure>`,
  hangGift(i) {       // called when a riddle is solved, and for the ones solved before
    const row = $('string'); if (!row || row.querySelector(`[data-gift="${i}"]`)) return;
    row.insertAdjacentHTML('beforeend', wall.fig([C.gifts.boxes[i].photo, C.wall.gifts[i]], row.childElementCount)); row.lastElementChild.dataset.gift = i;
  },
  wire(el) { st.boxes.forEach(wall.hangGift); el.addEventListener('pointerover', ev => { const h = ev.target.closest('.hang'); if (h && !h.contains(ev.relatedTarget)) again(h, 'swing'); }); },
};

const CH = {year, met, tall, far, gifts, bad, eyes, heart, wall};

/* ---------- a shelf of pots: each surprise is a tulip that blooms on its night ---------- */
const ICON = {
  year: 'M11 1h2v7h-2zM11 16h2v7h-2zM1 11h7v2H1zM16 11h7v2h-7zM4 5l1.5-1.5 5 5L9 10zM18.5 3.5L20 5l-5 5-1.5-1.5zM9 14l1.5 1.5-5 5L4 19zM15 14l5 5-1.5 1.5-5-5z',
  met: 'M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10z',
  tall: 'M3 19l-1-13 6 5 4-8 4 8 6-5-1 13z',
  far: 'M4 5q0-3 4-3h8q4 0 4 3v11q0 3-3 3l2 3h-3l-2-3h-4l-2 3H5l2-3q-3 0-3-3zM7 6v5h10V6z',
  gifts: 'M2 8h20v5H2zM4 14h7v8H4zM13 14h7v8h-7zM12 8Q4 8 6 3q3-3 6 4 3-7 6-4 2 5-6 5z',
  bad: 'M2 7h5l2-3h6l2 3h5v13H2zM12 9a4.5 4.5 0 1 0 .1 0z',
  eyes: 'M1 12q11-14 22 0-11 14-22 0zM12 8a4 4 0 1 0 .1 0z',
  heart: SHAPE.heart[0],
  wall: 'M3 2h18v20H3zM6 5v11h12V5z',
};
const POT = ['#f0a500', '#e2264d', '#2fa6a4', '#ff7a3d', '#3f8fd0', '#d43a63', '#6a9a3c', '#8f63d9', '#c98a1b'];
const potArt = (k, i, on) => `<svg viewBox="0 0 120 190" aria-hidden="true"><g class="plant"><path d="M60 136Q${on ? '56 104 60 78' : '56 116 62 100 68 88 80 92'}" fill="none" stroke="#4c8a3f" stroke-width="6" stroke-linecap="round"/>
  <path class="leaf" d="M60 134Q30 130 26 ${on ? 88 : 112}q30 8 34 46z" fill="#5fa04e"/><path class="leaf r" d="M60 134q30-4 34-${on ? 40 : 18}-30 4-34 40z" fill="#4c8a3f"/>
  ${on ? `<g class="bloom"><path d="M60 82Q28 82 32 36q14 2 20 18z" fill="#6b3fbd"/><path d="M60 82q32 0 28-46-14 2-20 18z" fill="#5a31a6"/><path d="M60 82Q38 62 60 26q22 36 0 56z" fill="#8f63d9"/><path d="M60 82q-28-6-20-38 14 8 20 38zM60 82q28-6 20-38-14 8-20 38z" fill="#7a4fd0"/></g><g class="icon"><circle cx="60" cy="16" r="15" fill="#fff"/><path transform="translate(50.5 6.5) scale(.8)" d="${ICON[k]}" fill="#97163a" fill-rule="evenodd"/></g>`
    : '<g class="bud"><path d="M78 90q18-10 22 8 0 16-14 14-12-6-8-22z" fill="#79b265"/><path d="M92 90q8 6 4 20 6-4 4-14-2-6-8-6z" fill="#8f63d9"/></g><g class="zz"><text x="92" y="74">z</text><text x="104" y="60">z</text></g>'}</g>
  <path d="M24 134h72v14H24z" fill="${POT[i]}"/><path d="M30 148h60l-7 40H37z" fill="${POT[i]}"/><path d="M76 148h14l-7 40H72zM80 134h16v14H80z" fill="#0002"/>
  ${on ? '<g class="wake"><circle cx="50" cy="162" r="3.5" fill="#33040f"/><circle cx="70" cy="162" r="3.5" fill="#33040f"/></g><path d="M55 169q5 5 10 0" fill="none" stroke="#33040f" stroke-width="2.6" stroke-linecap="round"/>' : '<path d="M46 163q4 3 8 0M66 163q4 3 8 0M57 171h6" fill="none" stroke="#33040f" stroke-width="2.6" stroke-linecap="round"/>'}
  <g fill="#ff7f9c" opacity=".75"><circle cx="42" cy="169" r="3.5"/><circle cx="78" cy="169" r="3.5"/></g></svg>`;

/* ---------- opening, the list of surprises, and the pointer to what is new ---------- */
const woke = new Set();      // bloomed while she was watching
const go = k => $('ch-' + k)?.scrollIntoView();
const newest = () => KEYS.filter(k => isOpen(k) && !st.seen.includes(k));
function nav() {
  $('surprises').innerHTML = `<h2>The little window garden</h2><p>Every pot is a surprise. They sleep until their night comes, then they bloom.</p><div id="shelf">${KEYS.map((k, i) => {
    const on = isOpen(k), s = C.surprises[k], soon = at(k) - A.now() < 864e5, neu = on && !st.seen.includes(k), born = on && woke.has(k);
    return `<button data-go="${k}" class="${on ? 'awake' : 'asleep'}${neu ? ' new' : ''}${born ? ' born' : ''}" ${on ? '' : 'aria-disabled="true"'}>${potArt(k, i, on)}<span class="tag"><strong>${on ? e(s.title) : 'Sleeping'}</strong><small>${on ? e(s.tease) : soon ? 'Wakes in ' + A.left(at(k)) : 'Wakes ' + when(k)}</small></span></button>`;
  }).join('')}</div>`;
  const n = newest()[0]; $('below').hidden = !n;
  if (n) { $('below').dataset.go = n; $('below').innerHTML = `<span>New below the cake</span><strong>${e(C.surprises[n].title)}</strong>`; }
}
function show(live) {
  for (const k of KEYS) {
    if (!isOpen(k) || $('ch-' + k)) continue;
    const s = document.createElement('section'); s.id = 'ch-' + k; s.className = 'ch'; s.innerHTML = CH[k].html();
    $('story').append(s); CH[k].wire(s); seer.observe(s);
    if (live && k === 'year') setTimeout(() => go(k), 900);          // straight from the countdown to the new year
    if (live) { woke.add(k); FX.twinkle(); const t = $('toast'); t.dataset.go ||= k; if (t.hidden || k === 'gifts') { t.dataset.go = k; t.textContent = `Just opened: ${C.surprises[k].title}`; } t.hidden = false; setTimeout(() => { t.hidden = true; }, 20000); A.chime(0, 7, 12); }
  }
}
function tick() {
  if (!A) return;
  const sig = KEYS.filter(isOpen).join(), min = Math.floor(A.now() / 6e4);
  if (sig === opened && min === minute) return;
  const live = opened !== null && sig !== opened;     // it opened while she was looking
  opened = sig; minute = min; if (live || !$('story').childElementCount) { show(live); fillIn(); } nav();
}
function start(api) {
  A = api; unlock(); st = A.state(); run++; opened = null; woke.clear(); Object.assign(st, {...fresh(), ...st}); $('guide').classList.remove('on'); $('puffs').innerHTML = ''; $('story').innerHTML = ''; $('toast').hidden = true;
  seer?.disconnect();
  seer = new IntersectionObserver(es => es.forEach(x => {
    x.target.classList.toggle('here', x.isIntersecting);      // animations only run while on screen
    const k = x.target.id.slice(3);
    if (x.isIntersecting) { x.target.classList.add('came'); if ($('toast').dataset.go === x.target.id.slice(3)) $('toast').hidden = true; }
    if (x.isIntersecting && !st.seen.includes(k)) { st.seen.push(k); A.save(); nav(); guide(C.guide[k]); }
  }), {rootMargin: '-25% 0px'});
}
document.addEventListener('click', ev => {
  const g = ev.target.closest('[data-go]'), p = ev.target.closest('[data-big]'), d = $('big');
  if (g?.getAttribute('aria-disabled')) { again(g, 'shake'); FX.squeak(); }        // still asleep
  else if (g) { $('toast').hidden = true; const pot = g.closest('#shelf'); if (pot) { puffAt(g.querySelector('.bloom'), 'petal', 16, 120); again(g, 'hopping'); FX.boing(); } setTimeout(() => go(g.dataset.go), pot && !A.calm ? 420 : 0); }
  else if (p) { d.innerHTML = `<img src="${e(p.querySelector('img').src)}" alt="${e(p.querySelector('img').alt)}"><button class="main">Close</button>`; d.showModal(); }
  else if (d.open && ev.target.closest('#big')) d.close();
});
document.addEventListener('pointerdown', ev => {           // every tap leaves a few hearts
  if (!A) return; const b = ev.target.closest('button');
  puff(ev.clientX, ev.clientY, ev.target.closest('#ch-year,.sky,#ch-heart,#ch-met,#ch-gifts') ? 'star' : 'heart', b ? 5 : 3, 46);
  if (b && b.closest('#story,#step,#big')) FX.pop();
});
/* Nothing on the page can be picked up, copied or dragged out. Text boxes still work. */
for (const n of ['contextmenu', 'dragstart', 'selectstart', 'copy']) document.addEventListener(n, ev => { if (!ev.target.closest?.('input,textarea')) ev.preventDefault(); });
document.addEventListener('error', ev => { if (ev.target.tagName !== 'IMG') return; ev.target.classList.add('lost'); soon(ev.target, true); }, true);   // a missing photo gets a small sign, never a blank
return {fresh, start, tick};
})();
