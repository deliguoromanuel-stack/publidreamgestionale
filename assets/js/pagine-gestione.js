/* =========================================================
   PUBLIDREAM · Affissioni & lavori, Mezzi, Assicurazioni,
   Obiettivi, Clienti, Impostazioni
   ========================================================= */
(function () {
  'use strict';
  const PD = window.PD;
  const esc = PD.esc;
  const A = PD.actions;
  const S = () => PD.S;

  /* =====================================================
     AFFISSIONI & LAVORI ESTERNI
     ===================================================== */
  const TIPI = { 'Affissione': '#a78bfa', 'Defissione': '#c084fc', 'Lavoro esterno': '#f5a524', 'Montaggio': '#22d3ee', 'Smontaggio': '#f0509b', 'Manutenzione': '#94a3b8', 'Sopralluogo': '#4f8cff', 'Altro': '#64748b' };
  const COLONNE = [['da fare', 'Da fare', 'warn'], ['in corso', 'In corso', 'info'], ['fatto', 'Fatto', 'ok']];
  PD.ui.lav = PD.ui.lav || { q: '', tipo: '', periodo: 'tutti', fattiTutti: false };

  A.nuovoLavoro = (preset = {}) => A.apriLavoro(null, preset);
  A.apriLavoro = (id, preset = {}) => {
    const l = id ? S().lavori.find((x) => x.id === id) : null;
    const v = l ? { ...l, cliente: PD.clienteNome(l.clienteId, l.cliente) } : { tipo: 'Affissione', data: PD.today(), stato: 'da fare', ...preset };
    const multi = (v.impianti || []).length > 1;
    PD.modal({
      title: l ? 'Modifica attività' : 'Nuova affissione / lavoro', icon: 'brush',
      body: PD.fields([
        { k: 'tipo', l: 'Tipo', t: 'select', w: 'third', o: Object.keys(TIPI) },
        { k: 'data', l: 'Data', t: 'date', w: 'third', req: true },
        { k: 'ora', l: 'Ora', t: 'time', w: 'third' },
        { k: 'titolo', l: 'Descrizione', ph: 'Es. Affissione campagna Natale, cambio telo vela…', af: true },
        multi ? { t: 'html', html: `<span class="small muted">Impianti</span><div class="chips">${v.impianti.map((i) => { const imp = PD.imp(i); return imp ? `<span class="tag">#${imp.num} ${esc(imp.comune)}</span>` : ''; }).join('')}</div>` }
          : { k: 'impiantoId', l: 'Impianto (facoltativo)', t: 'select', w: 'half', html: PD.impOpts(v.impiantoId) },
        { k: 'luogo', l: 'Luogo (per lavori esterni)', w: multi ? '' : 'half', ph: 'Indirizzo / località' },
        { k: 'cliente', l: 'Cliente', w: 'half', list: 'dl-clienti' },
        { k: 'operatore', l: 'Squadra / operatore', w: 'half', ph: 'Chi lo fa' },
        { k: 'stato', l: 'Stato', t: 'select', w: 'half', o: COLONNE.map((c) => [c[0], c[1]]) },
        { k: 'costo', l: 'Costo / ricavo (€)', t: 'number', step: '0.01', w: 'half' },
        { k: 'note', l: 'Note', t: 'textarea', rows: 2 }
      ], v) + PD.clientiDatalist(),
      foot: `${l ? `<button class="btn btn-danger" data-del>${PD.icon('trash')}Elimina</button><button class="btn btn-wa btn-sm" data-wa>${PD.icon('whatsapp')}</button>` : ''}<span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Salva</button>`,
      onMount: (m, api) => {
        m.querySelector('[data-x]').onclick = api.close;
        m.querySelector('[data-ok]').onclick = () => {
          const f = PD.readFields(m);
          if (!f.data) { PD.toast('Inserisci la data', 'err'); return; }
          const c = f.cliente ? PD.ensureCliente(f.cliente) : null;
          const rec = { ...f, clienteId: c ? c.id : '', cliente: c ? c.nome : '' };
          if (l) Object.assign(l, rec);
          else S().lavori.push({ id: PD.uid(), impianti: preset.impianti || (f.impiantoId ? [f.impiantoId] : []), ...rec });
          PD.save(); api.close(); PD.toast('Attività salvata'); PD.render();
        };
        const del = m.querySelector('[data-del]');
        if (del) del.onclick = async () => { if (!(await PD.confirm({ title: 'Eliminare l\'attività?', ok: 'Elimina', danger: true }))) return; S().lavori = S().lavori.filter((x) => x.id !== l.id); PD.save(); api.close(); PD.render(); };
        const wa = m.querySelector('[data-wa]');
        if (wa) wa.onclick = () => PD.avv.open(PD.avv.waLink(testoLavoro(l), S().impostazioni.waNumero));
      }
    });
  };
  function impiantiLavoro(l) {
    const ids = (l.impianti && l.impianti.length ? l.impianti : l.impiantoId ? [l.impiantoId] : []);
    return ids.map((id) => PD.imp(id)).filter(Boolean);
  }
  function testoLavoro(l) {
    const imps = impiantiLavoro(l);
    return [`🛠️ *${l.tipo}* — ${PD.fd(l.data, 'long')}${l.ora ? ' ore ' + l.ora : ''}`, l.titolo || '', imps.length ? 'Impianti:\n' + imps.map((i) => `• #${i.num} ${i.comune} — ${i.localita} (${i.formato} ${i.lato})`).join('\n') : '', l.luogo ? '📍 ' + l.luogo : '', l.operatore ? '👷 ' + l.operatore : '', l.note || ''].filter(Boolean).join('\n');
  }

  PD.pages.lavori = {
    render(view) {
      const u = PD.ui.lav, t = PD.today();
      const toks = PD.norm(u.q).trim().split(/\s+/).filter(Boolean);
      let list = S().lavori.filter((l) => {
        if (u.tipo && l.tipo !== u.tipo) return false;
        if (u.periodo === 'settimana' && !(l.data >= PD.add(t, -PD.dow(t)) && l.data <= PD.add(t, 6 - PD.dow(t)))) return false;
        if (u.periodo === 'mese' && l.data.slice(0, 7) !== t.slice(0, 7)) return false;
        if (u.periodo === 'ritardo' && !(l.data < t && l.stato !== 'fatto')) return false;
        if (toks.length) { const h = PD.norm(`${l.tipo} ${l.titolo} ${l.luogo} ${l.operatore} ${PD.clienteNome(l.clienteId, l.cliente)} ${impiantiLavoro(l).map((i) => '#' + i.num + ' ' + i.comune).join(' ')}`); if (!toks.every((x) => h.includes(x))) return false; }
        return true;
      });
      const late = S().lavori.filter((l) => l.data < t && l.stato !== 'fatto').length;
      view.innerHTML = `
        <div class="toolbar">
          <div class="search-box">${PD.icon('search')}<input class="input" data-q value="${esc(u.q)}" placeholder="Cerca attività, impianto, cliente, squadra…"></div>
          <select class="select" data-tipo style="width:auto"><option value="">Tutti i tipi</option>${PD.opts(Object.keys(TIPI), u.tipo)}</select>
          <div class="seg">${[['tutti', 'Tutti'], ['settimana', 'Settimana'], ['mese', 'Mese'], ['ritardo', `In ritardo${late ? ' · ' + late : ''}`]].map(([k, l]) => `<button data-per="${k}" class="${u.periodo === k ? 'on' : ''}">${l}</button>`).join('')}</div>
          <span class="spacer"></span>
          <button class="btn btn-primary" data-new>${PD.icon('plus')}Nuova attività</button>
        </div>
        <div class="kanban">${COLONNE.map(([k, l, cls]) => {
          let items = list.filter((x) => (x.stato || 'da fare') === k);
          items.sort((a, b) => (k === 'fatto' ? b.data.localeCompare(a.data) : a.data.localeCompare(b.data) || (a.ora || '').localeCompare(b.ora || '')));
          const tot = items.length;
          if (k === 'fatto' && !u.fattiTutti) items = items.slice(0, 15);
          return `<div class="card k-col" data-col="${k}"><div class="k-col-head"><span class="pill ${cls} nodot" style="height:10px;width:10px;padding:0;border-radius:50%;background:currentColor"></span><h3>${l}</h3><span class="count">${tot}</span></div>
            <div class="k-list">${items.map((x) => {
              const imps = impiantiLavoro(x); const isLate = x.data < t && k !== 'fatto';
              return `<div class="k-card ${isLate ? 'late' : ''}" draggable="true" data-lav="${x.id}" style="--c:${TIPI[x.tipo] || '#64748b'}">
                <div class="row" style="justify-content:space-between"><span class="tag" style="color:${TIPI[x.tipo] || 'inherit'}">${esc(x.tipo)}</span><span class="pill ${isLate ? 'bad' : x.data === t ? 'info' : 'muted'} nodot">${PD.fd(x.data, 'dm')} · ${PD.rel(x.data)}</span></div>
                <h4>${esc(x.titolo || (imps[0] ? `#${imps[0].num} ${imps[0].comune}` : x.tipo))}</h4>
                <div class="meta">${imps.length ? `<span>${PD.icon('billboard')}${imps.length > 3 ? imps.length + ' impianti' : imps.map((i) => '#' + i.num + ' ' + esc(i.comune)).join(', ')}</span>` : ''}${x.luogo ? `<span>${PD.icon('pin')}${esc(x.luogo)}</span>` : ''}${PD.clienteNome(x.clienteId, x.cliente) ? `<span>${PD.icon('user')}${esc(PD.clienteNome(x.clienteId, x.cliente))}</span>` : ''}${x.operatore ? `<span>${PD.icon('users')}${esc(x.operatore)}</span>` : ''}${x.ora ? `<span>${PD.icon('clock')}${esc(x.ora)}</span>` : ''}</div>
                <div class="k-foot">${k !== 'fatto' ? `<button class="btn btn-xs" data-next="${x.id}">${PD.icon(k === 'da fare' ? 'play' : 'check')}${k === 'da fare' ? 'Inizia' : 'Fatto'}</button>` : `<button class="btn btn-xs" data-back="${x.id}">${PD.icon('refresh')}Riapri</button>`}<button class="btn btn-xs btn-ghost" data-wa="${x.id}" title="Invia alla squadra su WhatsApp">${PD.icon('whatsapp')}</button></div>
              </div>`;
            }).join('') || `<div class="empty small" style="padding:20px 6px">Trascina qui le attività</div>`}
            ${k === 'fatto' && tot > 15 && !u.fattiTutti ? `<button class="btn btn-ghost btn-sm" data-morefatti>Mostra tutte (${tot})</button>` : ''}</div></div>`;
        }).join('')}</div>`;
      view.querySelector('[data-q]').addEventListener('input', PD.debounce((e) => { u.q = e.target.value; PD.render(); setTimeout(() => { const i = document.querySelector('[data-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); }, 250));
      view.querySelector('[data-tipo]').onchange = (e) => { u.tipo = e.target.value; PD.render(); };
      PD.$$('[data-per]', view).forEach((b) => (b.onclick = () => { u.periodo = b.dataset.per; PD.render(); }));
      view.querySelector('[data-new]').onclick = () => A.nuovoLavoro();
      const mf = view.querySelector('[data-morefatti]'); if (mf) mf.onclick = () => { u.fattiTutti = true; PD.render(); };
      const setStato = (id, st) => { const l = S().lavori.find((x) => x.id === id); if (!l) return; l.stato = st; PD.save(); PD.render(); };
      PD.$$('[data-lav]', view).forEach((c) => {
        c.onclick = (e) => { if (e.target.closest('button')) return; A.apriLavoro(c.dataset.lav); };
        c.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', c.dataset.lav); c.classList.add('dragging'); });
        c.addEventListener('dragend', () => c.classList.remove('dragging'));
      });
      PD.$$('[data-col]', view).forEach((col) => {
        col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('over'); });
        col.addEventListener('dragleave', () => col.classList.remove('over'));
        col.addEventListener('drop', (e) => { e.preventDefault(); col.classList.remove('over'); setStato(e.dataTransfer.getData('text/plain'), col.dataset.col); });
      });
      PD.$$('[data-next]', view).forEach((b) => (b.onclick = () => { const l = S().lavori.find((x) => x.id === b.dataset.next); setStato(l.id, l.stato === 'in corso' ? 'fatto' : 'in corso'); }));
      PD.$$('[data-back]', view).forEach((b) => (b.onclick = () => setStato(b.dataset.back, 'da fare')));
      PD.$$('[data-wa]', view).forEach((b) => (b.onclick = () => PD.avv.open(PD.avv.waLink(testoLavoro(S().lavori.find((x) => x.id === b.dataset.wa)), S().impostazioni.waNumero))));
    }
  };

  /* =====================================================
     MEZZI & TARGHE
     ===================================================== */
  const scadRow = (icon, label, iso, extra = '') => { const s = PD.scadStato(iso); return `<div class="scad-row"><span class="lbl">${PD.icon(icon)}${label}</span><span class="row" style="gap:6px">${extra}<span class="pill ${s.k}">${esc(s.label)}</span></span></div>`; };

  A.apriMezzo = (id) => {
    const m = id ? PD.mezzo(id) : null;
    const v = m || { nome: '', targa: '', tipo: 'Rimorchio', revisione: '', bollo: '', altre: [], note: '', foto: 'img/logo.svg' };
    let altre = JSON.parse(JSON.stringify(v.altre || []));
    let foto = null;
    const ass = m ? PD.assDiMezzo(m.id) : null;
    PD.modal({
      title: m ? `${esc(m.targa)} · ${esc(m.nome)}` : 'Nuovo mezzo', icon: 'truck', wide: true,
      body: `<div class="split"><div>
          <div class="drawer-photo" style="margin-bottom:12px"><img src="${v.foto}" alt="" data-ph style="aspect-ratio:16/10"></div>
          <div class="plate big"><span class="eu">I</span><b data-plate>${esc(v.targa || 'AA 000AA')}</b></div>
          ${ass ? `<div class="hr"></div><div class="scad-row"><span class="lbl">${PD.icon('shield')}Assicurazione ${esc(ass.compagnia || '')}</span><span class="pill ${PD.scadStato(ass.scadenza).k}">${esc(PD.scadStato(ass.scadenza).label)}</span></div><button class="btn btn-sm" style="margin-top:10px" data-ass="${ass.id}">${PD.icon('shield')}Apri polizza</button>` : ''}
        </div><div>
          ${PD.fields([
            { k: 'nome', l: 'Nome / descrizione', req: true, ph: 'Es. Carrello Gaeta 6x3' },
            { k: 'targa', l: 'Targa', w: 'half', req: true },
            { k: 'tipo', l: 'Tipo', t: 'select', w: 'half', o: ['Rimorchio', 'Vela', 'Furgone', 'Autocarro', 'Auto', 'Altro'] },
            { k: 'revisione', l: 'Scadenza revisione', t: 'date', w: 'half' },
            { k: 'bollo', l: 'Scadenza bollo', t: 'date', w: 'half' },
            { k: 'note', l: 'Note', t: 'textarea', rows: 2 }
          ], v)}
          <div class="row wrap" style="margin-top:10px"><button class="btn btn-xs" data-rev2>Revisione +2 anni</button><button class="btn btn-xs" data-bol1>Bollo +1 anno</button></div>
          <div class="hr"></div>
          <div class="row" style="margin-bottom:8px"><b class="small">Altre scadenze</b><span class="spacer"></span><button class="btn btn-xs" data-addalt>${PD.icon('plus')}Aggiungi</button></div>
          <div data-altre></div>
        </div></div>`,
      foot: `${m ? `<button class="btn btn-danger" data-del>${PD.icon('trash')}</button>` : ''}<button class="btn" data-foto>${PD.icon('image')}Foto</button><span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Salva</button>`,
      onMount: (md, api) => {
        const $ = (s) => md.querySelector(s);
        const drawAltre = () => {
          $('[data-altre]').innerHTML = altre.map((a, k) => `<div class="row" style="margin-bottom:6px"><input class="input input-sm" data-an="${k}" value="${esc(a.nome)}" placeholder="Es. Tagliando, Tachigrafo, Permesso"><input class="input input-sm" type="date" data-ad="${k}" value="${a.data || ''}" style="width:auto"><button class="icon-btn sm" data-ar="${k}">${PD.icon('x')}</button></div>`).join('') || '<div class="tiny muted">Tagliando, permessi di sosta, autorizzazioni…</div>';
          PD.$$('[data-an]', md).forEach((i) => (i.oninput = () => (altre[+i.dataset.an].nome = i.value)));
          PD.$$('[data-ad]', md).forEach((i) => (i.onchange = () => (altre[+i.dataset.ad].data = i.value)));
          PD.$$('[data-ar]', md).forEach((b) => (b.onclick = () => { altre.splice(+b.dataset.ar, 1); drawAltre(); }));
        };
        drawAltre();
        $('[data-addalt]').onclick = () => { altre.push({ nome: '', data: '' }); drawAltre(); };
        $('[name="targa"]').addEventListener('input', (e) => ($('[data-plate]').textContent = e.target.value.toUpperCase() || 'AA 000AA'));
        $('[data-rev2]').onclick = () => { const i = $('[name="revisione"]'); i.value = PD.addMonths(i.value || PD.today(), 24); };
        $('[data-bol1]').onclick = () => { const i = $('[name="bollo"]'); i.value = PD.addMonths(i.value || PD.today(), 12); };
        $('[data-foto]').onclick = async () => { const f = await PD.pickFile('image/*'); if (!f) return; foto = await PD.imageToDataURL(f, 900); $('[data-ph]').src = foto; };
        const ab = $('[data-ass]'); if (ab) ab.onclick = () => { api.close(); A.apriAssicurazione(ab.dataset.ass); };
        $('[data-x]').onclick = api.close;
        $('[data-ok]').onclick = () => {
          const f = PD.readFields(md);
          if (!f.nome || !f.targa) { PD.toast('Nome e targa sono obbligatori', 'err'); return; }
          const rec = { nome: f.nome, targa: f.targa.toUpperCase(), tipo: f.tipo, revisione: f.revisione, bollo: f.bollo, note: f.note, altre: altre.filter((a) => a.nome || a.data) };
          if (foto) rec.foto = foto;
          if (m) Object.assign(m, rec);
          else {
            const nm = { id: PD.uid(), foto: 'img/logo.svg', ...rec };
            S().mezzi.push(nm);
            S().assicurazioni.push({ id: PD.uid(), mezzoId: nm.id, oggetto: 'RCA ' + nm.nome, compagnia: '', polizza: '', scadenza: '', premio: '', frazionamento: 'Annuale', agente: '', telAgente: '', note: '' });
          }
          PD.save(); api.close(); PD.toast('Mezzo salvato'); PD.render();
        };
        const del = $('[data-del]');
        if (del) del.onclick = async () => {
          if (!(await PD.confirm({ title: `Eliminare ${esc(m.targa)}?`, text: 'Verranno eliminate anche le sue polizze.', ok: 'Elimina', danger: true }))) return;
          S().mezzi = S().mezzi.filter((x) => x.id !== m.id);
          S().assicurazioni = S().assicurazioni.filter((a) => a.mezzoId !== m.id);
          if (m.seed) S().seedRemoved.push(m.id);
          PD.save(); api.close(); PD.render();
        };
      }
    });
  };

  PD.pages.mezzi = {
    render(view) {
      const mezzi = S().mezzi;
      const all = [];
      mezzi.forEach((m) => { const a = PD.assDiMezzo(m.id); [['Assicurazione', a && a.scadenza], ['Revisione', m.revisione], ['Bollo', m.bollo], ...(m.altre || []).map((x) => [x.nome, x.data])].forEach(([n, d]) => all.push({ m, n, d, s: PD.scadStato(d) })); });
      const scadute = all.filter((x) => x.s.k === 'bad').length, presto = all.filter((x) => x.s.k === 'warn').length, manc = all.filter((x) => !x.d && ['Assicurazione', 'Revisione', 'Bollo'].includes(x.n)).length;
      const prossime = all.filter((x) => x.d).sort((a, b) => a.d.localeCompare(b.d)).slice(0, 8);
      view.innerHTML = `
        <div class="toolbar"><div class="summary-strip" style="margin:0"><span><b>${mezzi.length}</b>mezzi</span><span><b style="color:var(--red)">${scadute}</b>scadute</span><span><b style="color:var(--amber)">${presto}</b>entro 30 giorni</span><span><b style="color:var(--muted)">${manc}</b>date da inserire</span></div><span class="spacer"></span><button class="btn btn-primary" data-new>${PD.icon('plus')}Nuovo mezzo</button></div>
        ${manc ? `<div class="note warn" style="margin-bottom:16px">${PD.icon('info').replace('<svg', '<svg width="15" height="15" style="vertical-align:-3px;margin-right:6px"')}Le targhe sono state lette dalle foto della cartella <b>targhe</b>. Clicca su ogni mezzo per inserire le date di <b>revisione</b> e <b>bollo</b>; le date delle polizze si inseriscono in <a href="#/assicurazioni">Assicurazioni</a>.</div>` : ''}
        <div class="mezzi-grid">${mezzi.map((m, k) => {
          const a = PD.assDiMezzo(m.id);
          return `<div class="card mezzo-card" data-mez="${m.id}" style="animation:enter .35s both;animation-delay:${k * 30}ms"><div class="mezzo-photo"><img src="${m.foto}" alt="" loading="lazy"><div class="plate"><span class="eu">I</span><b>${esc(m.targa)}</b></div><span class="tag num" style="position:absolute;right:12px;top:12px;z-index:1">${esc(m.tipo)}</span></div>
            <div class="mezzo-body"><h3 style="font-size:16px">${esc(m.nome)}</h3>
              ${scadRow('shield', 'Assicurazione', a && a.scadenza)}
              ${scadRow('wrench', 'Revisione', m.revisione)}
              ${scadRow('euro', 'Bollo', m.bollo)}
              ${(m.altre || []).map((x) => scadRow('clock', esc(x.nome || 'Scadenza'), x.data)).join('')}
            </div></div>`;
        }).join('')}</div>
        ${prossime.length ? `<div class="card" style="margin-top:18px"><div class="card-head"><h3>Prossime scadenze</h3></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Scadenza</th><th>Targa</th><th>Mezzo</th><th>Stato</th></tr></thead><tbody>${prossime.map((x) => `<tr data-mez="${x.m.id}" style="cursor:pointer"><td>${PD.fd(x.d)}</td><td>${esc(x.n)}</td><td><b>${esc(x.m.targa)}</b></td><td>${esc(x.m.nome)}</td><td><span class="pill ${x.s.k}">${esc(x.s.k === 'ok' ? PD.rel(x.d) : x.s.label)}</span></td></tr>`).join('')}</tbody></table></div></div>` : ''}`;
      PD.$$('[data-mez]', view).forEach((c) => (c.onclick = () => A.apriMezzo(c.dataset.mez)));
      view.querySelector('[data-new]').onclick = () => A.apriMezzo(null);
    }
  };

  /* =====================================================
     ASSICURAZIONI
     ===================================================== */
  const MESI_FRAZ = { Annuale: 12, Semestrale: 6, Trimestrale: 3, Mensile: 1 };
  PD.ui.ass = PD.ui.ass || { f: 'tutte' };
  A.apriAssicurazione = (id) => {
    const a = id ? S().assicurazioni.find((x) => x.id === id) : null;
    const v = a || { frazionamento: 'Annuale', mezzoId: '' };
    const m = a ? PD.mezzo(a.mezzoId) : null;
    PD.modal({
      title: a ? (m ? `Polizza ${esc(m.targa)}` : 'Polizza') : 'Nuova polizza', icon: 'shield',
      body: `${m ? `<div class="row" style="margin-bottom:14px"><img class="thumb" src="${m.foto}" style="width:72px;height:50px"><div class="plate" style="position:static;height:30px"><span class="eu">I</span><b style="font-size:16px">${esc(m.targa)}</b></div><span class="small muted">${esc(m.nome)}</span></div>` : ''}` + PD.fields([
        { k: 'mezzoId', l: 'Mezzo (targa)', t: 'select', w: 'half', html: `<option value="">— Nessun mezzo (altra polizza) —</option>${S().mezzi.map((x) => `<option value="${x.id}" ${x.id === v.mezzoId ? 'selected' : ''}>${esc(x.targa)} · ${esc(x.nome)}</option>`).join('')}` },
        { k: 'oggetto', l: 'Oggetto / descrizione', w: 'half', ph: 'Es. RCA, RC impianti, Furto e incendio' },
        { k: 'compagnia', l: 'Compagnia', w: 'half', ph: 'Es. UnipolSai' },
        { k: 'polizza', l: 'Numero polizza', w: 'half' },
        { k: 'scadenza', l: 'Scadenza / prossima rata', t: 'date', w: 'third', req: true },
        { k: 'premio', l: 'Premio annuo (€)', t: 'number', step: '0.01', w: 'third' },
        { k: 'frazionamento', l: 'Frazionamento', t: 'select', w: 'third', o: Object.keys(MESI_FRAZ) },
        { k: 'agente', l: 'Agente / agenzia', w: 'half' },
        { k: 'telAgente', l: 'Telefono agente', t: 'tel', w: 'half' },
        { k: 'note', l: 'Note', t: 'textarea', rows: 2 }
      ], v),
      foot: `${a ? `<button class="btn btn-danger" data-del>${PD.icon('trash')}</button>` : ''}${a && a.scadenza ? `<button class="btn" data-ren>${PD.icon('refresh')}Rinnovata</button>` : ''}<span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Salva</button>`,
      onMount: (md, api) => {
        md.querySelector('[data-x]').onclick = api.close;
        md.querySelector('[data-ok]').onclick = () => {
          const f = PD.readFields(md);
          if (!f.oggetto && f.mezzoId) f.oggetto = 'RCA ' + PD.mezzo(f.mezzoId).nome;
          if (!f.oggetto) { PD.toast('Inserisci la descrizione della polizza', 'err'); return; }
          if (a) Object.assign(a, f); else S().assicurazioni.push({ id: PD.uid(), ...f });
          PD.save(); api.close(); PD.toast('Polizza salvata'); PD.render();
        };
        const ren = md.querySelector('[data-ren]');
        if (ren) ren.onclick = () => { const i = md.querySelector('[name="scadenza"]'); const fr = md.querySelector('[name="frazionamento"]').value; i.value = PD.addMonths(i.value, MESI_FRAZ[fr] || 12); PD.toast(`Nuova scadenza ${PD.fd(i.value)}: premi Salva`, 'info'); };
        const del = md.querySelector('[data-del]');
        if (del) del.onclick = async () => { if (!(await PD.confirm({ title: 'Eliminare la polizza?', ok: 'Elimina', danger: true }))) return; S().assicurazioni = S().assicurazioni.filter((x) => x.id !== a.id); PD.save(); api.close(); PD.render(); };
      }
    });
  };
  PD.pages.assicurazioni = {
    render(view) {
      const u = PD.ui.ass;
      const all = S().assicurazioni.slice().sort((a, b) => (a.scadenza || '9999').localeCompare(b.scadenza || '9999'));
      const st = (a) => PD.scadStato(a.scadenza);
      const cnt = { scadute: all.filter((a) => st(a).k === 'bad').length, presto: all.filter((a) => st(a).k === 'warn').length, manca: all.filter((a) => !a.scadenza || !a.compagnia).length };
      const list = all.filter((a) => u.f === 'tutte' || (u.f === 'scadute' && st(a).k === 'bad') || (u.f === 'presto' && st(a).k === 'warn') || (u.f === 'manca' && (!a.scadenza || !a.compagnia)));
      const premio = all.reduce((s, a) => s + (+a.premio || 0), 0);
      view.innerHTML = `
        <div class="toolbar">
          <div class="seg">${[['tutte', `Tutte · ${all.length}`], ['scadute', `Scadute · ${cnt.scadute}`], ['presto', `Entro 30 gg · ${cnt.presto}`], ['manca', `Da completare · ${cnt.manca}`]].map(([k, l]) => `<button data-f="${k}" class="${u.f === k ? 'on' : ''}">${l}</button>`).join('')}</div>
          <span class="spacer"></span><span class="small muted hide-m">Premi annui totali: <b style="color:var(--txt);font-family:var(--font-d);font-size:16px">${PD.eur(premio)}</b></span>
          <button class="btn btn-primary" data-new>${PD.icon('plus')}Nuova polizza</button>
        </div>
        ${cnt.manca ? `<div class="note warn" style="margin-bottom:16px">Ho creato una polizza RCA per ognuna delle ${S().mezzi.length} targhe trovate nella cartella «targhe». Inserisci compagnia e scadenza: da quel momento le vedrai nel calendario e riceverai gli avvisi.</div>` : ''}
        <div class="card"><div class="table-wrap"><table class="tbl"><thead><tr><th>Targa / oggetto</th><th>Compagnia</th><th class="hide-m">N. polizza</th><th>Scadenza</th><th class="num hide-m">Premio</th><th class="hide-m">Frazion.</th><th class="hide-m">Agente</th><th></th></tr></thead><tbody>
          ${list.map((a) => { const m = PD.mezzo(a.mezzoId); const s = st(a); return `<tr data-ass="${a.id}" style="cursor:pointer"><td><div class="row">${m ? `<img class="thumb hide-m" src="${m.foto}" alt="">` : ''}<div>${m ? `<b>${esc(m.targa)}</b><div class="tiny muted">${esc(a.oggetto)}</div>` : `<b>${esc(a.oggetto)}</b>`}</div></div></td><td>${esc(a.compagnia) || '<span class="dim">—</span>'}</td><td class="hide-m">${esc(a.polizza) || '<span class="dim">—</span>'}</td><td>${a.scadenza ? `<div>${PD.fd(a.scadenza)}</div>` : ''}<span class="pill ${s.k}">${esc(s.k === 'ok' ? PD.rel(a.scadenza) : s.label)}</span></td><td class="num hide-m">${a.premio ? PD.eur(a.premio) : '—'}</td><td class="hide-m">${esc(a.frazionamento || '')}</td><td class="hide-m">${esc(a.agente || '')}${a.telAgente ? `<div class="tiny"><a href="tel:${esc(a.telAgente)}">${esc(a.telAgente)}</a></div>` : ''}</td><td class="act">${a.scadenza ? `<a class="btn btn-xs hide-m" href="${PD.avv.gcalLink({ date: a.scadenza, title: 'Scade assicurazione ' + (m ? m.targa : a.oggetto), sub: a.compagnia })}" target="_blank" rel="noopener" title="Aggiungi a Google Calendar" data-stop>${PD.icon('calplus')}</a>` : ''} <button class="btn btn-xs" data-ed="${a.id}">${PD.icon('edit')}</button></td></tr>`; }).join('') || `<tr><td colspan="8"><div class="empty">Nessuna polizza in questo elenco.</div></td></tr>`}
        </tbody></table></div></div>`;
      PD.$$('[data-f]', view).forEach((b) => (b.onclick = () => { u.f = b.dataset.f; PD.render(); }));
      PD.$$('[data-ass]', view).forEach((r) => (r.onclick = (e) => { if (e.target.closest('[data-stop]')) return; A.apriAssicurazione(r.dataset.ass); }));
      view.querySelector('[data-new]').onclick = () => A.apriAssicurazione(null);
    }
  };

  /* =====================================================
     OBIETTIVI
     ===================================================== */
  PD.ui.obi = PD.ui.obi || { anno: (() => { const d = new Date(); return d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear(); })() };
  A.apriObiettivo = (id, preset = {}) => {
    const o = id ? S().obiettivi.find((x) => x.id === id) : null;
    const v = o ? { ...o, ms: (o.milestones || []).map((m) => (m.ok ? '[x] ' : '') + m.t).join('\n') } : { tipo: 'annuo', anno: PD.ui.obi.anno, metrica: 'manuale', target: '', attuale: 0, ...preset };
    PD.modal({
      title: o ? 'Modifica obiettivo' : 'Nuovo obiettivo', icon: 'target',
      body: PD.fields([
        { k: 'titolo', l: 'Obiettivo', req: true, ph: 'Es. Fatturato 2027, 10 nuovi impianti, aprire zona Sora…', af: true },
        { k: 'tipo', l: 'Tipo', t: 'select', w: 'third', o: [['annuo', 'Annuo'], ['generale', 'Generale (lungo termine)']] },
        { k: 'anno', l: 'Anno', t: 'number', w: 'third' },
        { k: 'scadenza', l: 'Scadenza', t: 'date', w: 'third' },
        { k: 'metrica', l: 'Come si misura', t: 'select', w: 'two3', o: Object.entries(PD.METRICHE).map(([k, m]) => [k, m.label]) },
        { k: 'target', l: 'Traguardo', t: 'number', step: 'any', w: 'third' },
        { k: 'attuale', l: 'Valore attuale (se manuale)', t: 'number', step: 'any', w: 'half' },
        { k: 'unita', l: 'Unità (se manuale)', w: 'half', ph: 'es. impianti, contratti' },
        { k: 'ms', l: 'Traguardi intermedi — uno per riga (metti [x] davanti a quelli fatti)', t: 'textarea', rows: 4 },
        { k: 'note', l: 'Note', t: 'textarea', rows: 2 }
      ], v),
      foot: `${o ? `<button class="btn btn-danger" data-del>${PD.icon('trash')}</button>` : ''}<span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Salva</button>`,
      onMount: (md, api) => {
        md.querySelector('[data-x]').onclick = api.close;
        md.querySelector('[data-ok]').onclick = () => {
          const f = PD.readFields(md);
          if (!f.titolo) { PD.toast('Scrivi l\'obiettivo', 'err'); return; }
          const milestones = f.ms.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => ({ ok: /^\[x\]/i.test(l), t: l.replace(/^\[x\]\s*/i, '') }));
          delete f.ms;
          const rec = { ...f, anno: f.tipo === 'annuo' ? +f.anno || PD.ui.obi.anno : null, target: +f.target || 0, attuale: +f.attuale || 0, milestones, esempio: false };
          if (f.metrica === 'checklist') rec.target = 100;
          if (o) Object.assign(o, rec); else S().obiettivi.push({ id: PD.uid(), ...rec });
          PD.save(); api.close(); PD.toast('Obiettivo salvato'); PD.render();
        };
        const del = md.querySelector('[data-del]');
        if (del) del.onclick = async () => { if (!(await PD.confirm({ title: 'Eliminare l\'obiettivo?', ok: 'Elimina', danger: true }))) return; S().obiettivi = S().obiettivi.filter((x) => x.id !== o.id); PD.save(); api.close(); PD.render(); };
      }
    });
  };
  function objCard(o) {
    const v = PD.valoreObiettivo(o);
    const pct = o.target ? Math.min(100, (v / o.target) * 100) : 0;
    const scad = o.scadenza ? PD.scadStato(o.scadenza) : null;
    return `<div class="card obj-card">
      <div class="obj-top">${PD.ring(pct)}<div style="min-width:0;flex:1"><div class="row" style="gap:6px">${o.esempio ? '<span class="pill warn nodot" title="Valori di esempio: modificali">esempio</span>' : ''}<span class="tag">${o.tipo === 'annuo' ? 'Anno ' + o.anno : 'Generale'}</span></div><h3 style="margin-top:6px">${esc(o.titolo)}</h3><div class="tiny muted">${esc((PD.METRICHE[o.metrica] || {}).label || '')}</div></div><button class="icon-btn sm" data-eo="${o.id}">${PD.icon('edit')}</button></div>
      <div class="obj-val">${PD.fmtMetrica(o, v)} <small>/ ${o.metrica === 'checklist' ? '100%' : PD.fmtMetrica(o, o.target)}</small></div>
      <div class="bar"><i style="width:0" data-w="${pct}%"></i></div>
      ${(o.milestones || []).length ? `<div class="ms-list">${o.milestones.map((m, k) => `<label class="check small"><input type="checkbox" data-ms="${o.id}" data-k="${k}" ${m.ok ? 'checked' : ''}><span style="${m.ok ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(m.t)}</span></label>`).join('')}</div>` : ''}
      <div class="row small muted">${scad ? `${PD.icon('flag').replace('<svg', '<svg width="14" height="14"')} Scadenza ${PD.fd(o.scadenza)} · ${PD.rel(o.scadenza)}` : ''}${o.note ? `<span title="${esc(o.note)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${scad ? ' · ' : ''}${esc(o.note)}</span>` : ''}</div>
    </div>`;
  }
  PD.pages.obiettivi = {
    render(view) {
      const u = PD.ui.obi, y = u.anno;
      const annui = S().obiettivi.filter((o) => o.tipo === 'annuo' && +o.anno === +y);
      const gen = S().obiettivi.filter((o) => o.tipo !== 'annuo');
      const mesi = PD.fatturatoMesi(y);
      const of = annui.find((o) => o.metrica === 'fatturato');
      const tm = of && of.target ? of.target / 12 : 0;
      const max = Math.max(1, ...mesi, tm * 1.15);
      const cur = new Date();
      view.innerHTML = `
        <div class="toolbar"><button class="icon-btn sm" data-y="-1">${PD.icon('left')}</button><h2 style="font-size:24px">Obiettivi ${y}</h2><button class="icon-btn sm" data-y="1">${PD.icon('right')}</button><span class="spacer"></span><button class="btn" data-newg>${PD.icon('plus')}Obiettivo generale</button><button class="btn btn-primary" data-newa>${PD.icon('plus')}Obiettivo ${y}</button></div>
        <div class="obj-grid">${annui.map(objCard).join('') || `<div class="card empty">${PD.icon('target')}Nessun obiettivo per il ${y}. Aggiungine uno.</div>`}</div>
        <div class="card" style="margin-top:18px"><div class="card-head"><h3>Fatturato mensile ${y}</h3><span class="sub">dalle occupazioni confermate · totale ${PD.eur0(mesi.reduce((a, b) => a + b, 0))}</span></div>
          <div class="chart-bars">${tm ? `<div class="chart-target" style="bottom:${(tm / max) * 170 + 26}px"><span>obiettivo mensile ${PD.eur0(tm)}</span></div>` : ''}${mesi.map((v, k) => `<div class="cb ${cur.getFullYear() === y && cur.getMonth() === k ? 'cur' : ''}"><i style="height:0" data-h="${(v / max) * 170}px" data-v="${PD.eur0(v)}"></i><span>${PD.MESI_B[k]}</span></div>`).join('')}</div><div style="height:14px"></div></div>
        <div class="group-title" style="margin-top:26px"><h3>Obiettivi generali</h3><span class="line"></span></div>
        <div class="obj-grid">${gen.map(objCard).join('') || `<div class="card empty">${PD.icon('sparkles')}Aggiungi i tuoi obiettivi di lungo periodo.</div>`}</div>`;
      PD.$$('[data-y]', view).forEach((b) => (b.onclick = () => { u.anno += +b.dataset.y; PD.render(); }));
      view.querySelector('[data-newa]').onclick = () => A.apriObiettivo(null, { tipo: 'annuo', anno: y, scadenza: `${y}-12-31` });
      view.querySelector('[data-newg]').onclick = () => A.apriObiettivo(null, { tipo: 'generale', metrica: 'checklist' });
      PD.$$('[data-eo]', view).forEach((b) => (b.onclick = () => A.apriObiettivo(b.dataset.eo)));
      PD.$$('[data-ms]', view).forEach((c) => (c.onchange = () => { const o = S().obiettivi.find((x) => x.id === c.dataset.ms); o.milestones[+c.dataset.k].ok = c.checked; PD.save(); PD.render(); }));
      PD.animateRings(view);
      requestAnimationFrame(() => { PD.$$('[data-w]', view).forEach((i) => (i.style.width = i.dataset.w)); PD.$$('[data-h]', view).forEach((i) => (i.style.height = i.dataset.h)); });
    }
  };

  /* =====================================================
     CLIENTI
     ===================================================== */
  PD.ui.cli = PD.ui.cli || { q: '' };
  A.apriCliente = (id) => {
    const c = id ? PD.cliente(id) : null;
    const occ = c ? S().occupazioni.filter((o) => o.clienteId === c.id).sort((a, b) => b.dal.localeCompare(a.dal)) : [];
    const prev = c ? S().preventivi.filter((p) => p.clienteId === c.id) : [];
    PD.modal({
      title: c ? esc(c.nome) : 'Nuovo cliente', icon: 'user', wide: !!c,
      body: `<div class="${c ? 'split' : ''}"><div>${PD.fields([
        { k: 'nome', l: 'Ragione sociale / nome', req: true, af: !c },
        { k: 'referente', l: 'Referente', w: 'half' }, { k: 'telefono', l: 'Telefono', t: 'tel', w: 'half' },
        { k: 'email', l: 'Email', t: 'email', w: 'half' }, { k: 'piva', l: 'P.IVA / C.F.', w: 'half' },
        { k: 'indirizzo', l: 'Indirizzo' }, { k: 'note', l: 'Note', t: 'textarea', rows: 2 }
      ], c || {})}</div>
      ${c ? `<div><div class="row wrap" style="margin-bottom:12px">${c.telefono ? `<a class="btn btn-sm" href="tel:${esc(c.telefono)}">${PD.icon('phone')}Chiama</a><a class="btn btn-sm btn-wa" href="${PD.avv.waLink('', c.telefono)}" target="_blank" rel="noopener">${PD.icon('whatsapp')}WhatsApp</a>` : ''}${c.email ? `<a class="btn btn-sm btn-gm" href="${PD.avv.gmailLink(c.email, '', '')}" target="_blank" rel="noopener">${PD.icon('mail')}Email</a>` : ''}</div>
        <div class="summary-strip"><span><b>${occ.length}</b>occupazioni</span><span><b>${PD.eur0(occ.filter((o) => o.stato === 'confermata').reduce((s, o) => s + (+o.prezzo || 0), 0))}</b>fatturato</span><span><b>${prev.length}</b>preventivi</span></div>
        <div class="timeline" style="max-height:300px;overflow:auto">${occ.slice(0, 20).map((o) => { const i = PD.imp(o.impiantoId); return `<div class="tl-item" data-occ="${o.id}" style="--c:${PD.colorFor(c.nome)}"><i></i><div style="flex:1"><b>${i ? '#' + i.num + ' ' + esc(i.comune) : '?'}</b><div class="tiny muted">${PD.fd(o.dal)} → ${PD.fd(o.al)}${o.prezzo ? ' · ' + PD.eur(o.prezzo) : ''}</div></div></div>`; }).join('') || '<div class="small muted">Nessuna occupazione</div>'}</div></div>` : ''}</div>`,
      foot: `${c ? `<button class="btn btn-danger" data-del>${PD.icon('trash')}</button><button class="btn" data-prev>${PD.icon('file')}Nuovo preventivo</button>` : ''}<span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Salva</button>`,
      onMount: (md, api) => {
        md.querySelector('[data-x]').onclick = api.close;
        md.querySelector('[data-ok]').onclick = () => {
          const f = PD.readFields(md);
          if (!f.nome) { PD.toast('Inserisci il nome', 'err'); return; }
          const dup = PD.trovaCliente(f.nome);
          if (dup && (!c || dup.id !== c.id)) { PD.toast('Esiste già un cliente con questo nome', 'err'); return; }
          if (c) Object.assign(c, f); else S().clienti.push({ id: PD.uid(), creato: PD.today(), ...f });
          PD.save(); api.close(); PD.toast('Cliente salvato'); PD.render();
        };
        PD.$$('[data-occ]', md).forEach((el) => (el.onclick = () => { api.close(); A.apriOccupazione(el.dataset.occ); }));
        const pv = md.querySelector('[data-prev]');
        if (pv) pv.onclick = () => { api.close(); S().bozza = null; location.hash = '#/preventivo'; setTimeout(() => { const b = PD.S.bozza; if (b) { b.clienteNome = c.nome; b.referente = c.referente; b.telefono = c.telefono; b.email = c.email; PD.save({ silent: true }); PD.render(); } }, 50); };
        const del = md.querySelector('[data-del]');
        if (del) del.onclick = async () => { if (!(await PD.confirm({ title: `Eliminare ${esc(c.nome)}?`, text: 'Le occupazioni e i preventivi restano, con il nome del cliente.', ok: 'Elimina', danger: true }))) return; S().clienti = S().clienti.filter((x) => x.id !== c.id); PD.save(); api.close(); PD.render(); };
      }
    });
  };
  PD.pages.clienti = {
    render(view) {
      const u = PD.ui.cli, t = PD.today();
      const q = PD.norm(u.q).trim();
      const rows = S().clienti.map((c) => {
        const occ = S().occupazioni.filter((o) => o.clienteId === c.id);
        return { c, n: occ.length, att: occ.filter((o) => o.dal <= t && o.al >= t).length, fatt: occ.filter((o) => o.stato === 'confermata').reduce((s, o) => s + (+o.prezzo || 0), 0), last: occ.map((o) => o.al).sort().pop() };
      }).filter((r) => !q || PD.norm(`${r.c.nome} ${r.c.referente} ${r.c.telefono} ${r.c.email} ${r.c.piva}`).includes(q)).sort((a, b) => b.fatt - a.fatt || a.c.nome.localeCompare(b.c.nome));
      view.innerHTML = `
        <div class="toolbar"><div class="search-box">${PD.icon('search')}<input class="input" data-q value="${esc(u.q)}" placeholder="Cerca cliente, telefono, email…"></div><span class="spacer"></span><button class="btn btn-primary" data-new>${PD.icon('plus')}Nuovo cliente</button></div>
        <div class="card">${rows.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th class="hide-m">Referente</th><th>Contatti</th><th class="num">Campagne</th><th class="num hide-m">Fatturato</th><th class="hide-m">Ultima campagna</th></tr></thead><tbody>${rows.map((r) => `<tr data-cli="${r.c.id}" style="cursor:pointer"><td><div class="row"><span class="avatar" style="width:32px;height:32px;font-size:11.5px;background:${PD.colorFor(r.c.nome)}">${esc(PD.initials(r.c.nome))}</span><div><b>${esc(r.c.nome)}</b>${r.att ? ` <span class="pill ok">${r.att} attive</span>` : ''}${r.c.piva ? `<div class="tiny muted">P.IVA ${esc(r.c.piva)}</div>` : ''}</div></div></td><td class="hide-m">${esc(r.c.referente || '')}</td><td>${r.c.telefono ? `<a href="${PD.avv.waLink('', r.c.telefono)}" target="_blank" rel="noopener" data-stop>${esc(r.c.telefono)}</a>` : ''}${r.c.email ? `<div class="tiny"><a href="mailto:${esc(r.c.email)}" data-stop>${esc(r.c.email)}</a></div>` : ''}</td><td class="num">${r.n}</td><td class="num hide-m"><b>${PD.eur0(r.fatt)}</b></td><td class="hide-m">${r.last ? PD.fd(r.last) : '—'}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${PD.icon('users')}${q ? 'Nessun cliente trovato.' : 'I clienti si creano da soli quando fai un preventivo o assegni un impianto. Puoi anche aggiungerli qui.'}</div>`}</div>`;
      view.querySelector('[data-q]').addEventListener('input', PD.debounce((e) => { u.q = e.target.value; PD.render(); setTimeout(() => { const i = document.querySelector('[data-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); }, 250));
      view.querySelector('[data-new]').onclick = () => A.apriCliente(null);
      PD.$$('[data-cli]', view).forEach((r) => (r.onclick = (e) => { if (e.target.closest('[data-stop]')) return; A.apriCliente(r.dataset.cli); }));
    }
  };

  /* =====================================================
     IMPOSTAZIONI
     ===================================================== */
  const sha = async (txt) => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('publidream:' + txt)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); };
  PD.sha = sha;
  PD.pages.impostazioni = {
    render(view) {
      const Z = S().azienda, I = S().impostazioni;
      const formati = [...new Set([...Object.keys(I.listino), ...PD.formati()])].sort((a, b) => parseFloat(b.replace(',', '.')) - parseFloat(a.replace(',', '.')));
      const inp = (path, val, type = 'text', ph = '') => `<input class="input" data-path="${path}" type="${type}" value="${esc(val ?? '')}" placeholder="${esc(ph)}" ${type === 'number' ? 'step="any"' : ''}>`;
      view.innerHTML = `
        <div class="settings-grid">
          <div class="stack">
            <div class="card"><div class="card-head"><h3>${PD.icon('home').replace('<svg', '<svg width="17" height="17" style="vertical-align:-3px;margin-right:6px;color:var(--accent-2)"')}Dati azienda</h3><span class="sub">compaiono sui preventivi</span></div><div class="card-pad" style="padding-top:0"><div class="form-grid">
              <label class="fld half"><span>Nome azienda</span>${inp('azienda.nome', Z.nome)}</label>
              <label class="fld half"><span>Titolare</span>${inp('azienda.titolare', Z.titolare)}</label>
              <label class="fld half"><span>Telefono</span>${inp('azienda.telefono', Z.telefono, 'tel')}</label>
              <label class="fld half"><span>Telefono 2</span>${inp('azienda.telefono2', Z.telefono2, 'tel')}</label>
              <label class="fld half"><span>Email</span>${inp('azienda.email', Z.email, 'email')}</label>
              <label class="fld half"><span>P.IVA</span>${inp('azienda.piva', Z.piva)}</label>
              <label class="fld"><span>Indirizzo sede</span>${inp('azienda.indirizzo', Z.indirizzo)}</label>
              <label class="fld"><span>IBAN (facoltativo, stampato sul preventivo)</span>${inp('azienda.iban', Z.iban)}</label>
            </div></div></div>

            <div class="card"><div class="card-head"><h3>${PD.icon('euro').replace('<svg', '<svg width="17" height="17" style="vertical-align:-3px;margin-right:6px;color:var(--accent-2)"')}Listino e preventivi</h3><span class="sub">prezzi di partenza, modificabili in ogni preventivo</span></div><div class="card-pad" style="padding-top:0">
              <div class="form-grid" style="margin-bottom:14px">
                <label class="fld third"><span>Prezzi riferiti a</span><select class="select" data-path="impostazioni.unitaGiorni" data-num>${PD.opts([[14, '2 settimane'], [30, '1 mese (30 gg)'], [7, '1 settimana']], I.unitaGiorni)}</select></label>
                <label class="fld third"><span>IVA %</span>${inp('impostazioni.iva', I.iva, 'number')}</label>
                <label class="fld third"><span>Validità preventivo (gg)</span>${inp('impostazioni.validitaPreventivo', I.validitaPreventivo, 'number')}</label>
              </div>
              <div class="list-tiles">${formati.map((f) => `<div class="listino-row"><b>${esc(f)}</b><input class="input" type="number" step="any" data-path="impostazioni.listino.${f}" value="${I.listino[f] ?? ''}" placeholder="€"><span class="tiny muted">€</span></div>`).join('')}<div class="listino-row"><b>Vela</b><input class="input" type="number" step="any" data-path="impostazioni.listinoVela" value="${I.listinoVela}"><span class="tiny muted">€</span></div></div>
              <p class="tiny muted">Prezzo per impianto ogni ${PD.unitaLabel()}: nel preventivo viene calcolato in base ai giorni (es. 4 settimane = 2 periodi). Lascia vuoto un formato per inserire il prezzo a mano. Prezzo e durata si possono sempre cambiare riga per riga nel preventivo.</p>
              <label class="fld" style="margin-top:6px"><span>Condizioni stampate sul preventivo</span><textarea class="input" rows="4" data-path="impostazioni.condizioni">${esc(I.condizioni)}</textarea></label>
            </div></div>

            <div class="card"><div class="card-head"><h3>${PD.icon('download').replace('<svg', '<svg width="17" height="17" style="vertical-align:-3px;margin-right:6px;color:var(--accent-2)"')}Backup dei dati</h3></div><div class="card-pad" style="padding-top:0">
              <p class="small muted" style="margin-top:0">Senza il collegamento Google i dati restano solo in questo browser. Scarica un backup ogni tanto (ultimo: ${localStorage.getItem('pd_last_backup') ? PD.fd(localStorage.getItem('pd_last_backup')) : 'mai'}).</p>
              <div class="row wrap"><button class="btn btn-primary" data-bk>${PD.icon('download')}Scarica backup</button><button class="btn" data-imp>${PD.icon('upload')}Ripristina backup</button><span class="spacer"></span><button class="btn btn-danger btn-sm" data-reset>Azzera tutto</button></div>
            </div></div>
          </div>

          <div class="stack">
            <div class="card"><div class="card-head"><h3>${PD.icon('bell').replace('<svg', '<svg width="17" height="17" style="vertical-align:-3px;margin-right:6px;color:var(--accent-2)"')}Avvisi: Gmail e WhatsApp</h3></div><div class="card-pad" style="padding-top:0"><div class="form-grid">
              <label class="fld half"><span>Email per gli avvisi (Gmail)</span>${inp('impostazioni.emailAvvisi', I.emailAvvisi, 'email')}</label>
              <label class="fld half"><span>Preavviso scadenze (giorni)</span><input class="input" data-path="impostazioni.preavvisi" data-list value="${esc((I.preavvisi || []).join(', '))}" placeholder="30, 7, 1"></label>
              <label class="fld"><span>Numero WhatsApp (facoltativo)</span>${inp('impostazioni.waNumero', I.waNumero, 'tel', 'Vuoto = scegli tu il gruppo o il contatto a ogni invio')}<small class="hint">Lascia vuoto per scegliere ogni volta il <b>gruppo WhatsApp</b> a cui inviare il riepilogo.</small></label>
            </div>
              <div class="row wrap" style="margin-top:12px"><button class="btn btn-wa btn-sm" data-twa>${PD.icon('whatsapp')}Prova WhatsApp</button><button class="btn btn-gm btn-sm" data-tgm>${PD.icon('mail')}Prova Gmail</button><button class="btn btn-sm" data-ics>${PD.icon('calplus')}Esporta calendario .ics</button></div>
              <div class="hr"></div>
              <div class="row"><div style="flex:1"><b class="small">Notifiche sul computer / telefono</b><div class="tiny muted">Quando apri il gestionale ricevi una notifica con le scadenze del giorno.</div></div><label class="switch"><input type="checkbox" data-notif ${I.notificheBrowser && 'Notification' in window && Notification.permission === 'granted' ? 'checked' : ''}><span></span></label></div>
            </div></div>

            <div class="card"><div class="card-head"><h3>${PD.icon('cloud').replace('<svg', '<svg width="17" height="17" style="vertical-align:-3px;margin-right:6px;color:var(--accent-2)"')}Email automatiche e dati sul cloud (Google)</h3><span class="pill ${PD.avv.cloudAttivo() ? 'ok' : 'muted'}">${PD.avv.cloudAttivo() ? 'Collegato' : 'Non collegato'}</span></div><div class="card-pad" style="padding-top:0">
              <p class="small" style="margin-top:0;color:var(--txt-2)">Collegando il tuo account Google (gratis, 5 minuti) ottieni: <b>email automatica ogni mattina</b> con scadenze e attività, <b>eventi su Google Calendar</b> con notifiche sul telefono, e <b>gli stessi dati su PC e cellulare</b>.</p>
              <details ${PD.avv.cloudAttivo() ? '' : 'open'}><summary class="small" style="cursor:pointer;font-weight:600;margin-bottom:10px">Come si collega (passo passo)</summary>
              <ol class="steps">
                <li>Apri <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com</a> con il tuo account Gmail → si apre un nuovo progetto.</li>
                <li>Cancella il testo presente e incolla il codice: <button class="btn btn-xs" data-copyscript>${PD.icon('copy')}Copia codice</button> (oppure apri <a href="apps-script/Codice.gs" target="_blank">apps-script/Codice.gs</a>).</li>
                <li>In alto nel codice cambia <span class="code">CHIAVE</span> con una parola segreta tua e controlla <span class="code">EMAIL</span>. Salva (icona dischetto).</li>
                <li>Scegli la funzione <span class="code">installa</span> e premi <b>Esegui</b>: accetta i permessi richiesti da Google.</li>
                <li><b>Distribuisci → Nuova distribuzione</b> → tipo <b>App web</b> → Esegui come: <b>Me</b> → Chi ha accesso: <b>Chiunque</b> → Distribuisci.</li>
                <li>Copia l'<b>URL dell'app web</b> e incollalo qui sotto con la stessa chiave.</li>
              </ol></details>
              <div class="form-grid" style="margin-top:12px">
                <label class="fld"><span>URL app web Google Apps Script</span>${inp('impostazioni.scriptUrl', I.scriptUrl, 'url', 'https://script.google.com/macros/s/…/exec')}</label>
                <label class="fld half"><span>Chiave segreta</span>${inp('impostazioni.scriptKey', I.scriptKey, 'password')}</label>
                <label class="fld half check" style="align-self:end"><input type="checkbox" data-path="impostazioni.autoSync" ${I.autoSync ? 'checked' : ''}><span style="color:var(--txt)">Salva sul cloud in automatico</span></label>
              </div>
              <div class="row wrap" style="margin-top:12px"><button class="btn btn-sm btn-primary" data-push>${PD.icon('upload')}Salva sul cloud</button><button class="btn btn-sm" data-pull>${PD.icon('download')}Carica dal cloud</button><button class="btn btn-sm" data-temail>${PD.icon('mail')}Email di prova</button><button class="btn btn-sm" data-now>${PD.icon('bell')}Invia riepilogo ora</button></div>
              <div class="note" style="margin-top:12px">WhatsApp non permette a un sito di scrivere da solo in un gruppo: il gestionale prepara il messaggio e con un clic lo invii al gruppo che scegli. Per un messaggio WhatsApp automatico sul tuo numero personale vedi le istruzioni CallMeBot dentro lo script.</div>
            </div></div>

            <div class="card"><div class="card-head"><h3>${PD.icon('lock').replace('<svg', '<svg width="17" height="17" style="vertical-align:-3px;margin-right:6px;color:var(--accent-2)"')}Blocco con PIN</h3><span class="pill ${I.pinHash ? 'ok' : 'muted'}">${I.pinHash ? 'Attivo' : 'Disattivo'}</span></div><div class="card-pad" style="padding-top:0">
              <p class="small muted" style="margin-top:0">Chiede un PIN all'apertura del gestionale su questo dispositivo, per evitare occhi indiscreti.</p>
              <div class="row"><input class="input" type="password" inputmode="numeric" data-pin placeholder="Nuovo PIN (4-8 cifre)" style="max-width:220px"><button class="btn btn-sm" data-setpin>${I.pinHash ? 'Cambia PIN' : 'Attiva PIN'}</button>${I.pinHash ? '<button class="btn btn-sm btn-danger" data-rmpin>Disattiva</button>' : ''}</div>
            </div></div>
          </div>
        </div>`;

      PD.$$('[data-path]', view).forEach((el) => {
        el.addEventListener('change', () => {
          const parts = el.dataset.path.split('.');
          let o = S(); for (let k = 0; k < parts.length - 1; k++) o = o[parts[k]];
          const key = parts[parts.length - 1];
          let val = el.type === 'checkbox' ? el.checked : el.value;
          if (el.type === 'number' || el.hasAttribute('data-num')) val = val === '' ? '' : +val;
          if (el.hasAttribute('data-list')) val = String(val).split(/[,;\s]+/).map(Number).filter((n) => !isNaN(n) && n > 0);
          if (key === 'scriptUrl') val = String(val).trim();
          o[key] = val;
          PD.save();
          PD.toast('Impostazione salvata');
          if (['unitaGiorni', 'nome', 'titolare'].includes(key)) PD.renderChrome && PD.renderChrome();
          if (key === 'unitaGiorni') PD.render();
        });
      });
      const $ = (s) => view.querySelector(s);
      $('[data-bk]').onclick = PD.avv.backup;
      $('[data-imp]').onclick = PD.avv.importa;
      $('[data-reset]').onclick = async () => { if (!(await PD.confirm({ title: 'Azzerare tutti i dati?', text: 'Occupazioni, preventivi, clienti, scadenze e impostazioni di questo dispositivo verranno cancellati e il gestionale tornerà come nuovo. Scarica prima un backup!', ok: 'Azzera tutto', danger: true }))) return; PD.resetAll(); PD.renderChrome(); PD.render(); PD.toast('Dati azzerati'); };
      $('[data-twa]').onclick = PD.avv.whatsappRiepilogo;
      $('[data-tgm]').onclick = PD.avv.gmailRiepilogo;
      $('[data-ics]').onclick = PD.avv.esportaICS;
      $('[data-notif]').onchange = async (e) => { if (e.target.checked) { const ok = await PD.avv.attivaNotifiche(); if (!ok) e.target.checked = false; } else { I.notificheBrowser = false; PD.save(); } };
      $('[data-copyscript]').onclick = async () => { try { const r = await fetch('apps-script/Codice.gs'); if (!r.ok) throw 0; PD.copy(await r.text()); } catch (e) { PD.toast('Apri il file apps-script/Codice.gs e copialo da lì', 'info'); window.open('apps-script/Codice.gs', '_blank'); } };
      $('[data-push]').onclick = () => PD.avv.push(false);
      $('[data-pull]').onclick = async () => { if (await PD.confirm({ title: 'Caricare i dati dal cloud?', text: 'I dati di questo dispositivo verranno sostituiti con quelli salvati su Google.', ok: 'Carica' })) PD.avv.pull(true); };
      $('[data-temail]').onclick = PD.avv.testEmail;
      $('[data-now]').onclick = PD.avv.inviaOraEmail;
      $('[data-setpin]').onclick = async () => { const v = $('[data-pin]').value.trim(); if (!/^\d{4,8}$/.test(v)) { PD.toast('Il PIN deve avere da 4 a 8 cifre', 'err'); return; } I.pinHash = await sha(v); sessionStorage.setItem('pd_unlocked', '1'); PD.save(); PD.toast('PIN attivato'); PD.render(); };
      const rp = $('[data-rmpin]'); if (rp) rp.onclick = () => { I.pinHash = ''; PD.save(); PD.toast('PIN disattivato'); PD.render(); };
    }
  };
})();
