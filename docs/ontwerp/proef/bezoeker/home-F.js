// Proef F: de telefoon in de opening, de gesprekken die zich afspelen, het voorbeeld van iemand die ziek is,
// en op een telefoon een entree voor de stappen en het Planbord. Met minder beweging staat alles er meteen.
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 999px)').matches;

  /* De telefoon in de opening speelt een keer af. */
  const phone = document.querySelector('.f-phone');
  if (phone && !calm) phone.classList.add('f-play');

  /* Op een telefoon: de punten van een stap en de rijen van het Planbord komen een voor een in beeld. */
  if (small) {
    document.querySelectorAll('.b-beats, .a-board').forEach((el) => el.classList.add('f-seq'));
  }

  /* Ook het vasthouden, het dossier en de rollen bouwen zich op, deel voor deel. */
  document.querySelectorAll('.a-hold').forEach((el) => el.classList.add('f-seq'));

  /* Het dossier en de rollen lopen mee met het scrollen, op een groot scherm met beweging.
     Anders staan ze in hun eindstand, en bouwt het dossier zich op als het in beeld komt. */
  const canPin = !calm && matchMedia('(min-width: 900px) and (min-height: 640px)').matches;
  const still = (sec) => {
    sec.classList.remove('f-live'); sec.classList.add('f-still');
    sec.querySelectorAll('.f-doc').forEach((el) => el.classList.add('f-seq'));
    // Onder elke rol zijn eigen scherm.
    sec.querySelectorAll('[data-role-scr]').forEach((scr) => {
      const art = sec.querySelector('[data-role="' + scr.dataset.roleScr + '"]');
      if (art) art.appendChild(scr);
      scr.classList.add('f-seq');
    });
  };
  // Vastzetten alleen als het hele verhaal in het scherm past, anders onder elkaar.
  const scrollies = [...document.querySelectorAll('[data-scrolly]')].filter((sec) => {
    if (!canPin) { still(sec); return false; }
    sec.classList.add('f-live');
    const pin = sec.querySelector('.f-sc-pin');
    if (pin.firstElementChild.offsetHeight > pin.clientHeight - 16) { still(sec); return false; }
    return true;
  });
  const scrollyLive = scrollies.length > 0;

  /* Koppen schuiven omhoog uit een rand. */
  const heads = [...document.querySelectorAll('main h2:not(.f-sr), main .f-pain h3')];
  heads.forEach((h) => h.classList.add('f-mask'));

  /* Elk deel van een gesprek krijgt zijn beurt. */
  const seqs = [...document.querySelectorAll('.f-seq'), ...heads];
  seqs.forEach((el) => [...el.children].forEach((c, i) => c.style.setProperty('--i', i)));
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('a-js');
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('a-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -15% 0px' });
    seqs.forEach((el) => io.observe(el));

    /* Wat met het scrollen meeloopt: het venster in de opening kantelt rechtop, de telefoon komt sneller omhoog,
       en de zin Met Kordis staat het op een plek licht woord voor woord op. Alleen transform en opacity. */
    const win = document.querySelector('.f-stage .a-win');
    const turn = document.querySelector('.f-turn');
    let words = [];
    if (turn) {
      turn.innerHTML = turn.textContent.trim().split(' ').map((w) => '<span class="f-w">' + w + '</span>').join(' ');
      words = [...turn.querySelectorAll('.f-w')];
      turn.classList.add('f-words');
    }
    const clamp = (v) => Math.max(0, Math.min(1, v));
    let ticking = false;
    const draw = () => {
      ticking = false;
      const vh = innerHeight;
      if (win) {
        const t = win.getBoundingClientRect().top;
        const p = clamp((vh - t) / (vh * 0.75));
        win.style.transform = 'perspective(1600px) rotateX(' + ((1 - p) * 9).toFixed(2) + 'deg) scale(' + (0.94 + p * 0.06).toFixed(4) + ')';
        if (phone) phone.style.translate = '0 ' + ((1 - p) * 70).toFixed(1) + 'px';
      }
      if (scrollyLive) scrollies.forEach((sec) => {
        const run = sec.querySelector('.f-sc-run'), pin = sec.querySelector('.f-sc-pin');
        const r0 = run.getBoundingClientRect();
        const p = clamp(-r0.top / Math.max(1, r0.height - pin.offsetHeight));
        sec.querySelectorAll('[data-at]').forEach((el) => el.classList.toggle('f-on', p >= +el.dataset.at));
        if (sec.dataset.scrolly === 'dossier') {
          // Elf vragen over de rol vullen zich, daarna twee over de persoon.
          const role = p < 0.04 ? 0 : Math.min(11, Math.round(((p - 0.04) / 0.26) * 11));
          const pers = p < 0.36 ? 0 : Math.min(2, Math.round(((p - 0.36) / 0.12) * 2));
          sec.querySelectorAll('.f-tk:not(.f-tk-p) i').forEach((t, i) => t.classList.toggle('on', i < role));
          sec.querySelectorAll('.f-tk-p i').forEach((t, i) => t.classList.toggle('on', i < pers));
          const c = sec.querySelector('[data-dos-count]'); if (c) c.textContent = (role + pers) + ' van 13';
        } else {
          const n = sec.querySelectorAll('[data-role]').length;
          const cur = Math.min(n - 1, Math.floor(p * n * 0.999));
          sec.querySelectorAll('[data-role]').forEach((a, i) => { a.classList.toggle('f-cur', i === cur); a.classList.toggle('f-past', i < cur); });
          sec.querySelectorAll('[data-role-scr]').forEach((x, i) => x.classList.toggle('f-cur', i === cur));
        }
      });
      if (words.length) {
        const t = turn.getBoundingClientRect().top;
        const p = clamp((vh * 0.9 - t) / (vh * 0.45));
        words.forEach((w, i) => w.classList.toggle('f-lit', (i + 0.5) / words.length <= p));
      }
    };
    const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  }

  /* Probeer het zelf: Sven meldt zich ziek. Er wordt niets verstuurd. */
  const demo = document.querySelector('[data-demo]');
  if (!demo) return;
  const body = demo.querySelector('[data-d-body]');
  const slot = demo.querySelector('[data-d-slot]');
  const count = demo.querySelector('[data-d-count]');
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, calm ? 0 : ms));
  const steps = [...demo.querySelectorAll('[data-d-step]')];
  const step = (n) => steps.forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); });
  const setSlot = (cls, name, label) => {
    slot.className = cls;
    slot.innerHTML = name + '<i>' + label + '</i>';
    slot.classList.remove('f-flash'); void slot.offsetWidth; slot.classList.add('f-flash');
  };
  const focusFirst = () => { const b = body.querySelector('button'); if (b) b.focus({ preventScroll: true }); };
  const btn = (label, act, ghost, name) => '<button type="button" class="a-btn' + (ghost ? ' a-ghost' : '') + '" data-d-act="' + act + '"' + (name ? ' data-name="' + name + '"' : '') + '>' + label + '</button>';

  const views = {
    start() {
      timers.splice(0).forEach(clearTimeout);
      setSlot('fix', 'Sven de Vries', 'Vast'); slot.classList.remove('f-flash');
      count.textContent = '4 van 4';
      step(0);
      body.innerHTML = '<div class="f-d-start"><p><b>Zaterdag is rond.</b> Alle vier de plekken staan vast.</p>' +
        '<p class="f-d-q">Wat gebeurt er als iemand die ochtend uitvalt?</p>' + btn('Laat Sven zich ziek melden', 'leave', false) + '</div>';
    },
    leave() {
      setSlot('open', 'Open plek', 'Sven meldt zich af');
      count.textContent = '3 van 4';
      step(1);
      body.innerHTML = '<div class="f-d-msg">' +
        '<div class="a-p"><span class="a-av">SV</span><div><b>Sven de Vries meldt zich af</b><small>za 16 jan · 06:04</small></div></div>' +
        '<p class="a-quote">Ik ben ziek. Tom kan het overnemen.</p>' +
        '<div class="f-d-acts">' + btn('Tom Smit nemen', 'pick', false, 'Tom Smit') + btn('Plek uitvragen', 'ask', true) + '</div></div>';
      focusFirst();
    },
    ask() {
      step(1);
      body.innerHTML = '<p class="f-d-asked">Gevraagd aan je netwerk · za 16 jan · Opbouw</p><ul class="f-d-ans"></ul>';
      const list = body.querySelector('.f-d-ans');
      const answers = [
        ['LV', 'Lotte Visser', 'ja op za', true],
        ['RJ', 'Ruben Jansen', 'nee', false],
        ['KB', 'Kees Bos', 'nee, alleen zondag', false],
      ];
      answers.forEach(([ini, name, note, yes], i) => later(() => {
        const li = document.createElement('li');
        li.innerHTML = '<div class="a-p"><span class="a-av' + (yes ? '' : ' a-grey') + '">' + ini + '</span><div><b>' + name + '</b><small>' + note + '</small></div></div>' +
          (yes ? btn('Kiezen', 'pick', false, name) : '<span class="f-no">kan niet</span>');
        list.appendChild(li);
        const fb = li.querySelector('button'); if (fb && i === 0) fb.focus({ preventScroll: true });
      }, 700 + i * 900));
    },
    pick(name) {
      timers.splice(0).forEach(clearTimeout);
      setSlot('fix', name, 'Vast');
      count.textContent = '4 van 4';
      step(2);
      body.innerHTML = '<div class="f-d-done"><span><b>Weer 4 van 4.</b> ' + name + ' staat op de plek van Sven.</span>' + btn('Opnieuw', 'start', true) + '</div>';
      focusFirst();
    },
  };
  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-d-act]'); if (!b) return;
    views[b.dataset.dAct](b.dataset.name);
    if (b.dataset.dAct === 'start') focusFirst();
  });
  views.start();
})();
