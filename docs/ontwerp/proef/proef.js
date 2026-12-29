// Proef van Kordis: the bar to switch parties, the sidebar and the top bar of every screen.
// Not part of the app. A page says who it is for and which page it is:
//   <body data-party="bedrijf" data-page="startpunt" data-title="Startpunt">
// and has <aside id="side"></aside> and <div class="top" id="top"></div>.
(() => {
  const ICON = {
    home: '<path d="M3 11 12 4l9 7v9H3z"/>',
    projects: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    asks: '<path d="M4 6h16M4 12h10M4 18h7"/>',
    agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    network: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6"/>',
    dossiers: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
    passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8.5 16a4 4 0 0 1 7 0"/>',
    messages: '<path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4a8 8 0 1 1 16-4z"/>',
    sign: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    jobs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    clients: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6"/>',
    terms: '<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    crew: '<circle cx="8" cy="9" r="2.5"/><circle cx="16" cy="9" r="2.5"/><path d="M3 19a5 5 0 0 1 10 0M11 19a5 5 0 0 1 10 0"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>',
    bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4M12 17h.01"/>',
  };
  const svg = (k, s = 16) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24">${ICON[k]}</svg>`;

  // Who is in this proef. The menu is a list of groups; a group without a title stands on top.
  const PARTY = {
    bedrijf: {
      tab: 'Bedrijf · Meers', org: 'Meers EventSupport', role: 'Eigenaar', mono: 'ME', person: 'Pascal Meers', av: 'PM', bell: 3,
      menu: [
        [null, [['startpunt', 'Startpunt', 'home']]],
        ['Plannen', [['projecten', 'Projecten', 'projects'], ['planbord', 'Planbord', 'board'], ['agenda', 'Agenda', 'agenda']]],
        ['Mensen', [['netwerk', 'Netwerk', 'network'], ['dossiers', 'Dossiers', 'dossiers', 3]]],
        ['Voor jou', [['paspoort', 'Paspoort', 'passport'], ['berichten', 'Berichten', 'messages', 2], ['tekenen', 'Te ondertekenen', 'sign', 1]]],
      ],
    },
    sven: {
      tab: "Sven · zzp'er", org: 'Sven de Vries', role: "Zzp'er", mono: 'SV', person: 'Sven de Vries', av: 'SV', bell: 2,
      menu: [
        [null, [['startpunt', 'Startpunt', 'home']]],
        ['Werk', [['uitvragen', 'Uitvragen', 'asks', 2], ['klussen', 'Klussen', 'jobs', 2], ['agenda', 'Agenda', 'agenda'], ['opdrachtgevers', 'Opdrachtgevers', 'clients']]],
        ['Voor jou', [['paspoort', 'Paspoort', 'passport'], ['voorwaarden', 'Voorwaarden', 'terms'], ['berichten', 'Berichten', 'messages', 1], ['tekenen', 'Te ondertekenen', 'sign', 2]]],
      ],
    },
    alexandra: {
      tab: 'Alexandra · met mensen', org: 'Vlad Crew', role: "Zzp'er met mensen", mono: 'AV', person: 'Alexandra Vlad', av: 'AV', bell: 4,
      menu: [
        [null, [['startpunt', 'Startpunt', 'home']]],
        ['Werk', [['uitvragen', 'Uitvragen', 'asks', 2], ['klussen', 'Klussen', 'jobs'], ['agenda', 'Agenda', 'agenda'], ['opdrachtgevers', 'Opdrachtgevers', 'clients']]],
        ['Mijn mensen', [['crew', 'Crew', 'crew'], ['dossiers', 'Dossiers', 'dossiers', 1]]],
        ['Voor jou', [['paspoort', 'Paspoort', 'passport'], ['voorwaarden', 'Voorwaarden', 'terms'], ['berichten', 'Berichten', 'messages', 3], ['tekenen', 'Te ondertekenen', 'sign', 1]]],
      ],
    },
    anna: {
      tab: 'Anna · via Alexandra', org: 'Anna Bakker', role: 'Werkt via 2 leveranciers', mono: 'AB', person: 'Anna Bakker', av: 'AB', bell: 2,
      menu: [
        [null, [['startpunt', 'Startpunt', 'home']]],
        ['Werk', [['uitvragen', 'Uitvragen', 'asks', 2], ['klussen', 'Klussen', 'jobs'], ['agenda', 'Agenda', 'agenda']]],
        ['Voor jou', [['paspoort', 'Paspoort', 'passport'], ['berichten', 'Berichten', 'messages'], ['tekenen', 'Te ondertekenen', 'sign', 1]]],
      ],
    },
  };

  // The screens that exist in the proef. A link to any other screen says it is still to be made.
  const BUILT = {
    bedrijf: ['help', 'project-bewerken', 'rol', 'startpunt', 'projecten', 'project-aanmaken', 'project-opzet', 'project-uitvragen', 'project-inplannen', 'project-dossiers', 'project-kosten', 'project-chat', 'project-historie', 'planbord', 'agenda', 'netwerk', 'persoon', 'netwerk-personeel', 'medewerker', 'dossiers', 'dossier', 'dossier-afronden', 'paspoort', 'berichten', 'tekenen', 'meldingen', 'instellingen'],
    sven: ['help', 'startpunt', 'uitvragen', 'uitvraag', 'uitvraag-festival', 'klussen', 'klus', 'agenda', 'opdrachtgevers', 'paspoort', 'voorwaarden', 'berichten', 'tekenen', 'meldingen', 'instellingen'],
    alexandra: ['help', 'startpunt', 'uitvragen', 'uitvraag', 'klus', 'crew', 'dossiers', 'dossier', 'klussen', 'agenda', 'opdrachtgevers', 'paspoort', 'voorwaarden', 'berichten', 'tekenen', 'meldingen', 'instellingen'],
    anna: ['help', 'startpunt', 'uitvragen', 'uitvraag', 'klussen', 'klus', 'agenda', 'paspoort', 'berichten', 'tekenen', 'instellingen', 'meldingen'],
  };
  window.PROEF_BUILT = BUILT;
  document.addEventListener('click', (e) => { const c = e.target.closest('dialog [data-close]'); if (c) c.closest('dialog').close(); });
  const built = (party, page) => (BUILT[party] || []).includes(page);
  const body = document.body;
  const base = body.dataset.page === 'index' ? '' : '../';
  const href = (party, page) => { const m = String(page).match(/^([^?#]*)(.*)$/); return `${base}${party}/${m[1]}.html${m[2]}`; };
  const party = body.dataset.party, page = body.dataset.page, me = PARTY[party];

  // The bar to switch parties, with the same page for the other party when it exists.
  const who = document.createElement('div');
  who.className = 'who';
  who.innerHTML = `<span>Proef · bekijk als</span>` +
    `<a href="${base}bezoeker/home.html" class="${party === 'bezoeker' ? 'on' : ''}">Bezoeker · site</a>` +
    Object.entries(PARTY).map(([k, p]) => `<a href="${href(k, built(k, page) ? page : 'startpunt')}" class="${k === party ? 'on' : ''}">${p.tab}</a>`).join('') +
    (party === 'bezoeker' ? (() => {
      const en = /-en$/.test(page), core = page.replace(/-en$/, ''), sfx = en ? '-en' : '';
      return `<span class="vers">Versie</span>` + [['home','Nu'],['home-A','A'],['home-B','B'],['home-C','C'],['home-D','D'],['home-E','E'],['home-F','F']].map(([f, t]) => `<a href="${base}bezoeker/${f}${f === 'home-F' ? '' : sfx}.html" class="${core === f ? 'on' : ''}">${t}</a>`).join('') +
        // F is er nog alleen in het Nederlands.
        (core === 'home-F' ? '' : `<span class="vers">Taal</span><a href="${base}bezoeker/${core}.html" class="${en ? '' : 'on'}">NL</a><a href="${base}bezoeker/${core}-en.html" class="${en ? 'on' : ''}">EN</a>`);
    })() : '') +
    `<div class="r"><a href="${base}index.html">Alle schermen</a><button type="button" id="notes">Notities: aan</button></div>`;
  body.prepend(who);
  const notesBtn = who.querySelector('#notes');
  const setNotes = (on) => { body.classList.toggle('notes-off', !on); notesBtn.textContent = `Notities: ${on ? 'aan' : 'uit'}`; localStorage.setItem('proef-notes', on ? '1' : '0'); };
  setNotes(localStorage.getItem('proef-notes') !== '0');
  notesBtn.addEventListener('click', () => setNotes(body.classList.contains('notes-off')));

  // A link to a screen that is not made yet says so, instead of opening an empty page.
  // Made before the party check, so the visitor pages have it too.
  const toast = document.createElement('div');
  toast.className = 'toast';
  body.append(toast);
  let timer;
  const say = (text) => { toast.textContent = text; toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), 2400); };
  window.proefSay = say;

  if (!me) return;

  // The sidebar.
  const side = document.getElementById('side');
  if (side) {
    const link = ([p, t, i, n]) => `<a href="${href(party, p)}" class="${p === page ? 'on' : ''} ${built(party, p) ? '' : 'later'}" data-page="${p}">${svg(i)}<span>${t}</span>${n ? `<span class="n">${n}</span>` : ''}</a>`;
    side.innerHTML =
      `<div class="org"><span class="mono">${me.mono}</span><div><b>${me.org}</b><small>${me.role}</small></div></div>` +
      `<div class="search">${svg('search', 14)}Zoeken<kbd>⌘K</kbd></div>` +
      me.menu.map(([g, items]) => `${g ? `<div class="grp">${g}</div>` : ''}<nav>${items.map(link).join('')}</nav>`).join('') +
      `<div class="spacer"></div><nav>${link(['help', 'Help', 'help'])}${link(['instellingen', 'Instellingen', 'settings'])}</nav>`;
  }

  // The who bar can wrap; the sidebar sits right below it.
  const setWho = () => document.documentElement.style.setProperty('--who-h', who.offsetHeight + 'px');
  setWho(); new ResizeObserver(setWho).observe(who);

  // The top bar: the page title, the bell for Meldingen and the account menu.
  const top = document.getElementById('top');
  if (top) {
    top.innerHTML = (side ? `<button type="button" class="sidebtn" id="sidebtn" aria-controls="side">${'<svg width="16" height="16" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg>'}</button>` : '') +
      `<span>${body.dataset.title || ''}</span><div class="r">` +
      `<a class="iconbtn" href="${href(party, 'meldingen')}" data-page="meldingen" title="Meldingen">${svg('bell', 15)}${me.bell ? `<span class="n">${me.bell}</span>` : ''}</a>` +
      `<div class="acct"><button type="button" class="avatar" id="acct">${me.av}</button>` +
      `<div class="popmenu" id="acctmenu"><div class="ph">${me.person}</div>` +
      `<button type="button" data-go="instellingen">Instellingen</button><button type="button" data-go="account">Account</button><hr>` +
      `<button type="button" data-go="uitloggen">Uitloggen</button></div></div></div>`;
    // The sidebar button: on a laptop it folds the sidebar to icons and back, on a phone it slides it in.
    const sb = document.getElementById('sidebtn');
    if (sb && side) {
      const phone = () => matchMedia('(max-width:960px)').matches;
      const back = document.createElement('div'); back.className = 'side-back'; document.body.appendChild(back);
      const label = () => { const mini = body.classList.contains('side-mini'), open = body.classList.contains('side-open');
        const t = phone() ? (open ? 'Menu sluiten' : 'Menu openen') : (mini ? 'Menu uitklappen' : 'Menu inklappen');
        sb.setAttribute('aria-label', t); sb.title = t; sb.setAttribute('aria-expanded', phone() ? String(open) : String(!mini));
        side.querySelectorAll('nav a').forEach(a => { if (!phone() && mini) a.title = a.querySelector('span')?.textContent || ''; else a.removeAttribute('title'); }); };
      if (localStorage.getItem('proef-side') === 'mini') body.classList.add('side-mini');
      const close = () => { body.classList.remove('side-open'); label(); };
      sb.addEventListener('click', () => {
        if (phone()) { body.classList.toggle('side-open'); if (body.classList.contains('side-open')) side.querySelector('nav a')?.focus(); }
        else { body.classList.toggle('side-mini'); localStorage.setItem('proef-side', body.classList.contains('side-mini') ? 'mini' : 'full'); }
        label();
      });
      back.addEventListener('click', () => { close(); sb.focus(); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('side-open')) { close(); sb.focus(); } });
      matchMedia('(max-width:960px)').addEventListener('change', () => { close(); });
      label();
    }
    // The bell opens a panel with the newest notifications. Alles gelezen and Alle meldingen at the bottom.
    const NI = {
      ask: ['var(--sky-bg)', 'var(--sky)', '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 11h6"/>'],
      plan: ['var(--brand-soft)', 'var(--brand)', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>'],
      sign: ['var(--lila-bg)', 'var(--lila)', '<path d="M4 20h4L19 9l-4-4L4 16z"/>'],
      msg: ['var(--sky-bg)', 'var(--sky)', '<path d="M4 5h16v11H8l-4 4z"/>'],
      clock: ['var(--sunken)', 'var(--ink)', '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'],
      net: ['var(--brand-soft)', 'var(--brand)', '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/>'],
      crew: ['var(--lila-bg)', 'var(--lila)', '<circle cx="12" cy="8" r="3"/><path d="M6 20a6 6 0 0 1 12 0"/>'],
    };
    const NOTES = {
      bedrijf: [['msg', 'Nieuw in de chat van Festival Zuid.', '2 berichten van Jeroen Kok en Anna Bakker', '11:48', 'project-chat', 1], ['ask', 'Alexandra Vlad gaf 4 namen voor de uitvraag.', 'Festival Zuid', '10:15', 'project-uitvragen', 0], ['clock', 'De ja van Mark Jansen vervalt over twee dagen.', 'Festival Zuid', '09:30', 'project-inplannen', 0], ['ask', 'Lotte Licht vraagt andere voorwaarden voor de uitvraag.', 'Festival Zuid', '09:10', 'project-uitvragen', 1], ['sign', 'Vlad Crew vraagt je handtekening voor een opdrachtbevestiging.', 'Andre Rieu · gisteren', '16:20', 'tekenen', 0]],
      sven: [['plan', 'Meers EventSupport vraagt of je op wo 13 jan wilt wisselen naar Theater Tour.', 'Andre Rieu', '09:18', 'klus', 0], ['sign', 'Meers EventSupport vraagt je handtekening voor een opdrachtbevestiging.', 'Andre Rieu', '08:40', 'tekenen', 0], ['sign', 'Licht & Co vraagt je handtekening voor een vaste afspraak.', 'Weekend en festivals', '08:10', 'tekenen', 1], ['msg', 'Nieuw in de chat van Andre Rieu.', '3 berichten', '07:55', 'berichten', 1], ['ask', 'Podium Oost vraagt of je kunt op do 14 en vr 15 jan.', 'Bouwbeurs Utrecht · gisteren', '18:02', 'uitvraag', 1]],
      alexandra: [['crew', 'Ruben Jansen schreef in de groep van Andre Rieu.', 'Vlad Crew bij Andre Rieu', '09:50', 'berichten', 0], ['crew', 'Tom Smit stuurde je een bericht.', 'Je mensen', '09:20', 'berichten', 0], ['sign', 'Meers EventSupport vraagt je handtekening voor een opdrachtbevestiging.', 'Andre Rieu · 3 mensen', '08:40', 'tekenen', 0], ['plan', 'Meers EventSupport veranderde de tijden van wo 13 jan.', 'Andre Rieu · geef het door aan je mensen', '08:22', 'klus', 0], ['msg', 'Nieuw in de chat van Andre Rieu.', '3 berichten', '07:55', 'berichten', 1]],
      anna: [['ask', 'Joost van Dam vraagt of je kunt op Winterconcert.', 'Licht & Klank · za 30 jan · antwoord graag voor vr 8 jan', '11:05', 'uitvraag?u=wc', 0],
        ['ask', 'Alexandra Vlad vraagt of je kunt op Lowlands Opbouw.', 'di 2 tot do 4 feb · antwoord graag voor wo 6 jan', '10:30', 'uitvraag', 0],
        ['msg', 'Alexandra Vlad stuurde je een bericht.', 'Berichten', '08:35', 'berichten', 1],
        ['sign', 'Alexandra Vlad stuurde je de RI&E van Festival Zuid.', 'Te ondertekenen', '08:20', 'tekenen', 1],
        ['clock', 'Alexandra Vlad vraagt je VCA voor Festival Zuid.', 'Paspoort', '08:15', 'paspoort', 1],
      ],
    };
    const notes = NOTES[party] || [];
    const bellA = top.querySelector('.iconbtn[data-page="meldingen"]');
    const bellWrap = document.createElement('div'); bellWrap.className = 'bellw';
    bellA.replaceWith(bellWrap);
    const bellB = document.createElement('button'); bellB.type = 'button'; bellB.className = 'iconbtn'; bellB.title = 'Meldingen'; bellB.setAttribute('aria-label', 'Meldingen');
    bellB.innerHTML = bellA.innerHTML; bellWrap.appendChild(bellB);
    const panel = document.createElement('div'); panel.className = 'popmenu notep'; bellWrap.appendChild(panel);
    function drawNotes() {
      const un = notes.filter((n) => !n[5]).length;
      let n = bellB.querySelector('.n'); if (!n) { n = document.createElement('span'); n.className = 'n'; bellB.appendChild(n); }
      n.textContent = un; n.hidden = !un;
      panel.innerHTML = `<div class="nph"><b>Meldingen</b><span>${un ? (un === 1 ? '1 ongelezen' : un + ' ongelezen') : 'Alles gelezen'}</span></div>` +
        (notes.length ? notes.map((x) => { const c = NI[x[0]]; return `<a class="npi${x[5] ? ' read' : ''}" href="${href(party, x[4])}" data-page="${x[4].split(/[?#]/)[0]}"><span class="sic" style="background:${c[0]};color:${c[1]}"><svg viewBox="0 0 24 24">${c[2]}</svg></span><span class="b"><span class="t">${x[1]}</span><span class="m">${x[2]} · ${x[3]}</span></span><span class="ud"></span></a>`; }).join('') : '<div class="npe">Geen meldingen.</div>') +
        `<div class="npf">${un ? '<button type="button" class="linkbtn" id="npread">Alles gelezen</button>' : '<span></span>'}<a href="${href(party, 'meldingen')}" data-page="meldingen">Alle meldingen</a></div>`;
      const r = panel.querySelector('#npread');
      if (r) r.addEventListener('click', (e) => { e.stopPropagation(); notes.forEach((x) => { x[5] = 1; }); drawNotes(); });
    }
    drawNotes();
    panel.addEventListener('click', (e) => e.stopPropagation());
    bellB.addEventListener('click', (e) => { e.stopPropagation(); menu.classList.remove('on'); panel.style.top = innerWidth <= 700 ? (bellB.getBoundingClientRect().bottom + 8) + 'px' : ''; panel.classList.toggle('on'); });
    document.addEventListener('click', () => panel.classList.remove('on'));
    const menu = top.querySelector('#acctmenu');
    top.querySelector('#acct').addEventListener('click', () => panel.classList.remove('on'));
    top.querySelector('#acct').addEventListener('click', (e) => { e.stopPropagation(); menu.classList.toggle('on'); });
    document.addEventListener('click', () => menu.classList.remove('on'));
    menu.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { const g = b.dataset.go;
      if (g === 'account') location.href = href(party, 'instellingen') + '#account';
      else if (g === 'uitloggen') location.href = base + 'bezoeker/home-E.html';
      else go(g); }));
  }

  // The head of a project, the same on every tab: <div id="phead" data-tab="opzet"></div>.
  const ph = document.getElementById('phead');
  if (ph) {
    const tabs = [['opzet', 'Opzet'], ['uitvragen', 'Uitvragen'], ['inplannen', 'Inplannen', 6], ['dossiers', 'Dossiers', 2], null, ['kosten', 'Kosten'], ['chat', 'Chat', 2], ['historie', 'Historie']];
    ph.innerHTML =
      `<div class="top-crumb"><a href="${href(party, 'projecten')}" data-page="projecten">Projecten</a> / <b>Festival Zuid</b></div>` +
      `<div class="phead"><span class="pmono">FZ</span><div><h1>Festival Zuid</h1><div class="sub">vr 15 tot zo 17 jan 2027 · Park Zuid, Eindhoven · FZ-2027</div></div>` +
      `<div class="r"><span class="pill p-lila">Optie</span><span class="tip r" tabindex="0" data-help="stand-project">?<span class="tipbox">Je opdrachtgever heeft dit project nog niet bevestigd. Je kunt al uitvragen en voorlopig inplannen. De planning bevestigen kan als je opdrachtgever ja heeft gezegd.</span></span>` +
      `<div class="dd"><button type="button" class="btn sm" id="pmore">Meer</button><div class="popmenu" id="pmoremenu"><button type="button" data-a="edit">Project bewerken</button><button type="button" data-a="dup">Dupliceren</button><hr><button type="button" class="danger" data-a="del">Project verwijderen</button></div></div></div></div>` +
      `<nav class="tabs ptabs">${tabs.map((t) => t ? `<a href="${href(party, 'project-' + t[0])}" data-page="project-${t[0]}" class="${t[0] === ph.dataset.tab ? 'on' : ''}">${t[1]}${t[2] ? `<span class="cnt">${t[2]}</span>` : ''}</a>` : '<span class="sep"></span>').join('')}</nav>`;
    const more = ph.querySelector('#pmoremenu');
    ph.querySelector('#pmore').addEventListener('click', (e) => { e.stopPropagation(); more.classList.toggle('on'); });
    const pdlg = document.createElement('div');
    pdlg.innerHTML =
      `<dialog id="dlg-dup" style="width:min(500px,92vw)"><div class="dh">Festival Zuid dupliceren</div><div class="db">` +
      `<p>Je krijgt een nieuw project met dezelfde rollen, shifts, documenten en projectleider. Wie je vroeg en wie er staat, gaan niet mee.</p>` +
      `<label class="field"><span>Naam</span><input type="text" id="dup-name" value="Festival Zuid 2028"></label>` +
      `<label class="field"><span>Eerste dag</span><input type="date" id="dup-day" value="2028-01-14"></label>` +
      `<p class="dup-sh" id="dup-sh">De dagen schuiven mee: vr 14 tot zo 16 jan 2028.</p>` +
      `<div class="opt"><input type="checkbox" id="dup-docs" checked><label for="dup-docs">Ook de documenten meenemen</label></div>` +
      `<div class="opt"><input type="checkbox" id="dup-ask"><label for="dup-ask">Dezelfde mensen klaarzetten in Uitvragen</label><span class="tip r" tabindex="0" data-help="uitvraag-versturen">?<span class="tipbox">Ze krijgen nog niets. Ze staan klaar, en jij verstuurt de uitvraag als het project er is.</span></span></div>` +
      `</div><div class="df"><button class="btn" type="button" data-close>Annuleren</button><button class="btn primary" type="button" id="dup-ok">Dupliceren</button></div></dialog>` +
      `<dialog id="dlg-del" style="width:min(500px,92vw)"><div class="dh">Festival Zuid verwijderen</div><div class="db">` +
      `<p>Wat wil je verwijderen?</p>` +
      `<label class="opt"><input type="radio" name="del" value="p" checked><span><b>Alleen het project</b><br><span class="pdm">Dossiers en getekende documenten blijven staan bij Dossiers.</span></span></label>` +
      `<label class="opt"><input type="radio" name="del" value="a"><span><b>Het project en alles wat eraan hangt</b><br><span class="pdm">Ook de 3 dossiers, de chat en de documenten. Dit kan alleen in de pilot.</span></span></label>` +
      `<p class="del-note">Iedereen die gevraagd is of op een plek staat, krijgt bericht dat het project niet doorgaat.</p>` +
      `<label class="field"><span>Typ <b>Festival Zuid</b> om te bevestigen</span><input type="text" id="del-name" autocomplete="off"></label>` +
      `</div><div class="df"><button class="btn" type="button" data-close>Annuleren</button><button class="btn danger" type="button" id="del-ok" disabled>Verwijderen</button></div></dialog>`;
    document.body.appendChild(pdlg);
    const dup = document.getElementById('dlg-dup'), del = document.getElementById('dlg-del');
    const D = ['zo','ma','di','wo','do','vr','za'], M = ['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
    document.getElementById('dup-day').addEventListener('input', (e) => { const d = new Date(e.target.value + 'T12:00'); if (isNaN(d)) return; const z = new Date(d); z.setDate(d.getDate() + 2);
      document.getElementById('dup-sh').textContent = `De dagen schuiven mee: ${D[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]} tot ${D[z.getDay()]} ${z.getDate()} ${M[z.getMonth()]} ${z.getFullYear()}.`; });
    document.getElementById('dup-ok').addEventListener('click', () => { dup.close(); say(`${document.getElementById('dup-name').value || 'Het project'} staat bij Projecten, in Optie.`); });
    const dn = document.getElementById('del-name');
    dn.addEventListener('input', () => { document.getElementById('del-ok').disabled = dn.value.trim().toLowerCase() !== 'festival zuid'; });
    document.getElementById('del-ok').addEventListener('click', () => { const all = del.querySelector('input[name=del]:checked').value === 'a'; del.close(); say(all ? 'Festival Zuid en alles wat eraan hing is verwijderd.' : 'Festival Zuid is verwijderd. De dossiers staan nog bij Dossiers.'); setTimeout(() => { location.href = href(party, 'projecten'); }, 1400); });
    more.addEventListener('click', (e) => { e.stopPropagation(); more.classList.remove('on'); const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'edit') location.href = href(party, 'project-bewerken');
      else if (b.dataset.a === 'dup') dup.showModal();
      else if (b.dataset.a === 'del') { dn.value = ''; document.getElementById('del-ok').disabled = true; del.showModal(); } });
    document.addEventListener('click', () => more.classList.remove('on'));
  }

  // A choice (select.sel) becomes a button with a menu, like the account menu. The page never shifts:
  // the menu floats over what is below it.
  const chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  const makeDropdown = (sel) => {
    if (sel.hidden) return;
    const dd = document.createElement('div');
    dd.className = 'dd';
    let options = [...sel.options].map((o) => o.textContent);
    let chosen = sel.selectedIndex;
    const draw = () => {
      dd.innerHTML = `<button type="button" class="btn sm dd-btn"${sel.disabled ? ' disabled' : ''}><span>${options[chosen]}</span>${chevron}</button>` +
        `<div class="popmenu">${options.map((o, i) => `<button type="button" data-i="${i}" class="${i === chosen ? 'on' : ''}">${o}</button>`).join('')}</div>`;
    };
    draw();
    dd.addEventListener('click', (e) => {
      e.stopPropagation();
      if (sel.disabled) return;
      const pick = e.target.closest('[data-i]');
      if (pick) { chosen = +pick.dataset.i; draw(); dd.classList.remove('open'); sel.selectedIndex = chosen; sel.dispatchEvent(new Event('change')); return; }
      if (e.target.closest('.dd-btn')) {
        const open = !dd.classList.contains('open');
        document.querySelectorAll('.dd.open').forEach((x) => { x.classList.remove('open'); x.querySelector('.popmenu').classList.remove('on'); });
        dd.classList.toggle('open', open);
        dd.querySelector('.popmenu').classList.toggle('on', open);
      }
    });
    // The select stays, hidden, so a page can read its value and listen to change. 'sync' redraws after the page sets it.
    sel.hidden = true;
    sel.before(dd);
    sel.addEventListener('sync', () => { options = [...sel.options].map((o) => o.textContent); chosen = sel.selectedIndex; draw(); });
  };
  document.querySelectorAll('select.sel').forEach(makeDropdown);
  // A page that draws a choice later calls this for it.
  window.proefDropdowns = (root) => (root || document).querySelectorAll('select.sel').forEach(makeDropdown);
  document.addEventListener('click', () => document.querySelectorAll('.dd.open').forEach((x) => { x.classList.remove('open'); x.querySelector('.popmenu').classList.remove('on'); }));

  // A ? near the right edge opens its explanation to the left, so it never runs off the screen.
  const flipTips = () => document.querySelectorAll('.tip').forEach((tip) => {
    tip.classList.toggle('flip', tip.getBoundingClientRect().right + 150 > document.documentElement.clientWidth);
  });
  flipTips();
  addEventListener('resize', flipTips);

  // A ? with data-help="<artikel>" gets a link to that Help article under its explanation.
  // A click keeps the explanation open, so the link can be clicked; Esc or a click elsewhere closes it.
  const helpTips = (root) => (root || document).querySelectorAll('.tip[data-help]').forEach((tip) => {
    const box = tip.querySelector('.tipbox');
    if (!box || box.querySelector('.tiphelp')) return;
    box.insertAdjacentHTML('beforeend', `<a class="tiphelp" href="${base}${party}/help.html#a=${tip.dataset.help}">Meer in Help ›</a>`);
  });
  helpTips();
  window.proefTips = (root) => { helpTips(root); flipTips(); };
  const closeTips = (keep) => document.querySelectorAll('.tip.open').forEach((t) => { if (t !== keep) t.classList.remove('open'); });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.tipbox')) return;
    const tip = e.target.closest('.tip');
    closeTips(tip);
    if (tip) { e.preventDefault(); e.stopPropagation(); tip.classList.toggle('open'); }
  }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTips(); });

  // On a narrow screen the project tabs scroll sideways: keep the tab you are on in view.
  document.querySelectorAll('.ptabs a.on').forEach((a) => {
    const nav = a.parentElement;
    if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
  });

  const go = (p) => { if (built(party, p)) location.href = href(party, p); else say('Dit scherm maken we nog.'); };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-page]');
    if (!a) return;
    const target = a.dataset.party || party;
    if (!built(target, a.dataset.page)) { e.preventDefault(); say('Dit scherm maken we nog.'); }
    else if (a.dataset.party) { e.preventDefault(); location.href = href(target, a.dataset.page); }
  });
})();
