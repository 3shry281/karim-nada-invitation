(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IOS = document.documentElement.classList.contains('ios');   // set in <head>
  const body = document.body;
  const fx = $('#fx');
  const gate = $('#gate');
  const secs = $$('.sec');
  const dots = $$('.dots button');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const HEART = '<svg viewBox="0 0 24 24"><use href="#heart"/></svg>';
  const COLORS = ['#f2b8b0', '#e59a92', '#d67c74', '#f8d6cf', '#e9c983', '#fff1e4', '#c9837a'];
  let opened = false;
  let active = -1;
  let burstTimer;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- effects ---------- */
  function spawn(cls, vars, html) {
    const el = document.createElement('span');
    el.className = cls;
    for (const k in vars) el.style.setProperty('--' + k, vars[k]);
    if (html) el.innerHTML = html;
    fx.append(el);
    const kill = () => el.remove();
    el.addEventListener('animationend', e => { if (e.target === el) kill(); });
    setTimeout(kill, 7000);
    return el;
  }

  function hearts(n = 16) {
    if (reduce) n = Math.min(n, 4);
    else if (IOS) n = Math.ceil(n * 0.6);   // lighter on iPhone
    const H = innerHeight;
    for (let i = 0; i < n; i++) {
      spawn('h', {
        x: rnd(2, 94) + '%', s: rnd(14, 34) + 'px', c: pick(COLORS),
        t: rnd(2.8, 4.6) + 's', dl: rnd(0, 0.9) + 's', dx: rnd(-70, 70) + 'px',
        rise: rnd(H * 0.5, H * 1.05) + 'px', r0: rnd(-30, 30) + 'deg', r1: rnd(-45, 45) + 'deg'
      }, HEART);
    }
  }

  function sparkles(n, el) {
    if (reduce) return;
    const r = el ? el.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    for (let i = 0; i < n; i++) {
      spawn('spark', {
        x: r.left + rnd(0, r.width) + 'px', y: r.top + rnd(0, r.height) + 'px',
        s: rnd(10, 20) + 'px', dl: rnd(0, 0.8) + 's'
      }).textContent = pick(['✦', '✧', '✦']);
    }
  }

  function pop(x, y, n = 7) {
    if (reduce) n = Math.min(n, 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3);
      const d = rnd(40, 95);
      spawn('pop', {
        x0: x - 9 + 'px', y0: y - 9 + 'px', dx: Math.cos(a) * d + 'px', dy: Math.sin(a) * d - 30 + 'px',
        s: rnd(12, 22) + 'px', c: pick(COLORS), r1: rnd(-40, 40) + 'deg'
      }, HEART);
    }
  }

  function startPetals() {
    if (reduce) return;
    const box = $('#petals');
    const n = IOS ? 6 : innerWidth < 600 ? 10 : 16;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'petal';
      const t = rnd(11, 19);
      p.style.cssText = `--x:${rnd(0, 100)}%;--s:${rnd(8, 15)}px;--t:${t}s;--dl:${-rnd(0, t)}s;--sw:${rnd(20, 60)}px;--o:${rnd(0.45, 0.85)}`;
      box.append(p);
    }
  }

  /* ---------- sections: reveal + hearts on every scroll ---------- */
  function setActive(i) {
    if (i < 0 || i === active) return;
    active = i;
    dots.forEach((d, k) => {
      d.classList.toggle('on', k === i);
      if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    if (!opened) return;
    secs[i].classList.add('in');
    clearTimeout(burstTimer);
    burstTimer = setTimeout(() => {
      hearts(i === 0 ? 12 : 16);
      sparkles(8, secs[i].querySelector('.card, .arch'));
    }, 160);
  }

  const middle = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(secs.indexOf(e.target)); });
  }, { rootMargin: '-48% 0px -48% 0px' });
  const away = new IntersectionObserver(entries => {
    entries.forEach(e => { if (!e.isIntersecting && opened) e.target.classList.remove('in'); });
  });
  secs.forEach(s => { middle.observe(s); away.observe(s); });

  const go = i => secs[i] && secs[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  $('#cue').addEventListener('click', () => go(1));
  $('#to-top').addEventListener('click', () => go(0));
  $('#love-btn').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    pop(r.left + r.width / 2, r.top + r.height / 2, 14);
    hearts(28);
  });

  /* venue button on Android: Xiaomi and other phones do not let the WhatsApp browser hand a
     Maps link to the Maps app (it closes and goes back to the chat), so open our own map page
     with Google Maps inside it; that page also has a button for the Maps app. */
  if (/Android/i.test(navigator.userAgent)) $('#map-btn').href = 'map.html';
  /* coming back from the map page reloads the invitation: after the envelope, start at the venue */
  const store = (() => { try { return sessionStorage; } catch (e) { return null; } })();
  const returnTo = store && store.getItem('kn-return');
  if (store) store.removeItem('kn-return');
  $('#map-btn').addEventListener('click', () => { if (store) store.setItem('kn-return', 'venue'); });

  /* ---------- auto-advance: next section every 5 s; a touch, wheel or key restarts the wait,
     so scrolling by hand works as usual ---------- */
  const STEP = 5000;
  let autoTimer;
  let touching = false;
  addEventListener('touchstart', () => { touching = true; }, { passive: true });
  addEventListener('touchend', () => { touching = false; }, { passive: true });
  addEventListener('touchcancel', () => { touching = false; }, { passive: true });
  function autoNext() {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      if (touching) return autoNext();
      if (active < secs.length - 1) { go(active + 1); autoNext(); }
    }, STEP);
  }
  ['pointerdown', 'touchstart', 'touchmove', 'touchend', 'wheel', 'keydown'].forEach(type =>
    addEventListener(type, () => { if (opened) autoNext(); }, { passive: true }));

  /* tap anywhere → little hearts */
  document.addEventListener('click', e => {
    if (!opened || e.target.closest('a, button, .gate')) return;
    pop(e.clientX, e.clientY, 6);
  });

  /* gentle zoom on the background while scrolling */
  const bg = $('.bg');
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking || reduce || IOS) return;   // a moving blurred photo is too heavy for Safari
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      bg.style.setProperty('--z', (1.04 + p * 0.1).toFixed(4));
      ticking = false;
    });
  }, { passive: true });

  /* ---------- music: the El Leila part (song.mp3), on a loop ---------- */
  const musicBtn = $('#music');
  const song = $('#song');
  let playing = false;   // the guest wants the song on

  /* show "tap to open" once the song can play, or after a few seconds anyway */
  const showTapHint = () => gate.classList.add('ready');
  if (song.readyState >= 3) showTapHint();
  else song.addEventListener('canplaythrough', showTapHint, { once: true });
  setTimeout(showTapHint, 3000);

  function play() {
    const p = song.play();
    if (p && p.catch) p.catch(() => {});   // blocked by the phone: the next touch tries again
  }
  function music(on, fromTop) {
    playing = on;
    if (on) { if (fromTop) song.currentTime = 0; play(); }
    else song.pause();
    musicBtn.classList.toggle('playing', on);
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }
  /* if a phone blocked or stopped the song, start it again on the guest's next touch */
  ['touchend', 'click'].forEach(type => addEventListener(type, e => {
    if (playing && song.paused && !e.target.closest('#music')) play();
  }, { capture: true, passive: true }));
  /* stop the song while the guest is away (Maps, WhatsApp) and carry on when they return */
  document.addEventListener('visibilitychange', () => {
    if (!playing) return;
    if (document.hidden) song.pause(); else play();
  });
  musicBtn.addEventListener('click', () => music(!playing));

  /* ---------- open the envelope ---------- */
  function openGate() {
    if (opened) return;
    opened = true;
    gate.classList.add('open');
    body.classList.add('opened');
    music(true, true);
    setTimeout(() => {
      pop(innerWidth / 2, innerHeight * 0.45, 12);
      hearts(26);
    }, 450);
    setTimeout(() => {
      body.classList.remove('locked');
      const first = Math.max(0, secs.findIndex(s => s.id === returnTo));
      if (first) secs[first].scrollIntoView(); else scrollTo(0, 0);
      setActive(first);
      secs[Math.max(active, 0)].classList.add('in');
      startPetals();
      autoNext();
    }, 1250);
    setTimeout(() => gate.remove(), 2700);
  }
  gate.addEventListener('click', openGate);
  gate.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGate(); }
  });

  /* ---------- countdown ---------- */
  const target = new Date('2026-12-24T19:00:00+02:00').getTime();
  const count = $('#count');
  const f = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  const two = n => String(n).padStart(2, '0');
  function tick() {
    const left = Math.max(0, Math.floor((target - Date.now()) / 1000));
    f.d.textContent = two(Math.floor(left / 86400));
    f.h.textContent = two(Math.floor((left % 86400) / 3600));
    f.m.textContent = two(Math.floor((left % 3600) / 60));
    f.s.textContent = two(left % 60);
    f.s.classList.remove('flip');
    void f.s.offsetWidth;
    f.s.classList.add('flip');
    if (!left) count.classList.add('done');
  }
  tick();
  setInterval(tick, 1000);
})();
