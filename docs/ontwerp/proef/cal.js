// Een maandkalender voor alle agenda's van de proef: dezelfde cellen, balken en legenda voor iedereen.
//
// proefCal(el, opts) tekent de maand in el (meestal een <section class="card">) en geeft een object terug met
// .go(jaar, maand) en .opts. Opties:
//   year, month       maand die je ziet (month 0 = januari)
//   today             'YYYY-MM-DD' (in de proef 2027-01-04)
//   events            [{ from:'2027-01-15', to:'2027-01-17', title:'Festival Zuid', sub:'9 van 15', kind:'klus', open:true, id:'fz' }]
//                     kind: klus (vast, paars), ja (je ja, het bedrijf kiest nog: paarse stippellijn),
//                           vraag (nog niet beantwoord: grijze stippellijn), eigen (je eigen agenda: grijs),
//                           project (bedrijf: paars), voorlopig (bedrijf: paars, lichter)
//                     open: een klein rondje voor de naam (nog plekken open)
//   blocked           ['2027-01-26', ...] dagen die geblokkeerd zijn (gestreept)
//   legend            [['klus','Klus'], ['ja','Ja gezegd, het bedrijf kiest nog'], ['blok','Geblokkeerd'], ['open','Nog plekken open']]
//   onEvent(ev, btn)  klik op een balk
//   onDay(iso, cell)  klik op een lege plek in een dag
// De weken beginnen op maandag. Een balk loopt over zijn dagen; begon hij in de week ervoor, dan is de rand links
// gestippeld. Meer dan drie balken op een dag: "+2 meer", een klik daarop is onDay.
(function () {
  const D = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MAXLANES = 3;

  function render(el, o) {
    const first = new Date(o.year, o.month, 1, 12);
    const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const last = new Date(o.year, o.month + 1, 0, 12);
    const end = new Date(last); end.setDate(last.getDate() + (6 - ((last.getDay() + 6) % 7)));
    const blocked = new Set(o.blocked || []);
    const evs = (o.events || []).map((e, i) => ({ ...e, _i: i, _f: parse(e.from), _t: parse(e.to || e.from) }));
    let html = `<div class="kc-head">${D.map((d) => `<span>${d}</span>`).join('')}</div>`;
    for (let w = new Date(start); w <= end; w.setDate(w.getDate() + 7)) {
      const ws = new Date(w), we = new Date(w); we.setDate(we.getDate() + 6);
      const days = [...Array(7)].map((_, k) => { const d = new Date(ws); d.setDate(ws.getDate() + k); return d; });
      // Balken in deze week, in banen zodat ze niet over elkaar vallen.
      const inWeek = evs.filter((e) => e._t >= ws && e._f <= we).sort((a, b) => a._f - b._f || (b._t - b._f) - (a._t - a._f));
      const lanes = [], placed = [];
      inWeek.forEach((e) => {
        const c0 = Math.max(0, Math.round((e._f - ws) / 864e5)), c1 = Math.min(6, Math.round((e._t - ws) / 864e5));
        let lane = lanes.findIndex((l) => l.every(([a, b]) => c1 < a || c0 > b));
        if (lane < 0) { lane = lanes.length; lanes.push([]); }
        lanes[lane].push([c0, c1]);
        placed.push({ e, c0, c1, lane, cont: e._f < ws, goes: e._t > we });
      });
      const hidden = Array(7).fill(0);
      placed.filter((p) => p.lane >= MAXLANES).forEach((p) => { for (let c = p.c0; c <= p.c1; c++) hidden[c]++; });
      html += `<div class="kc-week">`;
      days.forEach((d, k) => {
        const s = iso(d), cls = ['kc-day'];
        if (d.getMonth() !== o.month) cls.push('kc-out');
        if (k >= 5) cls.push('kc-wk');
        if (s === o.today) cls.push('kc-today');
        if (blocked.has(s)) cls.push('kc-blok');
        html += `<div class="${cls.join(' ')}" style="grid-column:${k + 1}" data-day="${s}"><span class="kc-n">${d.getDate()}</span>${hidden[k] ? `<button type="button" class="kc-more" data-day="${s}">+${hidden[k]} meer</button>` : ''}</div>`;
      });
      placed.filter((p) => p.lane < MAXLANES).forEach((p) => {
        const e = p.e, one = p.c0 === p.c1;
        html += `<button type="button" class="kc-bar k-${esc(e.kind || 'klus')}${p.cont ? ' cont' : ''}${p.goes ? ' goes' : ''}${one ? ' one' : ''}" style="grid-column:${p.c0 + 1}/${p.c1 + 2};grid-row:${p.lane + 2}" data-i="${e._i}" title="${esc(e.title)}${e.sub ? ' · ' + esc(e.sub) : ''}">` +
          `${e.open ? '<i class="kc-open" aria-label="nog plekken open"></i>' : ''}<b>${esc(e.title)}</b>${e.sub ? `<span>${esc(e.sub)}</span>` : ''}</button>`;
      });
      html += `</div>`;
    }
    if (o.legend && o.legend.length) {
      html += `<div class="kc-legend">${o.legend.map(([k, t]) => `<span><i class="kc-sw s-${esc(k)}"></i>${esc(t)}</span>`).join('')}</div>`;
    }
    el.classList.add('kcal'); el.classList.toggle('kc-click', !!o.onDay);
    el.innerHTML = html;
    el.onclick = (ev) => {
      const b = ev.target.closest('.kc-bar');
      if (b) { if (o.onEvent) { ev.stopPropagation(); o.onEvent(o.events[+b.dataset.i], b, ev); } return; }
      const m = ev.target.closest('.kc-more, .kc-day');
      if (m && o.onDay) o.onDay(m.dataset.day, m);
    };
  }

  window.proefCal = (el, opts) => {
    const o = { year: 2027, month: 0, today: '2027-01-04', ...opts };
    render(el, o);
    return { opts: o, go(y, m) { const d = new Date(y, m, 1); o.year = d.getFullYear(); o.month = d.getMonth(); render(el, o); }, redraw() { render(el, o); } };
  };
  window.proefCalMonth = (y, m) => ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'][m] + ' ' + y;
})();
