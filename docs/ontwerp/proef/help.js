// Proef van Kordis: Help (the knowledge base), for every party. Not part of the app.
// Loads after proef.js and help/kb-<party>.js (window.KB).
// Home: search on top, then the four steps of a project side by side, then the rest grouped by where you are in Kordis.
// Search answers in place: results replace the overview under the search field. Arrow keys move, Enter opens, Esc clears.
// An article has its own view: the text in a reading column, beside it what is in the article and the rest of the topic.
(() => {
  const KB = window.KB, root = document.getElementById('kb');
  if (!KB || !root) return;
  const party = document.body.dataset.party;

  // Per party: the steps of its work in their order, then the other topics in groups.
  // For the company the steps follow the tabs of a project.
  const CFG = {
    bedrijf: { title: 'Een project, stap voor stap', sub: 'Dezelfde stappen als bovenaan elk project.',
      steps: [['projecten', 'Opzet', 'Je project, de rollen en de shifts.'], ['uitvragen', 'Uitvragen', 'Je netwerk vragen wie er kan.'],
        ['inplannen', 'Inplannen', 'Mensen op plekken zetten en bevestigen.'], ['dossiers', 'Dossiers', 'Vastleggen hoe je samenwerkt.']],
      groups: [['Rond je project', ['kosten', 'berichten', 'tekenen']], ['Je bedrijf en je mensen', ['mensen', 'paspoort', 'meldingen', 'instellingen']]],
      more: ['start', 'begrippen'], words: 'a=woordenlijst', tries: ['uitvraag', 'vast maken', 'dossier', 'kosten', 'afmelden'] },
    sven: { title: 'Van vraag tot klus', sub: 'Zo loopt werk bij jou binnen, van een vraag tot een getekende klus.',
      steps: [['uitvragen', 'Uitvragen', 'Ja, nee of andere tijden zeggen.'], ['agenda', 'Agenda', 'Laten zien wanneer je kunt.'],
        ['klussen', 'Klussen', 'Je werk dat vaststaat.'], ['tekenen', 'Tekenen', 'De opdrachtbevestiging tekenen.']],
      groups: [['Je onderneming', ['opdrachtgevers', 'voorwaarden', 'paspoort']], ['Berichten en instellingen', ['berichten', 'meldingen', 'instellingen', 'privacy']]],
      more: ['start', 'woorden'], words: 'c=woorden', tries: ['vasthouden', 'afmelden', 'voorwaarden', 'agenda', 'tekenen'] },
    alexandra: { title: 'Van aanvraag tot klus', sub: 'Zo loopt een aanvraag van een bedrijf, van doorvragen tot je mensen op de klus.',
      steps: [['aanvragen', 'Aanvragen', 'Doorvragen en namen sturen.'], ['crew', 'Je crew', 'Je mensen en wie wanneer kan.'],
        ['klussen', 'Klussen', 'Werk dat vaststaat en doorgeven.'], ['dossiers', 'Dossiers', 'Vastleggen met je zzp\'ers.']],
      groups: [['Afspraken en papieren', ['afspraken', 'tekenen', 'paspoort']], ['Agenda, berichten en instellingen', ['agenda', 'berichten', 'instellingen']]],
      more: ['begin'], words: 'a=begrippen', tries: ['namen sturen', 'beschermtermijn', 'doorgeven', 'crew', 'prijs'] },
    anna: { title: 'Van vraag tot klus', sub: 'Zo loopt een vraag van je leverancier, tot je op de klus staat.',
      steps: [['vragen', 'Vragen', 'Een vraag van je leverancier beantwoorden.'], ['agenda', 'Agenda', 'Laten zien wanneer je kunt.'],
        ['klussen', 'Klussen', 'Waar je bent ingepland.'], ['tekenen', 'Tekenen', 'Documenten van een klus.']],
      groups: [['Jij en je leveranciers', ['leveranciers', 'zzp', 'paspoort']], ['Berichten en account', ['berichten', 'meldingen', 'account']]],
      more: ['begin'], words: 'a=woorden', tries: ['afmelden', 'VCA', 'agenda', 'twee leveranciers', 'tekenen'] },
  };
  const C = CFG[party] || CFG.bedrijf;
  const STEPS = C.steps, GROUPS = C.groups;

  const css = document.createElement('style');
  css.textContent = `
  .hb{max-width:1120px;container-type:inline-size}
  .hb-head{display:flex;align-items:baseline;gap:12px;margin:4px 0 14px}
  .hb-head h1{margin:0;font-size:24px;line-height:30px;letter-spacing:-.01em}
  .hb-head .r{margin-left:auto;font-size:13px;color:var(--ink-3)}
  .hb-q{position:relative}
  .hb-q input{width:100%;height:48px;border:1px solid var(--line);border-radius:12px;padding:0 120px 0 44px;font:inherit;font-size:15px;color:var(--ink);background:#fff;box-shadow:0 1px 2px rgba(27,24,54,.04)}
  .hb-q input::placeholder{color:var(--ink-3)}
  .hb-q input:focus{outline:2px solid var(--brand);outline-offset:-1px;border-color:var(--brand)}
  .hb-q > svg{position:absolute;left:15px;top:15px;color:var(--ink-3)}
  .hb-q .keys{position:absolute;right:12px;top:12px;display:flex;gap:6px;align-items:center;font-size:12px;color:var(--ink-3)}
  .hb-q kbd{font:inherit;font-size:11px;border:1px solid var(--line);border-radius:5px;padding:1px 6px;background:var(--sunken);color:var(--ink-2)}
  .hb-q .clear{border:0;background:none;font:inherit;font-size:13px;color:var(--brand);cursor:pointer;padding:4px 6px;border-radius:6px}
  .hb-q .clear:hover{background:var(--brand-soft)}
  .hb-sec{margin-top:28px}
  .hb-sec > h2{font-size:15px;line-height:20px;margin:0 0 10px}
  .hb-sec > .m{margin:-6px 0 12px;font-size:13px}

  /* The four steps of a project: one panel, a column per step */
  .hb-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--line);border-radius:14px;background:#fff;overflow:hidden}
  .hb-step{padding:18px 20px 16px;border-left:1px solid var(--line-2);min-width:0}
  .hb-step:first-child{border-left:0}
  .hb-step .t{display:flex;align-items:center;gap:8px}
  .hb-step .t a{font-weight:650;font-size:15px;color:var(--ink);text-decoration:none}
  .hb-step .t a:hover{color:var(--brand)}
  .hb-step .t .go{margin-left:auto;color:var(--ink-3);display:flex}
  .hb-step .d{font-size:13px;line-height:18px;color:var(--ink-2);margin:4px 0 12px;min-height:36px}
  .hb-step ul{list-style:none;margin:0;padding:12px 0 0;border-top:1px solid var(--line-2)}
  .hb-step li a{display:block;padding:5px 0;font-size:13px;line-height:18px;color:var(--ink);text-decoration:none}
    .hb-step li a:hover{color:var(--brand)}
  .hb-step .more{display:inline-block;margin-top:8px;font-size:13px;color:var(--brand);text-decoration:none}

  /* The rest: topics as plain lists, two or three per row */
  .hb-topics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 28px}
  .hb-topics.four{grid-template-columns:repeat(4,minmax(0,1fr))}
  .hb-topic h3{margin:0;font-size:14px;line-height:20px}
  .hb-topic h3 a{color:var(--ink);text-decoration:none}
  .hb-topic h3 a:hover{color:var(--brand)}
  .hb-topic p{margin:2px 0 6px;font-size:13px;line-height:18px;color:var(--ink-2)}
  .hb-topic ul{list-style:none;margin:0;padding:0}
  .hb-topic li a{display:block;padding:3px 0;font-size:13px;line-height:18px;color:var(--brand);text-decoration:none}
  .hb-topic li a:hover{text-decoration:underline}

  .hb-first{margin:12px 0 0;font-size:13px;color:var(--ink-2)}
  .hb-first a{color:var(--brand);text-decoration:none;font-weight:500}
  .hb-first a:hover{text-decoration:underline}

  /* Search results, in place of the overview */
  .hb-res{margin-top:18px;max-width:760px}
  .hb-res .sum{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--ink-2);margin-bottom:8px}
  .hb-res ol{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:12px;background:#fff;overflow:hidden}
  .hb-res li a{display:block;padding:12px 16px;border-top:1px solid var(--line-2);text-decoration:none;color:inherit}
  .hb-res li:first-child a{border-top:0}
  .hb-res li a:hover,.hb-res li a.on{background:var(--sunken)}
  .hb-res li a.on{box-shadow:inset 3px 0 0 var(--brand)}
  .hb-res .p{font-size:12px;color:var(--ink-3)}
  .hb-res .t{font-weight:600;margin-top:1px}
  .hb-res .s{font-size:13px;line-height:19px;color:var(--ink-2);margin-top:3px}
  .hb mark{background:#fff1a8;color:inherit;border-radius:3px;padding:0 1px}
  .hb-none{padding:22px 16px;color:var(--ink-2);font-size:14px;line-height:21px}
  .hb-none b{color:var(--ink)}
  .hb-none .try{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
  .hb-none .try button{border:1px solid var(--line);background:#fff;border-radius:8px;padding:4px 10px;font:inherit;font-size:13px;color:var(--ink);cursor:pointer}
  .hb-none .try button:hover{border-color:var(--brand);color:var(--brand)}

  /* An article */
  .hb-crumbs{font-size:13px;color:var(--ink-3);display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:18px 0 10px}
  .hb-crumbs a{color:var(--ink-2);text-decoration:none}
  .hb-crumbs a:hover{color:var(--brand)}
  .hb-art{display:grid;grid-template-columns:minmax(0,680px) minmax(180px,240px);gap:36px;align-items:start}
  .hb-doc h1{margin:0;font-size:26px;line-height:32px;letter-spacing:-.01em}
  .hb-doc .lead{font-size:16px;line-height:25px;color:var(--ink-2);margin:8px 0 0}
  .hb-doc .hb-act .btn{margin:0}.hb-doc .hb-act{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 4px}
  .hb-doc h2{font-size:17px;line-height:24px;margin:30px 0 6px;scroll-margin-top:calc(var(--who-h,40px) + 64px)}
  .hb-doc p{margin:8px 0;font-size:15px;line-height:24px}
  .hb-doc ul,.hb-doc ol{margin:8px 0;padding-left:22px;font-size:15px;line-height:24px}
  .hb-doc li{margin:4px 0}
  .hb-doc ol.steps{list-style:none;padding:0;counter-reset:s}
  .hb-doc ol.steps li{counter-increment:s;position:relative;padding:0 0 10px 38px;margin:0}
  .hb-doc ol.steps li::before{content:counter(s);position:absolute;left:0;top:1px;width:24px;height:24px;border-radius:50%;background:var(--brand);color:#fff;font-size:12px;font-weight:700;display:grid;place-items:center}
  .hb-doc ol.steps li:not(:last-child)::after{content:"";position:absolute;left:11.5px;top:29px;bottom:3px;width:1px;background:var(--line)}
  .hb-tbl{margin:12px 0;border:1px solid var(--line);border-radius:12px;overflow:hidden;font-size:14px;line-height:21px}
  .hb-tbl div{display:grid;grid-template-columns:170px minmax(0,1fr);gap:16px;padding:10px 14px;border-top:1px solid var(--line-2);background:#fff}
  .hb-tbl div:first-child{border-top:0}
  .hb-tbl b{font-weight:600}
  .hb-box{margin:14px 0;padding:12px 14px;border-radius:12px;font-size:14px;line-height:22px}
  .hb-box .k{display:block;font-weight:650;font-size:13px;margin-bottom:2px}
  .hb-box.hb-tip{background:var(--brand-soft)}.hb-box.hb-tip .k{color:var(--brand)}
  .hb-box.hb-let{background:var(--pink-bg)}.hb-box.hb-let .k{color:var(--pink)}
  .hb-box.hb-vb{background:var(--sunken)}.hb-box.hb-vb .k{color:var(--ink-2)}
  .hb-pn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:30px}
  .hb-pn a{display:block;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:#fff;text-decoration:none;color:var(--ink);font-weight:600;font-size:14px;line-height:20px}
  .hb-pn a span{display:block;font-weight:400;font-size:12px;color:var(--ink-3);margin-bottom:2px}
  .hb-pn a.nx{text-align:right;grid-column:2}
  .hb-pn a:hover{border-color:var(--brand)}
  .hb-fb{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:22px;padding-top:16px;border-top:1px solid var(--line-2);font-size:14px;color:var(--ink-2)}
  .hb-side{position:sticky;top:calc(var(--who-h,40px) + 64px);font-size:13px}
  .hb-side h3{margin:0 0 6px;font-size:12px;font-weight:650;color:var(--ink-3)}
  .hb-side .blk + .blk{margin-top:22px}
  .hb-side a{display:block;padding:5px 10px;margin-left:-10px;border-radius:8px;color:var(--ink-2);text-decoration:none;line-height:18px}
  .hb-side a:hover{background:var(--sunken);color:var(--ink)}
  .hb-side a.on{color:var(--brand);font-weight:600;background:var(--brand-soft)}
  .hb-side .toc a{border-left:2px solid var(--line-2);border-radius:0 8px 8px 0;margin-left:0}
  .hb-side .toc a.on{border-left-color:var(--brand)}

  @container (max-width:760px){
    .hb-steps{grid-template-columns:repeat(2,minmax(0,1fr))}
    .hb-step:nth-child(3){border-left:0}
    .hb-step:nth-child(n+3){border-top:1px solid var(--line-2)}
    .hb-topics,.hb-topics.four{grid-template-columns:repeat(2,minmax(0,1fr))}
    .hb-art{grid-template-columns:minmax(0,1fr)}
    .hb-side{position:static;border-top:1px solid var(--line-2);padding-top:18px}
    .hb-side .toc{display:none}
  }
  @container (max-width:900px){
  }
  @container (max-width:560px){
    .hb-head h1{font-size:22px}
    .hb-q input{padding-right:16px}
    .hb-q .keys{display:none}
    .hb-steps{grid-template-columns:minmax(0,1fr)}
    .hb-step{border-left:0 !important;border-top:1px solid var(--line-2)}
    .hb-step:first-child{border-top:0}
    .hb-step .d{min-height:0}
    .hb-topics,.hb-topics.four{grid-template-columns:minmax(0,1fr);gap:18px}
    .hb-doc h1{font-size:22px;line-height:28px}
    .hb-doc .lead{font-size:15px;line-height:23px}
    .hb-tbl div{grid-template-columns:minmax(0,1fr);gap:2px}
    .hb-pn{grid-template-columns:minmax(0,1fr)}
    .hb-pn a.nx{grid-column:1}
  }`;
  document.head.appendChild(css);

  const svgI = (d, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I_SEARCH = '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>';
  const I_GO = '<path d="M9 6l6 6-6 6"/>';

  const cats = KB.cats, arts = KB.arts;
  const byId = Object.fromEntries(arts.map(a => [a.id, a]));
  const cat = id => cats.find(c => c.id === id) || { id, titel: '', kort: '' };
  const inCat = id => arts.filter(a => a.cat === id);
  const stepName = id => (STEPS.find(s => s[0] === id) || [])[1];
  const catLabel = id => stepName(id) || cat(id).titel;

  // Search: every word must be in the article; the title counts most.
  const norm = s => (s || '').toString().replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#8209;/g, '-')
    .toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const flat = b => b.map(([, v]) => Array.isArray(v) ? v.map(x => Array.isArray(x) ? x.join(' ') : x).join(' ') : v).join(' ');
  const plain = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const idx = arts.map(a => ({ a, t: norm(a.titel), k: norm(a.kort), w: norm(a.woorden), b: norm(flat(a.blok || [])), raw: plain(flat(a.blok || [])) }));
  const words = q => norm(q).split(/\s+/).filter(w => w.length > 1);
  function find(q) {
    const ws = words(q);
    if (!ws.length) return [];
    return idx.map(x => {
      let score = 0;
      for (const w of ws) {
        const hit = (x.t.includes(w) ? 6 : 0) + (x.w.includes(w) ? 4 : 0) + (x.k.includes(w) ? 3 : 0) + (x.b.includes(w) ? 1 : 0);
        if (!hit) return null;
        score += hit;
      }
      return { x, score };
    }).filter(Boolean).sort((p, r) => r.score - p.score).map(r => r.x);
  }
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function mark(text, q) {
    let out = escHtml(text);
    for (const w of words(q)) out = out.replace(new RegExp(`(${escRe(w)})`, 'gi'), '<mark>$1</mark>');
    return out;
  }
  function snippet(x, q) {
    const w = words(q)[0], i = norm(x.raw).indexOf(w);
    if (i < 0) return plain(x.a.kort);
    const s = Math.max(0, x.raw.lastIndexOf(' ', Math.max(0, i - 50)) + 1), e = Math.min(x.raw.length, i + 130);
    return (s ? '… ' : '') + x.raw.slice(s, e).trim() + (e < x.raw.length ? ' …' : '');
  }

  const head = () => `<div class="hb-head"><h1>Help</h1><span class="r">${arts.length} artikelen</span></div>`;
  const searchBox = (val = '') => `<div class="hb-q" role="search">${svgI(I_SEARCH, 18)}
    <input type="search" id="kbq" autocomplete="off" placeholder="Waar zoek je hulp bij?" value="${escHtml(val)}" aria-label="Zoek in Help" aria-controls="kbres">
    <span class="keys">${val ? `<button type="button" class="clear" id="kbclear">Wissen</button>` : `<kbd>/</kbd> om te zoeken`}</span></div>`;
  const link = a => `<a href="#a=${a.id}">${a.titel}</a>`;

  function overview() {
    const steps = STEPS.map(([id, name, d]) => {
      const list = inCat(id), shown = list.slice(0, 4);
      return `<div class="hb-step"><div class="t"><a href="#c=${id}">${name}</a></div>
        <div class="d">${d}</div><ul>${shown.map(a => `<li>${link(a)}</li>`).join('')}</ul>
        ${list.length > shown.length ? `<a class="more" href="#c=${id}">Alle ${list.length} over ${name.toLowerCase()}</a>` : ''}</div>`;
    }).join('');
    const topic = id => {
      const c = cat(id), list = inCat(id);
      return `<div class="hb-topic"><h3><a href="#c=${id}">${c.titel}</a></h3><p>${c.kort}</p><ul>${list.slice(0, 4).map(a => `<li>${link(a)}</li>`).join('')}${list.length > 4 ? `<li><a href="#c=${id}">Alle ${list.length}</a></li>` : ''}</ul></div>`;
    };
    const first = KB.start.map(id => byId[id]).filter(Boolean);
    const one = first[0];
    return `<p class="hb-first">Nieuw in Kordis? Begin bij <a href="#a=${one.id}">${one.titel}</a>${C.words ? `, en houd de <a href="#${C.words}">woordenlijst</a> bij de hand` : ''}.</p>
      <section class="hb-sec" style="margin-top:22px"><h2>${C.title}</h2><p class="m">${C.sub}</p><div class="hb-steps">${steps}</div></section>
      ${GROUPS.map(([g, ids]) => `<section class="hb-sec"><h2>${g}</h2><div class="hb-topics ${ids.length === 4 ? 'four' : ''}">${ids.map(topic).join('')}</div></section>`).join('')}`;
  }

  function results(q) {
    const res = find(q);
    const sum = res.length ? `${res.length === 1 ? '1 artikel' : res.length + ' artikelen'} gevonden` : '';
    if (!res.length) return `<div class="hb-res" id="kbres"><ol><li><div class="hb-none">Geen artikel over <b>${escHtml(q)}</b>. Probeer een ander woord.
      <div class="try">${C.tries.map(t => `<button type="button" data-try="${t}">${t}</button>`).join('')}</div></div></li></ol></div>`;
    return `<div class="hb-res" id="kbres"><div class="sum" aria-live="polite">${sum}</div><ol>${res.map(x => `<li><a href="#a=${x.a.id}"><div class="p">${catLabel(x.a.cat)}</div><div class="t">${mark(x.a.titel, q)}</div><div class="s">${mark(snippet(x, q), q)}</div></a></li>`).join('')}</ol></div>`;
  }

  function home(q = '') {
    root.innerHTML = `<div class="hb">${head()}${searchBox(q)}<div id="kbbody">${q ? results(q) : overview()}</div></div>`;
    wire();
  }

  function topicView(id) {
    const c = cat(id), name = catLabel(id), list = inCat(id);
    root.innerHTML = `<div class="hb">${searchBox()}
      <div class="hb-crumbs"><a href="#">Help</a><span>›</span><span>${name}</span></div>
      <div class="hb-art"><div class="hb-doc"><h1>${name}</h1><p class="lead">${c.kort}</p>
        <div class="hb-res" style="max-width:none"><ol>${list.map(a => `<li><a href="#a=${a.id}"><div class="t">${a.titel}</div><div class="s">${a.kort}</div></a></li>`).join('')}</ol></div></div>
        ${sideTopics(id)}</div></div>`;
    wire(); scrollTo(0, 0);
  }

  function sideTopics(cur) {
    const all = [...STEPS.map(s => s[0]), ...GROUPS.flatMap(g => g[1]), ...C.more].filter((v, i, a) => a.indexOf(v) === i && cats.some(c => c.id === v));
    return `<div class="hb-side" role="complementary" aria-label="Meer in Help"><div class="blk"><h3>Onderwerpen</h3>${all.map(id => `<a href="#c=${id}" class="${id === cur ? 'on' : ''}">${catLabel(id)}</a>`).join('')}</div></div>`;
  }

  const slug = (s, i) => 'h-' + i + '-' + norm(s).replace(/[^a-z0-9]+/g, '-').slice(0, 30);
  function block([k, v], i) {
    if (k === 'p') return `<p>${v}</p>`;
    if (k === 'h') return `<h2 id="${slug(v, i)}">${v}</h2>`;
    if (k === 'lijst') return `<ul>${v.map(x => `<li>${x}</li>`).join('')}</ul>`;
    if (k === 'stappen') return `<ol class="steps">${v.map(x => `<li>${x}</li>`).join('')}</ol>`;
    if (k === 'tabel') return `<div class="hb-tbl">${v.map(([t, u]) => `<div><b>${t}</b><span>${u}</span></div>`).join('')}</div>`;
    if (k === 'tip') return `<div class="hb-box hb-tip"><span class="k">Tip</span>${v}</div>`;
    if (k === 'let') return `<div class="hb-box hb-let"><span class="k">Let op</span>${v}</div>`;
    if (k === 'vb') return `<div class="hb-box hb-vb"><span class="k">Voorbeeld</span>${v}</div>`;
    return '';
  }

  let spy;
  function article(id) {
    const a = byId[id];
    if (!a) return home();
    const list = inCat(a.cat), at = list.indexOf(a), prev = list[at - 1], next = list[at + 1];
    const heads = (a.blok || []).map((b, i) => b[0] === 'h' ? [slug(b[1], i), b[1]] : null).filter(Boolean);
    const see = (a.zie || []).map(z => byId[z]).filter(Boolean);
    root.innerHTML = `<div class="hb">${searchBox()}
      <div class="hb-crumbs"><a href="#">Help</a><span>›</span><a href="#c=${a.cat}">${catLabel(a.cat)}</a></div>
      <div class="hb-art"><article class="hb-doc"><h1>${a.titel}</h1><p class="lead">${a.kort}</p>
        ${a.scherm ? `<div class="hb-act"><a class="btn sm" href="../${party}/${a.scherm}.html">Naar het scherm</a></div>` : ''}
        ${(a.blok || []).map(block).join('')}
        ${prev || next ? `<nav class="hb-pn" aria-label="Meer in ${catLabel(a.cat)}">${prev ? `<a href="#a=${prev.id}"><span>Vorige</span>${prev.titel}</a>` : ''}${next ? `<a class="nx" href="#a=${next.id}"><span>Volgende</span>${next.titel}</a>` : ''}</nav>` : ''}
        <div class="hb-fb"><span>Had je hier wat aan?</span><button class="btn sm" type="button" onclick="proefSay('Dank je. We gebruiken het om Help beter te maken.')">Ja</button><button class="btn sm" type="button" onclick="proefSay('Dank je. Wat miste je? Laat het ons weten via Contact.')">Nee</button></div>
      </article>
      <div class="hb-side" role="complementary" aria-label="Meer in Help">
        ${heads.length > 1 ? `<div class="blk toc"><h3>In dit artikel</h3>${heads.map(([h, t]) => `<a href="#${h}" data-h="${h}">${t}</a>`).join('')}</div>` : ''}
        ${see.length ? `<div class="blk"><h3>Zie ook</h3>${see.map(s => `<a href="#a=${s.id}">${s.titel}</a>`).join('')}</div>` : ''}
        <div class="blk"><h3>${catLabel(a.cat)}</h3>${list.map(x => `<a href="#a=${x.id}" class="${x.id === a.id ? 'on' : ''}" ${x.id === a.id ? 'aria-current="page"' : ''}>${x.titel}</a>`).join('')}</div>
      </div></div></div>`;
    wire(); scrollTo(0, 0);
    // The heading links scroll in the page; the current one is marked.
    root.querySelectorAll('.toc a').forEach(l => l.addEventListener('click', e => { e.preventDefault(); document.getElementById(l.dataset.h).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
    if (spy) removeEventListener('scroll', spy);
    spy = () => {
      let cur = heads[0] && heads[0][0];
      for (const [h] of heads) { const el = document.getElementById(h); if (el && el.getBoundingClientRect().top < 180) cur = h; }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && heads.length) cur = heads[heads.length - 1][0];
      root.querySelectorAll('.toc a').forEach(l => l.classList.toggle('on', l.dataset.h === cur));
    };
    addEventListener('scroll', spy, { passive: true }); spy();
  }

  let timer, active = -1;
  function wire() {
    const q = document.getElementById('kbq');
    if (!q) return;
    const show = v => {
      const body = document.getElementById('kbbody');
      history.replaceState(null, '', v ? '#q=' + encodeURIComponent(v) : location.pathname);
      if (!body) return home(v), focusEnd();
      body.innerHTML = v ? results(v) : overview();
      root.querySelector('.hb-q .keys').innerHTML = v ? `<button type="button" class="clear" id="kbclear">Wissen</button>` : `<kbd>/</kbd> om te zoeken`;
      active = -1; wireInner();
    };
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => show(q.value.trim()), 100); });
    q.addEventListener('keydown', e => {
      const items = [...root.querySelectorAll('#kbres li a')];
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!items.length) return;
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach((a, i) => a.classList.toggle('on', i === active));
        items[active].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && items.length) {
        e.preventDefault(); location.hash = items[Math.max(0, active)].getAttribute('href').slice(1);
      } else if (e.key === 'Escape' && q.value) {
        e.preventDefault(); q.value = ''; show('');
      }
    });
    wireInner();
  }
  function wireInner() {
    const q = document.getElementById('kbq');
    document.getElementById('kbclear')?.addEventListener('click', () => { q.value = ''; q.dispatchEvent(new Event('input')); q.focus(); });
    root.querySelectorAll('[data-try]').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.try; q.dispatchEvent(new Event('input')); q.focus(); }));
  }
  const focusEnd = () => { const n = document.getElementById('kbq'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };

  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('h-')) return; // a heading inside an article
    if (spy) { removeEventListener('scroll', spy); spy = null; }
    if (h.startsWith('a=')) return article(h.slice(2));
    if (h.startsWith('c=')) return topicView(h.slice(2));
    if (h.startsWith('q=')) { home(h.slice(2)); return focusEnd(); }
    home();
  }
  addEventListener('hashchange', route);
  addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); focusEnd(); }
  });
  route();
})();
