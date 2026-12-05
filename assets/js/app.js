/* =========================================================
   PUBLIDREAM · avvio, navigazione, scorciatoie
   ========================================================= */
(function () {
  'use strict';
  const PD = window.PD;
  const esc = PD.esc;
  const A = PD.actions;

  PD.PAGES = [
    { id: 'calendario', title: 'Calendario', icon: 'calendar', sec: 'Principale', sub: 'Promemoria, affissioni, scadenze e campagne' },
    { id: 'impianti', title: 'Impianti', icon: 'billboard', sub: 'Catalogo impianti e disponibilità' },
    { id: 'preventivo', title: 'Preventivo', icon: 'file', sub: 'Scegli gli impianti e prepara il preventivo' },
    { id: 'occupazioni', title: 'Occupazioni', icon: 'gantt', sub: 'Chi occupa cosa, da quando e fino a quando' },
    { id: 'lavori', title: 'Affissioni & lavori', icon: 'brush', sec: 'Operativo', sub: 'Affissioni, defissioni e lavori esterni' },
    { id: 'mezzi', title: 'Mezzi & targhe', icon: 'truck', sub: 'Carrelli e vele: revisioni, bolli, scadenze' },
    { id: 'assicurazioni', title: 'Assicurazioni', icon: 'shield', sub: 'Polizze e rinnovi' },
    { id: 'obiettivi', title: 'Obiettivi', icon: 'target', sec: 'Crescita', sub: 'Obiettivi annui e generali' },
    { id: 'clienti', title: 'Clienti', icon: 'users', sub: 'Anagrafica e storico campagne' },
    { id: 'impostazioni', title: 'Impostazioni', icon: 'settings', sec: 'Sistema', sub: 'Azienda, listino, avvisi, cloud e backup' }
  ];

  const route = () => {
    const h = location.hash.replace(/^#\/?/, '');
    const [id, qs] = h.split('?');
    const page = PD.PAGES.find((p) => p.id === id) ? id : 'calendario';
    return { page, params: new URLSearchParams(qs || '') };
  };

  function badges() {
    const t = PD.today();
    const late = PD.S.lavori.filter((l) => l.stato !== 'fatto' && l.data && l.data < t).length;
    const assB = PD.S.assicurazioni.filter((a) => a.scadenza && PD.diff(t, a.scadenza) <= 30).length;
    const mezB = PD.S.mezzi.reduce((n, m) => n + [m.revisione, m.bollo, ...(m.altre || []).map((x) => x.data)].filter((d) => d && PD.diff(t, d) <= 30).length, 0);
    return { lavori: late, assicurazioni: assB, mezzi: mezB, preventivo: PD.S.bozza && PD.S.bozza.righe.length && PD.S.bozza.stato === 'bozza' ? PD.S.bozza.righe.length : 0 };
  }

  PD.renderChrome = () => {
    const { page } = route();
    const b = badges();
    let sec = '';
    document.getElementById('nav').innerHTML = PD.PAGES.map((p) => {
      let h = '';
      if (p.sec && p.sec !== sec) { sec = p.sec; h += `<div class="nav-sec">${p.sec}</div>`; }
      const n = b[p.id];
      return h + `<a href="#/${p.id}" class="${p.id === page ? 'active' : ''}">${PD.icon(p.icon)}<span>${p.title}</span>${n ? `<span class="nav-badge" ${p.id === 'preventivo' ? 'style="background:rgba(34,211,238,.18);color:#67e8f9"' : ''}>${n}</span>` : ''}</a>`;
    }).join('');
    const bottom = ['calendario', 'impianti', 'preventivo', 'occupazioni'];
    document.getElementById('bottomNav').innerHTML = bottom.map((id) => { const p = PD.PAGES.find((x) => x.id === id); return `<a href="#/${id}" class="${id === page ? 'active' : ''}">${PD.icon(p.icon)}<span>${id === 'lavori' ? 'Lavori' : p.title}</span></a>`; }).join('') + `<a href="#" data-more class="${bottom.includes(page) ? '' : 'active'}">${PD.icon('menu')}<span>Altro</span></a>`;
    document.querySelector('[data-more]').onclick = (e) => { e.preventDefault(); openSidebar(); };
    const Z = PD.S.azienda;
    document.getElementById('userName').textContent = Z.titolare || Z.nome;
    document.getElementById('userRole').textContent = `${Z.ruolo || 'Titolare'} · ${Z.nome}`;
    document.getElementById('userAvatar').textContent = PD.initials(Z.titolare || Z.nome);
    const a = PD.avvisi();
    const bc = document.getElementById('bellCount');
    bc.hidden = !a.urgenti; bc.textContent = a.urgenti > 99 ? '99+' : a.urgenti;
    document.getElementById('themeBtn').innerHTML = PD.icon(document.documentElement.dataset.theme === 'light' ? 'moon' : 'sun');
  };

  let lastPage = null;
  PD.render = () => {
    const { page, params } = route();
    const view = document.getElementById('view');
    const meta = PD.PAGES.find((p) => p.id === page);
    const keepScroll = lastPage === page ? view.scrollTop : 0;
    PD._evReg = [];
    document.getElementById('pageTitle').textContent = meta.title;
    document.getElementById('pageSub').textContent = page === 'impianti' ? `${PD.S.impianti.length} impianti in ${PD.comuni().length} comuni` : meta.sub;
    document.title = `${meta.title} · ${PD.S.azienda.nome}`;
    try { PD.pages[page].render(view, params); }
    catch (e) { console.error(e); view.innerHTML = `<div class="card empty">${PD.icon('alert')}Si è verificato un errore nella pagina. <br><small class="muted">${esc(e.message)}</small></div>`; }
    if (lastPage === page) { view.scrollTop = keepScroll; PD.$$('.view > *').forEach((el) => (el.style.animation = 'none')); }
    else view.scrollTop = 0;
    lastPage = page;
    PD.renderChrome();
  };

  /* ---------------- sidebar mobile ---------------- */
  const sb = document.getElementById('sidebar'), scrim = document.getElementById('scrim');
  const openSidebar = () => { sb.classList.add('open'); scrim.classList.add('show'); };
  const closeSidebar = () => { sb.classList.remove('open'); scrim.classList.remove('show'); };
  document.getElementById('menuBtn').innerHTML = PD.icon('menu');
  document.getElementById('menuBtn').onclick = openSidebar;
  scrim.onclick = closeSidebar;
  sb.addEventListener('click', (e) => { if (e.target.closest('a')) closeSidebar(); });

  /* ---------------- barra in alto ---------------- */
  document.querySelector('.ico-search').outerHTML = PD.icon('search').replace('<svg', '<svg width="17" height="17"');
  document.querySelector('.ico-plus').outerHTML = PD.icon('plus');
  document.getElementById('searchBtn').onclick = PD.openPalette;
  const bell = document.getElementById('bellBtn');
  bell.insertAdjacentHTML('afterbegin', PD.icon('bell'));
  bell.onclick = () => A.apriAvvisi();
  const qm = document.getElementById('quickMenu');
  const QUICK = [
    ['bell', 'Promemoria', 'nel calendario', () => A.nuovoPromemoria()],
    ['brush', 'Affissione / lavoro esterno', 'pianifica un\'attività', () => A.nuovoLavoro()],
    ['gantt', 'Cambia occupazione', 'impianti a un cliente per X giorni', () => A.nuovaOccupazione()],
    ['file', 'Preventivo', 'scegli impianti e prezzi', () => (location.hash = '#/preventivo')],
    ['shield', 'Polizza assicurativa', 'con scadenza e avviso', () => A.apriAssicurazione(null)],
    ['user', 'Cliente', 'nuova anagrafica', () => A.apriCliente(null)],
    ['target', 'Obiettivo', 'annuo o generale', () => A.apriObiettivo(null)]
  ];
  qm.innerHTML = QUICK.map(([i, t, s], k) => `<button data-qk="${k}">${PD.icon(i)}<span><b style="font-weight:600">${t}</b><small>${s}</small></span></button>`).join('');
  document.getElementById('quickBtn').onclick = (e) => { e.stopPropagation(); qm.hidden = !qm.hidden; };
  PD.$$('[data-qk]', qm).forEach((b) => (b.onclick = () => { qm.hidden = true; QUICK[+b.dataset.qk][3](); }));
  document.addEventListener('click', (e) => { if (!qm.hidden && !e.target.closest('.quick-wrap')) qm.hidden = true; });

  /* ---------------- tema ---------------- */
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; document.querySelector('meta[name="theme-color"]').content = t === 'light' ? '#eef2fa' : '#060912'; };
  applyTheme(PD.S.impostazioni.tema || 'dark');
  document.getElementById('themeBtn').onclick = () => {
    const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(t); PD.S.impostazioni.tema = t; PD.save({ silent: true }); PD.renderChrome();
  };

  /* ---------------- scorciatoie ---------------- */
  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); PD.openPalette(); return; }
    if (e.key === 'Escape') { if (PD.closeTop()) e.preventDefault(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); PD.openPalette(); }
    else if (e.key === 'n' || e.key === 'N') { e.preventDefault(); qm.hidden = false; }
  });

  /* ---------------- blocco PIN ---------------- */
  function lockScreen() {
    return new Promise((resolve) => {
      const root = document.getElementById('lock-root');
      root.innerHTML = `<div class="lock"><div class="lock-box"><img src="img/logo.svg" alt=""><h2 class="grad-text" style="letter-spacing:.14em">${esc(PD.S.azienda.nome.toUpperCase())}</h2><p class="muted" style="margin:0">Inserisci il PIN per accedere</p><input class="input" type="password" inputmode="numeric" maxlength="8" autofocus><button class="btn btn-primary" style="width:100%">Entra</button></div></div>`;
      const box = root.querySelector('.lock-box'), inp = root.querySelector('input');
      const go = async () => {
        if ((await PD.sha(inp.value)) === PD.S.impostazioni.pinHash) { sessionStorage.setItem('pd_unlocked', '1'); root.innerHTML = ''; resolve(); }
        else { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); inp.value = ''; }
      };
      root.querySelector('button').onclick = go;
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
      setTimeout(() => inp.focus(), 50);
    });
  }

  /* ---------------- avvio ---------------- */
  async function start() {
    if (PD.S.impostazioni.pinHash && !sessionStorage.getItem('pd_unlocked')) await lockScreen();
    PD.render();
    window.addEventListener('hashchange', () => { PD.closeDrawer(); PD.render(); });
    PD.onSave(() => PD.renderChrome());
    if (PD.avv.cloudAttivo()) PD.avv.pull(false);
    else PD.avv.setSync('', 'Salvato su questo dispositivo');
    setTimeout(() => PD.avv.notificaBrowser(false), 1500);
    // promemoria backup se non c'è il cloud
    const hasData = PD.S.occupazioni.length + PD.S.preventivi.length + PD.S.lavori.length > 5;
    const last = localStorage.getItem('pd_last_backup');
    if (hasData && !PD.avv.cloudAttivo() && (!last || PD.diff(last, PD.today()) > 14) && !sessionStorage.getItem('pd_bk_hint')) {
      sessionStorage.setItem('pd_bk_hint', '1');
      setTimeout(() => PD.toast('I dati sono solo su questo dispositivo: scarica un backup', 'info', { label: 'Backup', fn: PD.avv.backup }), 2500);
    }
    // se il gestionale resta aperto oltre la mezzanotte, aggiorna date e avvisi
    let day = PD.today();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (PD.today() !== day) { day = PD.today(); PD.ui.cal.sel = day; PD.render(); PD.avv.notificaBrowser(false); }
      if (PD.avv.cloudAttivo()) PD.avv.pull(false);
    });
  }
  start();
})();
