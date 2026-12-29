// Proef E. Vier stukken gedrag: het voor en na, de rondleiding, het Planbord in de diepte en het beeld bij de pilot.
// Zonder script of met minder beweging staat alles er meteen, in zijn eindstand.
(function () {
  const calmQ = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  // De donkere proefbalk staat bovenin vast; wat blijft staan, staat eronder.
  const bar = document.querySelector('.who');
  const setWho = () => document.body.style.setProperty('--who', (bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0) + 'px');
  setWho(); addEventListener('resize', setWho);

  /* 1. Zoals nu en met Kordis, uit C. Beide vlakken staan in dezelfde cel, dus niets verspringt. */
  const ba = document.querySelector('[data-ba]');
  if (ba) {
    const stage = ba.querySelector('.c-ba-stage');
    const btns = [...ba.querySelectorAll('[data-view]')], panels = [...ba.querySelectorAll('[data-panel]')];
    panels.forEach((p) => { p.hidden = false; });
    stage.classList.add('c-live');
    const show = (v) => {
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
      panels.forEach((p) => { const on = p.dataset.panel === v; p.classList.toggle('c-on', on); p.inert = !on; p.setAttribute('aria-hidden', String(!on)); });
    };
    btns.forEach((b) => b.addEventListener('click', () => show(b.dataset.view)));
    show('nu');
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('c-anim')));
  }

  /* 2. De rondleiding, uit B: een venster blijft staan, de stap en de stand volgen de scroll. */
  const tour = document.querySelector('[data-tour]');
  if (tour) {
    const steps = [...tour.querySelectorAll('[data-step]')];
    const host = tour.querySelector('.b-tour-stage');
    const mq = matchMedia('(min-width: 1000px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
    let stage = null, panes = [], tabs = [], raf = 0, active = -1;
    const build = () => {
      const win = steps[0].querySelector('.b-win').cloneNode(true);
      const wrap = win.querySelector('.b-panes'); wrap.innerHTML = '';
      panes = steps.map((s) => { const p = s.querySelector('.b-pane').cloneNode(true); wrap.append(p); return p; });
      tabs = [...win.querySelectorAll('.b-tabs span')];
      stage = document.createElement('div'); stage.className = 'b-stage'; stage.setAttribute('aria-hidden', 'true');
      const rail = document.createElement('div'); rail.className = 'b-rail'; rail.innerHTML = '<i></i>';
      stage.append(win, rail); host.append(stage);
    };
    const mark = (root, p) => {
      root.querySelectorAll('[data-at]').forEach((el) => el.classList.toggle('is-on', p >= +el.dataset.at));
      root.querySelectorAll('[data-at2]').forEach((el) => el.classList.toggle('is-on2', p >= +el.dataset.at2));
    };
    const count = (pane) => {
      const c = pane.querySelector('[data-count]'); if (!c) return;
      if (pane.dataset.kind === 'ask') {
        c.textContent = pane.querySelectorAll('.b-ans.is-on').length + ' van 6 hebben geantwoord';
      } else if (pane.dataset.kind === 'plan') {
        const s = [...pane.querySelectorAll('.b-slot')];
        const placed = s.filter((x) => x.classList.contains('is-on'));
        const vast = placed.filter((x) => x.classList.contains('is-on2')).length;
        const b = c.querySelectorAll('b');
        b[0].textContent = vast; b[1].textContent = placed.length - vast; b[2].textContent = s.length - placed.length;
      }
    };
    const update = () => {
      raf = 0; if (!stage) return;
      const vh = innerHeight; let now = 0, total = 0;
      steps.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const p = clamp((vh * 0.62 - r.top) / (r.height * 0.8));
        mark(s, p); mark(panes[i], p); count(panes[i]);
        if (r.top < vh * 0.62) now = i;
        total += p;
      });
      if (now !== active) {
        active = now;
        steps.forEach((s, i) => { s.classList.toggle('is-cur', i === now); s.classList.toggle('is-past', i < now); });
        panes.forEach((p, i) => p.classList.toggle('is-cur', i === now));
        tabs.forEach((t, i) => t.classList.toggle('is-cur', i === now));
      }
      stage.style.setProperty('--tp', (total / steps.length).toFixed(3));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
    const setMode = () => {
      if (mq.matches) {
        if (!stage) build();
        tour.classList.add('is-tour'); active = -1; update();
        addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
      } else {
        tour.classList.remove('is-tour');
        removeEventListener('scroll', ask); removeEventListener('resize', ask);
        steps.forEach((s) => { s.classList.remove('is-cur', 'is-past'); mark(s, 1); });
      }
    };
    mq.addEventListener('change', setMode); setMode();
  }

  /* Een vaste reeks toevalsgetallen, zodat elk bezoek hetzelfde beeld geeft. */
  const seeded = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* 3. Het Planbord in de diepte. Losse kaartjes zweven verspreid in de ruimte en vallen bij het scrollen,
     rij voor rij, plat op hun plek in de week. Terug scrollen draait het terug. */
  const depth = document.querySelector('[data-depth]');
  if (depth) {
    const mq = matchMedia('(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)');
    const rows = [...depth.querySelectorAll('.a-br')];
    const bars = [], fades = [], frags = [...depth.querySelectorAll('.e-frag')];
    const legend = depth.querySelector('.a-legend'), head = depth.querySelector('.a-bh');
    const rnd = seeded(150127);
    const r = (a, b) => a + (b - a) * rnd();
    rows.forEach((row, ri) => {
      fades.push(row.querySelector('span'));
      row.querySelectorAll('i').forEach((el) => bars.push({
        el, x: r(-.3, .3), y: r(-.26, .26), z: r(-700, 60), rx: r(-55, 55), ry: r(-65, 65), rz: r(-22, 22),
        d: .04 + ri * .07 + r(0, .05),
      }));
    });
    const fr = frags.map((el) => ({ el, rz: r(-6, 6), ry: r(-25, 25), dz: r(-900, -600), dx: r(-60, 60), dy: r(-30, 30) }));
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let on = false, raf = 0;
    const draw = () => {
      raf = 0; if (!on) return;
      const rect = depth.getBoundingClientRect();
      const pin = depth.querySelector('.e-depth-pin').offsetHeight;
      const run = rect.height - pin;
      if (rect.bottom < -50 || rect.top > innerHeight + 50) return;
      const p = clamp(-rect.top / run / 0.86);
      const W = depth.querySelector('.a-board').offsetWidth, H = depth.querySelector('.a-board').offsetHeight;
      bars.forEach((b) => {
        const k = 1 - ease(clamp((p - b.d) / 0.46));
        b.el.style.opacity = Math.pow(1 - k, 1.6).toFixed(3); // van onzichtbaar naar helemaal zichtbaar terwijl het blok landt
        b.el.style.transform = k < 0.001 ? '' :
          `translate3d(${(b.x * W * k).toFixed(1)}px,${(b.y * H * k).toFixed(1)}px,${(b.z * k).toFixed(1)}px) rotateX(${(b.rx * k).toFixed(2)}deg) rotateY(${(b.ry * k).toFixed(2)}deg) rotateZ(${(b.rz * k).toFixed(2)}deg)`;
      });
      const names = ease(clamp((p - .38) / .4));
      fades.forEach((el) => { el.style.opacity = names.toFixed(3); });
      head.style.opacity = names.toFixed(3);
      legend.style.opacity = ease(clamp((p - .78) / .18)).toFixed(3);
      fr.forEach((f, i) => {
        const t = ease(clamp((p - i * .03) / .5));
        f.el.style.opacity = (1 - t).toFixed(3);
        f.el.style.transform = `translate3d(${(f.dx * t).toFixed(1)}px,${(f.dy * t).toFixed(1)}px,${(f.dz * t).toFixed(1)}px) rotateY(${(f.ry * t).toFixed(2)}deg) rotateZ(${(f.rz * (1 - t * .5)).toFixed(2)}deg)`;
      });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const clear = () => {
      [...bars.map((b) => b.el), ...fades, head, legend, ...frags].forEach((el) => { el.style.transform = ''; el.style.opacity = ''; });
    };
    const setMode = () => {
      on = mq.matches;
      depth.classList.toggle('e-live', on);
      if (on) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw(); }
      else { removeEventListener('scroll', ask); removeEventListener('resize', ask); clear(); }
    };
    mq.addEventListener('change', setMode); setMode();
  }

  /* 4. Samenloop. Een eigen beeld met een vaste zaadwaarde: fijne lijnen, elk een mens uit het netwerk,
     vertrekken verspreid over het vlak, slingeren door een rustig ruisveld en komen samen in een punt:
     het project. Het veld ademt langzaam. Buiten beeld staat het stil; met minder beweging is het een stilstaand beeld. */
  const cv = document.querySelector('[data-art]');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    const rnd = seeded(2027);
    // Ruis met gradienten, eigen tabel uit dezelfde reeks
    const perm = new Uint8Array(512), grad = [];
    const base = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
    for (let i = 0; i < 512; i++) perm[i] = base[i & 255];
    for (let i = 0; i < 256; i++) { const a = rnd() * Math.PI * 2; grad.push([Math.cos(a), Math.sin(a)]); }
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const noise = (x, y) => {
      const x0 = Math.floor(x), y0 = Math.floor(y), u = fade(x - x0), v = fade(y - y0);
      const X = x0 & 255, Y = y0 & 255; // gradienten op de hoeken van het rooster
      const n00 = dotAt(X, Y, x - x0, y - y0), n10 = dotAt(X + 1, Y, x - x0 - 1, y - y0);
      const n01 = dotAt(X, Y + 1, x - x0, y - y0 - 1), n11 = dotAt(X + 1, Y + 1, x - x0 - 1, y - y0 - 1);
      return (n00 + u * (n10 - n00)) + v * ((n01 + u * (n11 - n01)) - (n00 + u * (n10 - n00)));
    };
    function dotAt(ix, iy, dx, dy) { const g = grad[perm[(ix & 255) + perm[iy & 255]] & 255]; return g[0] * dx + g[1] * dy; }

    let W = 0, H = 0, lines = [], time = 0;
    const make = () => {
      // Mensen staan los of in kleine ploegen bij elkaar, verspreid over het vlak
      const lr = seeded(91);
      const n = Math.round(clamp(W / 8, 60, 170));
      const crews = Array.from({ length: 9 }, () => ({ x: lr() * W, y: H * (.06 + lr() * .5), r: 14 + lr() * 40 }));
      lines = [];
      for (let i = 0; i < n; i++) {
        let x, y;
        if (lr() < .55) { const c = crews[Math.floor(lr() * crews.length)], a = lr() * Math.PI * 2, d = Math.sqrt(lr()) * c.r; x = c.x + Math.cos(a) * d; y = c.y + Math.sin(a) * d * .6; }
        else { x = lr() * W; y = H * (.03 + lr() * .62); }
        lines.push({ x, y, s: lr() * 40, grey: lr() < .22, w: .55 + lr() * .7 });
      }
    };
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      make();
    };
    const STEPS = 60, CH = [.07, .12, .19, .3];
    const frame = () => {
      ctx.clearRect(0, 0, W, H);
      const fx = W / 2, fy = H - 8;
      for (const L of lines) {
        // Een boog die eerst zakt en dan zijdelings binnenkomt, verstoord door twee lagen ruis die uitdooft bij het punt
        const cx = L.x * .55 + fx * .45, cy = fy - (fy - L.y) * .12;
        const dist = Math.hypot(fx - L.x, fy - L.y), amp = 10 + dist * .22;
        const pts = [];
        for (let k = 0; k <= STEPS; k++) {
          const t = k / STEPS, u = 1 - t;
          const bx = u * u * L.x + 2 * u * t * cx + t * t * fx, by = u * u * L.y + 2 * u * t * cy + t * t * fy;
          const damp = Math.pow(u, 1.3);
          const nx = noise(L.s + t * 1.4, time + L.s * .2) + .5 * noise(L.s * 2 + t * 3.1, time * 1.7);
          const ny = noise(L.s + 71 + t * 1.4, time + 9) + .5 * noise(L.s * 2 + 33 + t * 3.1, time * 1.7);
          pts.push([bx + nx * amp * damp, by + ny * amp * .7 * damp]);
        }
        ctx.lineWidth = L.w;
        const col = L.grey ? '105,103,124' : '91,78,230';
        const per = STEPS / CH.length;
        CH.forEach((a, c) => {
          ctx.strokeStyle = `rgba(${col},${a})`;
          ctx.beginPath();
          const from = Math.floor(c * per), to = Math.ceil((c + 1) * per);
          ctx.moveTo(pts[from][0], pts[from][1]);
          for (let k = from + 1; k <= to; k++) ctx.lineTo(pts[k][0], pts[k][1]);
          ctx.stroke();
        });
        ctx.fillStyle = `rgba(${col},.4)`;
        ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 1.7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgb(91,78,230)';
      ctx.beginPath(); ctx.arc(fx, fy, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(91,78,230,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.stroke();
    };
    let visible = false, loop = 0, last = 0;
    const tick = (now) => {
      loop = 0; if (!visible || calmQ.matches) return;
      if (now - last > 33) { time += (now - last) * .00009; last = now; frame(); }
      loop = requestAnimationFrame(tick);
    };
    const start = () => { if (!loop && visible && !calmQ.matches) { last = performance.now(); loop = requestAnimationFrame(tick); } };
    size(); frame();
    new ResizeObserver(() => { size(); frame(); }).observe(cv);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); }).observe(cv);
    }
    calmQ.addEventListener('change', () => { frame(); start(); });
  }

  /* 5. Een zachte entree bij het scrollen, uit A. */
  if (!calmQ.matches && 'IntersectionObserver' in window) {
    const els = document.querySelectorAll('.a-rv');
    document.documentElement.classList.add('a-js');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('a-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  }
})();
