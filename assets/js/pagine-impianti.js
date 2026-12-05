/* =========================================================
   PUBLIDREAM · Impianti, Preventivo, Occupazioni
   ========================================================= */
(function () {
  'use strict';
  const PD = window.PD;
  const esc = PD.esc;
  const A = PD.actions;
  const S = () => PD.S;

  /* =====================================================
     IMPIANTI
     ===================================================== */
  PD.ui.imp = PD.ui.imp || { q: '', comune: '', formato: '', tipo: '', stato: '', dal: '', al: '', vista: 'griglia', gruppi: true };

  function statoPer(imp) {
    const u = PD.ui.imp;
    if (u.dal && u.al && u.al >= u.dal) { const d = PD.disponibilita(imp, u.dal, u.al); return { k: d.k, label: d.label, sub: d.ov.map((o) => PD.occCliente(o)).join(', ') }; }
    return PD.stato(imp);
  }
  function filtraImpianti() {
    const u = PD.ui.imp;
    const toks = PD.norm(u.q).trim().split(/\s+/).filter(Boolean);
    return S().impianti.filter((i) => {
      if (u.comune && i.comune !== u.comune) return false;
      if (u.formato && i.formato !== u.formato) return false;
      if (u.tipo && i.tipo !== u.tipo) return false;
      if (toks.length) {
        const occ = PD.occAt(i.id, PD.today());
        const hay = PD.norm(`#${i.num} ${i.num} ${i.comune} ${i.localita} ${i.formato} ${i.lato} ${i.tipo} ${i.note || ''} ${occ ? PD.occCliente(occ) : ''}`);
        if (!toks.every((t) => (/^\d+$/.test(t) ? hay.split(/[\s#]+/).includes(t) || hay.includes(' ' + t) : hay.includes(t)))) return false;
      }
      if (u.stato) {
        const st = statoPer(i).k;
        if (u.stato === 'ok' && st !== 'ok') return false;
        if (u.stato === 'bad' && !['bad', 'warn', 'vio'].includes(st)) return false;
        if (u.stato === 'warn' && st !== 'warn') return false;
      }
      return true;
    });
  }
  const inBozza = (id) => !!(S().bozza && S().bozza.righe.some((r) => r.impiantoId === id));

  function cardImp(i, k) {
    const st = statoPer(i);
    return `<div class="card imp-card ${inBozza(i.id) ? 'in-quote' : ''}" style="--i:${Math.min(k, 30)}" data-imp="${i.id}">
      <div class="imp-photo"><img src="${i.foto}" alt="Impianto ${i.num}" loading="lazy">
        <div class="tl"><span class="tag num">#${i.num}</span><span class="tag num">${esc(i.formato)}</span>${i.tipo === 'Vela' ? '<span class="tag num">Vela</span>' : ''}</div>
        <div class="tr"><span class="pill ${st.k}">${esc(st.label)}</span></div>
        <div class="bl"><b>${esc(i.comune)}</b></div>
      </div>
      <div class="imp-body">
        <div class="imp-loc">${esc(i.localita)}</div>
        <div class="imp-foot"><span class="tag">${esc(i.lato)}</span>${st.sub ? `<span class="tiny muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:110px" title="${esc(st.sub)}">${esc(st.sub)}</span>` : ''}${PD.prezzoListino(i) ? `<span class="price">${PD.eur0(PD.prezzoListino(i))}<small>/${PD.unitaLabel()}</small></span>` : '<span class="price tiny muted" style="font-weight:500">prezzo libero</span>'}</div>
        <div class="imp-actions"><button class="btn btn-sm" data-q="${i.id}">${PD.icon(inBozza(i.id) ? 'check' : 'plus')}${inBozza(i.id) ? 'Nel preventivo' : 'Preventivo'}</button><button class="btn btn-sm" data-o="${i.id}">${PD.icon('gantt')}Occupa</button></div>
      </div>
    </div>`;
  }
  function rowImp(i) {
    const st = statoPer(i);
    return `<tr data-imp="${i.id}" style="cursor:pointer"><td><img class="thumb" src="${i.foto}" alt="" loading="lazy"></td><td><b>#${i.num}</b></td><td><b>${esc(i.comune)}</b><div class="tiny muted">${esc(i.localita)}</div></td><td>${esc(i.formato)}</td><td class="hide-m">${esc(i.lato)}</td><td><span class="pill ${st.k}">${esc(st.label)}</span>${st.sub ? `<div class="tiny muted">${esc(st.sub)}</div>` : ''}</td><td class="num hide-m">${PD.prezzoListino(i) ? PD.eur0(PD.prezzoListino(i)) + '<span class="tiny muted">/' + PD.unitaLabel() + '</span>' : '—'}</td><td class="act"><button class="btn btn-xs" data-q="${i.id}">${inBozza(i.id) ? '✓' : '+'} Prev.</button> <button class="btn btn-xs hide-m" data-o="${i.id}">Occupa</button></td></tr>`;
  }

  PD.pages.impianti = {
    render(view, params) {
      const u = PD.ui.imp;
      if (params && params.get('stato') !== null) u.stato = params.get('stato');
      const comuni = PD.comuni(), formati = PD.formati();
      view.innerHTML = `
        <div class="toolbar">
          <div class="search-box">${PD.icon('search')}<input class="input" data-k="q" value="${esc(u.q)}" placeholder="Cerca: numero, comune, via, cliente…"></div>
          <select class="select" data-k="comune" style="width:auto"><option value="">Tutti i comuni</option>${PD.opts(comuni, u.comune)}</select>
          <select class="select" data-k="formato" style="width:auto"><option value="">Tutti i formati</option>${PD.opts(formati, u.formato)}</select>
          <select class="select hide-m" data-k="tipo" style="width:auto"><option value="">Impianti e vele</option>${PD.opts(['Impianto', 'Vela'], u.tipo)}</select>
          <select class="select" data-k="stato" style="width:auto">${PD.opts([['', 'Tutti gli stati'], ['ok', 'Solo liberi'], ['bad', 'Solo occupati'], ['warn', 'In scadenza / parziali']], u.stato)}</select>
          <div class="seg"><button data-vista="griglia" class="${u.vista === 'griglia' ? 'on' : ''}" title="Griglia">${PD.icon('grid').replace('<svg', '<svg width="15" height="15"')}</button><button data-vista="lista" class="${u.vista === 'lista' ? 'on' : ''}" title="Lista">${PD.icon('list').replace('<svg', '<svg width="15" height="15"')}</button></div>
          <button class="btn btn-primary" data-new>${PD.icon('plus')}<span class="hide-m">Nuovo impianto</span></button>
        </div>
        <div class="avail-bar" style="margin-bottom:16px;flex-wrap:wrap">
          ${PD.icon('calendar').replace('<svg', '<svg width="18" height="18" style="color:var(--accent-2)"')}
          <b class="small">Verifica disponibilità</b>
          <span class="small muted">dal</span><input type="date" class="input input-sm" style="width:auto" data-k="dal" value="${u.dal}">
          <span class="small muted">al</span><input type="date" class="input input-sm" style="width:auto" data-k="al" value="${u.al}">
          <div class="chips dur-chips">${PD.durate().slice(0, 4).map(([g, l]) => `<button class="chip" data-dur="${g}">${l}</button>`).join('')}</div>
          ${u.dal ? `<button class="btn btn-ghost btn-sm" data-clear>${PD.icon('x')}Azzera</button>` : ''}
          <span class="spacer"></span>
          <label class="check small hide-m"><input type="checkbox" data-gruppi ${u.gruppi ? 'checked' : ''}>Raggruppa per comune</label>
        </div>
        <div class="summary-strip" data-sum></div>
        <div data-list></div>`;

      const list = view.querySelector('[data-list]'), sum = view.querySelector('[data-sum]');
      const draw = () => {
        const items = filtraImpianti();
        const all = S().impianti;
        const liberi = all.filter((i) => statoPer(i).k === 'ok').length;
        sum.innerHTML = `<span><b>${items.length}</b>impianti mostrati</span><span><b>${new Set(items.map((i) => i.comune)).size}</b>comuni</span><span><b style="color:var(--green)">${liberi}</b>liberi ${u.dal && u.al ? `dal ${PD.fd(u.dal, 'dm')} al ${PD.fd(u.al, 'dm')}` : 'oggi'}</span><span><b>${PD.num(items.reduce((s, i) => s + (+i.mq || 0), 0))}</b>m² di superficie</span>`;
        if (!items.length) { list.innerHTML = `<div class="card empty">${PD.icon('billboard')}Nessun impianto corrisponde ai filtri.</div>`; return; }
        if (u.vista === 'lista') {
          list.innerHTML = `<div class="card"><div class="table-wrap"><table class="tbl"><thead><tr><th></th><th>N.</th><th>Comune / località</th><th>Formato</th><th class="hide-m">Lato</th><th>Stato</th><th class="num hide-m">Listino</th><th></th></tr></thead><tbody>${items.map(rowImp).join('')}</tbody></table></div></div>`;
        } else if (u.gruppi && !u.q && !u.comune) {
          const g = {};
          items.forEach((i) => (g[i.comune] = g[i.comune] || []).push(i));
          let k = 0;
          list.innerHTML = Object.keys(g).sort((a, b) => a.localeCompare(b, 'it')).map((c) => `<div class="group-title"><h3>${esc(c)}</h3><span class="tag">${g[c].length}</span><span class="line"></span></div><div class="imp-grid">${g[c].map((i) => cardImp(i, k++)).join('')}</div>`).join('');
        } else list.innerHTML = `<div class="imp-grid">${items.map((i, k) => cardImp(i, k)).join('')}</div>`;
        bindList();
      };
      const bindList = () => {
        PD.$$('[data-imp]', list).forEach((el) => (el.onclick = (e) => { if (e.target.closest('[data-q],[data-o]')) return; A.apriImpianto(el.dataset.imp); }));
        PD.$$('[data-q]', list).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); A.toggleBozza(b.dataset.q); draw(); }));
        PD.$$('[data-o]', list).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); A.nuovaOccupazione({ impIds: [b.dataset.o], dal: u.dal || undefined, al: u.al || undefined }); }));
      };
      PD.$$('[data-k]', view).forEach((el) => {
        const ev = el.tagName === 'INPUT' && el.type !== 'date' ? 'input' : 'change';
        el.addEventListener(ev, PD.debounce(() => {
          u[el.dataset.k] = el.value;
          if (el.dataset.k === 'dal' && u.dal && (!u.al || u.al < u.dal)) { u.al = PD.add(u.dal, 29); view.querySelector('[data-k="al"]').value = u.al; }
          if (el.dataset.k === 'dal' || el.dataset.k === 'al') { PD.render(); return; }
          draw();
        }, ev === 'input' ? 120 : 0));
      });
      PD.$$('[data-dur]', view).forEach((b) => (b.onclick = () => { u.dal = u.dal || PD.today(); u.al = PD.add(u.dal, +b.dataset.dur - 1); PD.render(); }));
      const cl = view.querySelector('[data-clear]'); if (cl) cl.onclick = () => { u.dal = ''; u.al = ''; PD.render(); };
      PD.$$('[data-vista]', view).forEach((b) => (b.onclick = () => { u.vista = b.dataset.vista; PD.render(); }));
      view.querySelector('[data-gruppi]').onchange = (e) => { u.gruppi = e.target.checked; draw(); };
      view.querySelector('[data-new]').onclick = () => A.apriImpianto(null);
      draw();
    }
  };

  /* ---------------- scheda impianto (drawer) ---------------- */
  A.apriImpianto = (id) => {
    let imp = id ? PD.imp(id) : null;
    const nuovo = !imp;
    if (nuovo) {
      const num = Math.max(0, ...S().impianti.map((i) => +i.num || 0)) + 1;
      imp = { id: 'u' + PD.uid(), num, tipo: 'Impianto', formato: '6x3', mq: 18, comune: '', localita: '', lato: 'Monofacciale', foto: 'img/logo.svg', prezzo: null, note: '', illuminato: false, attivo: true };
    }
    const st = PD.stato(imp);
    const occ = nuovo ? [] : PD.occDi(imp.id);
    const t = PD.today();
    const fut = occ.filter((o) => o.al >= t), pas = occ.filter((o) => o.al < t).reverse().slice(0, 8);
    const lav = nuovo ? [] : S().lavori.filter((l) => l.impiantoId === imp.id || (l.impianti || []).includes(imp.id)).sort((a, b) => (b.data || '').localeCompare(a.data || '')).slice(0, 6);
    const tl = (o) => `<div class="tl-item" data-occ="${o.id}" style="--c:${o.stato === 'manutenzione' ? '#64748b' : PD.colorFor(PD.occCliente(o))}"><i></i><div style="flex:1;min-width:0"><b>${esc(PD.occCliente(o))}</b>${o.stato === 'opzione' ? ' <span class="pill vio nodot">opzione</span>' : ''}<div class="tiny muted">${PD.fd(o.dal)} → ${PD.fd(o.al)} · ${PD.diff(o.dal, o.al) + 1} gg${o.prezzo ? ' · ' + PD.eur(o.prezzo) : ''}</div></div>${PD.icon('right').replace('<svg', '<svg width="16" height="16"')}</div>`;
    let fotoNuova = null;
    PD.drawer({
      title: nuovo ? 'Nuovo impianto' : `Impianto #${imp.num}`,
      body: `
        <div class="drawer-photo"><img src="${imp.foto}" alt="" data-foto><div class="tl"><span class="tag num">#${imp.num}</span><span class="tag num">${esc(imp.formato)}</span><span class="tag num">${esc(imp.lato)}</span></div></div>
        ${nuovo ? '' : `<div class="row wrap" style="margin-bottom:14px"><span class="pill ${st.k}">${esc(st.label)}</span><span class="small muted">${esc(st.sub || '')}</span></div>
        <div class="row wrap" style="margin-bottom:18px">
          <button class="btn btn-sm btn-primary" data-qq>${PD.icon(inBozza(imp.id) ? 'check' : 'file')}${inBozza(imp.id) ? 'Nel preventivo' : 'Aggiungi al preventivo'}</button>
          <button class="btn btn-sm" data-oo>${PD.icon('gantt')}Cambia occupazione</button>
          <button class="btn btn-sm" data-ll>${PD.icon('brush')}Affissione</button>
        </div>`}
        ${PD.fields([
          { k: 'num', l: 'Numero', t: 'number', w: 'third', req: true },
          { k: 'tipo', l: 'Tipo', t: 'select', w: 'third', o: ['Impianto', 'Vela'] },
          { k: 'formato', l: 'Formato (m)', w: 'third', ph: '6x3', list: 'dl-formati' },
          { k: 'comune', l: 'Comune', w: 'half', req: true, list: 'dl-comuni' },
          { k: 'lato', l: 'Lato', t: 'select', w: 'half', o: ['Monofacciale', 'Fronte', 'Retro', 'Bifacciale'] },
          { k: 'localita', l: 'Località / posizione', t: 'textarea', rows: 2 },
          { k: 'prezzo', l: `Prezzo personalizzato (€ / ${PD.unitaLabel()})`, t: 'number', w: 'half', ph: PD.prezzoListino({ ...imp, prezzo: null }) ? `Listino: ${PD.prezzoListino({ ...imp, prezzo: null })} €` : 'Nessun listino per questo formato', step: '0.01' },
          { k: 'illuminato', l: 'Illuminato', t: 'check', w: 'third' },
          { k: 'attivo', l: 'Attivo', t: 'check', w: 'third' },
          { k: 'note', l: 'Note (permessi, proprietario terreno, scadenza autorizzazione…)', t: 'textarea', rows: 2 }
        ], { ...imp, prezzo: imp.prezzo ?? '' })}
        <datalist id="dl-comuni">${PD.comuni().map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
        <datalist id="dl-formati">${PD.formati().map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
        ${nuovo ? '' : `<div class="hr"></div><h4 style="margin-bottom:10px">Occupazioni in corso e future</h4><div class="timeline">${fut.length ? fut.map(tl).join('') : '<div class="small muted">Nessuna: impianto libero.</div>'}</div>
        ${pas.length ? `<h4 style="margin:18px 0 10px">Storico</h4><div class="timeline">${pas.map(tl).join('')}</div>` : ''}
        ${lav.length ? `<h4 style="margin:18px 0 10px">Lavori</h4><div class="timeline">${lav.map((l) => `<div class="tl-item" data-lav="${l.id}" style="--c:var(--c-lavori)"><i></i><div style="flex:1"><b>${esc(l.tipo)}</b> <span class="pill ${l.stato === 'fatto' ? 'ok' : 'warn'} nodot">${esc(l.stato)}</span><div class="tiny muted">${PD.fd(l.data)} ${esc(l.titolo || '')}</div></div></div>`).join('')}</div>` : ''}
        <div class="tiny dim" style="margin-top:16px">${imp.originale ? 'Foto originale: ' + esc(imp.originale) : ''}</div>`}`,
      foot: `${nuovo ? '' : `<button class="btn btn-danger" data-del>${PD.icon('trash')}</button>`}<button class="btn" data-foto-btn>${PD.icon('image')}Foto</button><span class="spacer"></span><button class="btn btn-primary" data-save>${PD.icon('check')}Salva</button>`,
      onMount: (dr) => {
        const $ = (s) => dr.querySelector(s);
        $('[data-foto-btn]').onclick = async () => {
          const f = await PD.pickFile('image/*'); if (!f) return;
          fotoNuova = await PD.imageToDataURL(f, 720);
          $('[data-foto]').src = fotoNuova;
        };
        $('[data-save]').onclick = () => {
          const f = PD.readFields(dr);
          if (!f.comune || !f.num) { PD.toast('Numero e comune sono obbligatori', 'err'); return; }
          if (S().impianti.some((x) => x.id !== imp.id && +x.num === +f.num)) { PD.toast(`Esiste già un impianto #${f.num}`, 'err'); return; }
          const m = String(f.formato).match(/(\d+(?:[.,]\d+)?)\s*x\s*(\d+(?:[.,]\d+)?)/i);
          Object.assign(imp, f, { prezzo: f.prezzo === '' ? null : +f.prezzo, mq: m ? Math.round(parseFloat(m[1].replace(',', '.')) * parseFloat(m[2].replace(',', '.')) * 100) / 100 : imp.mq });
          if (fotoNuova) imp.foto = fotoNuova;
          if (nuovo) S().impianti.push(imp);
          S().impianti.sort((a, b) => a.num - b.num);
          PD.save(); PD.closeDrawer(); PD.toast(nuovo ? 'Impianto creato' : 'Impianto aggiornato'); PD.render();
        };
        const del = $('[data-del]');
        if (del) del.onclick = async () => {
          const n = PD.occDi(imp.id).length;
          if (!(await PD.confirm({ title: `Eliminare l'impianto #${imp.num}?`, text: `Verrà rimosso dall'elenco${n ? ` insieme a ${n} occupazioni` : ''}. L'operazione non si può annullare.`, ok: 'Elimina', danger: true }))) return;
          S().impianti = S().impianti.filter((x) => x.id !== imp.id);
          S().occupazioni = S().occupazioni.filter((o) => o.impiantoId !== imp.id);
          if (imp.seed) S().seedRemoved.push(imp.id);
          if (S().bozza) S().bozza.righe = S().bozza.righe.filter((r) => r.impiantoId !== imp.id);
          PD.save(); PD.closeDrawer(); PD.render();
        };
        const qq = $('[data-qq]'); if (qq) qq.onclick = () => { A.toggleBozza(imp.id); PD.closeDrawer(); PD.render(); };
        const oo = $('[data-oo]'); if (oo) oo.onclick = () => { PD.closeDrawer(); A.nuovaOccupazione({ impIds: [imp.id] }); };
        const ll = $('[data-ll]'); if (ll) ll.onclick = () => { PD.closeDrawer(); A.nuovoLavoro({ impiantoId: imp.id, tipo: 'Affissione' }); };
        PD.$$('[data-occ]', dr).forEach((el) => (el.onclick = () => { PD.closeDrawer(); A.apriOccupazione(el.dataset.occ); }));
        PD.$$('[data-lav]', dr).forEach((el) => (el.onclick = () => { PD.closeDrawer(); A.apriLavoro(el.dataset.lav); }));
      }
    });
  };

  /* =====================================================
     PREVENTIVO
     ===================================================== */
  PD.ui.prev = PD.ui.prev || { q: '', comune: '', formato: '', soloLiberi: false };
  const prossimoLunedi = () => { const t = PD.today(); const d = PD.dow(t); return PD.add(t, d === 0 ? 7 : 7 - d); };
  function nuovaBozza() {
    return {
      id: null, numero: PD.nuovoNumeroPreventivo(), data: PD.today(), stato: 'bozza',
      clienteNome: '', clienteId: '', referente: '', telefono: '', email: '',
      dal: prossimoLunedi(), giorni: +S().impostazioni.unitaGiorni || 14,
      righe: [], extra: [], sconto: 0, iva: +S().impostazioni.iva, note: S().impostazioni.condizioni
    };
  }
  const bozza = () => (S().bozza = S().bozza || nuovaBozza());
  const fineRiga = (r) => PD.add(r.dal, Math.max(1, +r.giorni || 1) - 1);
  // prezzo unitario della riga (per periodo di listino) e totale calcolato
  const unitRiga = (r) => (r.unit === undefined || r.unit === null || r.unit === '' ? PD.prezzoListino(PD.imp(r.impiantoId)) : +r.unit);
  const prezzoRiga = (r) => PD.prezzoPeriodo(PD.imp(r.impiantoId), r.giorni, unitRiga(r));

  A.toggleBozza = (impId) => {
    const b = bozza();
    const i = b.righe.findIndex((r) => r.impiantoId === impId);
    const imp = PD.imp(impId);
    if (i >= 0) { b.righe.splice(i, 1); PD.toast(`#${imp.num} tolto dal preventivo`, 'info'); }
    else {
      const unit = b.unitAll !== undefined && b.unitAll !== '' ? +b.unitAll : PD.prezzoListino(imp);
      b.righe.push({ impiantoId: impId, dal: b.dal, giorni: b.giorni, unit, prezzo: PD.prezzoPeriodo(imp, b.giorni, unit), manuale: false });
      if (location.hash.indexOf('preventivo') < 0) PD.toast(`#${imp.num} ${imp.comune} aggiunto al preventivo (${b.righe.length})`, 'ok', { label: 'Apri', fn: () => (location.hash = '#/preventivo') });
    }
    PD.save({ silent: true });
  };
  A.apriPreventivo = (id) => {
    const p = S().preventivi.find((x) => x.id === id); if (!p) return;
    S().bozza = JSON.parse(JSON.stringify(p));
    PD.save({ silent: true });
    if (location.hash.startsWith('#/preventivo')) PD.render(); else location.hash = '#/preventivo';
  };

  function testoPreventivo(p, wa = true) {
    const T = PD.totaliPreventivo(p), az = S().azienda;
    const B = (s) => (wa ? `*${s}*` : s);
    const cl = p.clienteNome || PD.clienteNome(p.clienteId) || '';
    const L = [B(`Preventivo ${az.nome} n. ${p.numero}`), cl ? `Spett.le ${cl}` : '', `Data: ${PD.fd(p.data, 'num')}`, ''];
    p.righe.forEach((r) => { const i = PD.imp(r.impiantoId); if (i) L.push(`• #${i.num} ${i.comune} — ${i.formato} ${i.lato} — ${i.localita}\n   ${PD.fd(r.dal, 'num')} → ${PD.fd(fineRiga(r), 'num')} (${r.giorni} gg) — ${PD.eur(r.prezzo)}`); });
    (p.extra || []).forEach((x) => L.push(`• ${x.desc} × ${x.qta} — ${PD.eur((+x.qta || 0) * (+x.prezzo || 0))}`));
    L.push('', `Imponibile: ${PD.eur(T.lordo)}`);
    if (T.sconto) L.push(`Sconto ${p.sconto}%: −${PD.eur(T.sconto)}`, `Imponibile netto: ${PD.eur(T.imponibile)}`);
    L.push(`IVA ${p.iva}%: ${PD.eur(T.iva)}`, B(`Totale: ${PD.eur(T.totale)}`), '', `Valido fino al ${PD.fd(PD.add(p.data, +S().impostazioni.validitaPreventivo || 30), 'num')}.`, '', `${az.nome} — ${az.titolare}`, [az.telefono, az.email].filter(Boolean).join(' · '));
    return L.filter((x, k) => !(x === '' && L[k - 1] === '')).join('\n');
  }

  PD.stampaPreventivo = (p) => {
    const T = PD.totaliPreventivo(p), az = S().azienda;
    const cl = PD.cliente(p.clienteId) || {};
    const valido = PD.add(p.data, +S().impostazioni.validitaPreventivo || 30);
    const righe = p.righe.map((r, k) => {
      const i = PD.imp(r.impiantoId); if (!i) return '';
      return `<tr><td>${k + 1}</td><td><img src="${i.foto}" alt=""></td><td><b>#${i.num} · ${esc(i.comune)}</b><br><span style="color:#475569">${esc(i.localita)}</span></td><td>${esc(i.tipo)} ${esc(i.formato)}<br><span style="color:#475569">${esc(i.lato)}${i.illuminato ? ' · illuminato' : ''}</span></td><td>${PD.fd(r.dal, 'num')}<br>${PD.fd(fineRiga(r), 'num')}<br><span style="color:#475569">${r.giorni} giorni</span></td><td class="r"><b>${PD.eur(r.prezzo)}</b>${!r.manuale && unitRiga(r) ? `<br><span style="color:#475569">${PD.eur(unitRiga(r))} / ${PD.unitaLabel()}</span>` : ''}</td></tr>`;
    }).join('');
    const extra = (p.extra || []).map((x) => `<tr><td></td><td></td><td colspan="3"><b>${esc(x.desc)}</b> × ${x.qta} (${PD.eur(x.prezzo)} cad.)</td><td class="r"><b>${PD.eur((+x.qta || 0) * (+x.prezzo || 0))}</b></td></tr>`).join('');
    const area = document.getElementById('print-area');
    area.innerHTML = `<div class="pr-doc">
      <div class="pr-head"><div class="pr-brand"><img src="img/logo.svg" alt=""><div><h1>${esc(az.nome.toUpperCase())}</h1><small>Pubblicità esterna · Impianti pubblicitari · Vele · Affissioni</small></div></div>
        <div class="pr-meta"><h2>PREVENTIVO</h2><div>N. <b>${esc(p.numero)}</b></div><div>Data: ${PD.fd(p.data, 'num')}</div><div>Valido fino al: ${PD.fd(valido, 'num')}</div></div></div>
      <div class="pr-cols">
        <div class="pr-box"><h4>Fornitore</h4><b>${esc(az.nome)}</b><br>${esc(az.titolare)}${az.indirizzo ? '<br>' + esc(az.indirizzo) : ''}<br>Tel. ${esc([az.telefono, az.telefono2].filter(Boolean).join(' / '))}<br>${esc(az.email)}${az.piva ? '<br>P.IVA ' + esc(az.piva) : ''}</div>
        <div class="pr-box"><h4>Spett.le</h4><b>${esc(p.clienteNome || cl.nome || '')}</b>${p.referente ? '<br>Alla c.a. ' + esc(p.referente) : ''}${cl.indirizzo ? '<br>' + esc(cl.indirizzo) : ''}${p.telefono ? '<br>Tel. ' + esc(p.telefono) : ''}${p.email ? '<br>' + esc(p.email) : ''}${cl.piva ? '<br>P.IVA ' + esc(cl.piva) : ''}</div>
      </div>
      <table class="pr-table"><thead><tr><th>#</th><th>Foto</th><th>Impianto</th><th>Formato</th><th>Periodo</th><th class="r">Importo</th></tr></thead><tbody>${righe}${extra}</tbody></table>
      <div class="pr-tot"><div><span>Imponibile</span><span>${PD.eur(T.lordo)}</span></div>${T.sconto ? `<div><span>Sconto ${p.sconto}%</span><span>− ${PD.eur(T.sconto)}</span></div><div><span>Imponibile netto</span><span>${PD.eur(T.imponibile)}</span></div>` : ''}<div><span>IVA ${p.iva}%</span><span>${PD.eur(T.iva)}</span></div><div class="g"><span>TOTALE</span><span>${PD.eur(T.totale)}</span></div></div>
      ${p.note ? `<div class="pr-cond"><b>Condizioni</b>\n${esc(p.note)}</div>` : ''}
      ${az.iban ? `<div class="pr-cond" style="margin-top:8px"><b>Coordinate bancarie:</b> ${esc(az.iban)}</div>` : ''}
      <div class="pr-sign"><div>${esc(az.nome)} — ${esc(az.titolare)}</div><div>Timbro e firma per accettazione</div></div>
      <div class="pr-foot">${esc(az.nome)} · ${esc(az.telefono)} · ${esc(az.email)}</div></div>`;
    const old = document.title;
    document.title = `Preventivo ${p.numero.replace('/', '-')} ${p.clienteNome || ''}`.trim();
    const imgs = PD.$$('img', area);
    Promise.all(imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = r; })))).then(() => {
      setTimeout(() => { window.print(); setTimeout(() => (document.title = old), 500); }, 80);
    });
  };

  function salvaBozza(silent) {
    const b = bozza();
    if (!b.clienteNome) { PD.toast('Inserisci il nome del cliente', 'err'); return null; }
    if (!b.righe.length && !(b.extra || []).length) { PD.toast('Aggiungi almeno un impianto', 'err'); return null; }
    const c = PD.ensureCliente(b.clienteNome, { referente: b.referente, telefono: b.telefono, email: b.email });
    b.clienteId = c.id;
    if (!b.id) b.id = PD.uid();
    const copy = JSON.parse(JSON.stringify(b));
    const i = S().preventivi.findIndex((p) => p.id === b.id);
    if (i >= 0) S().preventivi[i] = copy; else S().preventivi.unshift(copy);
    PD.save();
    if (!silent) PD.toast(`Preventivo ${b.numero} salvato`);
    return copy;
  }

  async function accettaPreventivo() {
    const p = salvaBozza(true); if (!p) return;
    const conflitti = p.righe.map((r) => ({ r, ov: PD.occInRange(r.impiantoId, r.dal, fineRiga(r)) })).filter((x) => x.ov.length);
    const body = `<p style="margin-top:0">Verranno create <b>${p.righe.length}</b> occupazioni confermate per <b>${esc(p.clienteNome)}</b>.</p>
      ${conflitti.length ? `<div class="note warn" style="margin-bottom:12px"><b>${conflitti.length} impianti hanno già occupazioni nel periodo:</b><br>${conflitti.map((x) => { const i = PD.imp(x.r.impiantoId); return `#${i.num} ${esc(i.comune)}: ${x.ov.map((o) => `${esc(PD.occCliente(o))} (${PD.fd(o.dal, 'dm')}–${PD.fd(o.al, 'dm')})`).join(', ')}`; }).join('<br>')}</div>
      <label class="check" style="margin-bottom:10px"><input type="checkbox" name="sovrascrivi" checked>Sostituisci le occupazioni in conflitto (vengono accorciate o rimosse)</label>` : ''}
      <label class="check" style="margin-bottom:10px"><input type="checkbox" name="aff" checked>Crea l'attività di <b>affissione</b> il giorno di inizio</label>
      <label class="check"><input type="checkbox" name="def">Crea l'attività di <b>defissione</b> a fine campagna</label>`;
    PD.modal({
      title: 'Preventivo accettato', icon: 'check', body,
      foot: `<span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Crea occupazioni</button>`,
      onMount: (m, api) => {
        m.querySelector('[data-x]').onclick = api.close;
        m.querySelector('[data-ok]').onclick = () => {
          const f = PD.readFields(m);
          const T = PD.totaliPreventivo(p);
          const righeTot = T.righe || 1;
          const k = 1 - (+p.sconto || 0) / 100;
          let creati = 0, saltati = 0;
          p.righe.forEach((r) => {
            const al = fineRiga(r);
            if (PD.occInRange(r.impiantoId, r.dal, al).length) {
              if (f.sovrascrivi) PD.liberaPeriodo(r.impiantoId, r.dal, al);
              else { saltati++; return; }
            }
            const quotaExtra = T.righe ? (T.extra * (+r.prezzo || 0)) / righeTot : T.extra / p.righe.length;
            S().occupazioni.push({ id: PD.uid(), impiantoId: r.impiantoId, clienteId: p.clienteId, cliente: p.clienteNome, dal: r.dal, al, stato: 'confermata', prezzo: PD.round2(((+r.prezzo || 0) + quotaExtra) * k), note: `Preventivo ${p.numero}`, preventivoId: p.id });
            creati++;
          });
          const gruppi = {};
          p.righe.forEach((r) => { (gruppi[r.dal + '|' + fineRiga(r)] = gruppi[r.dal + '|' + fineRiga(r)] || []).push(r.impiantoId); });
          Object.entries(gruppi).forEach(([key, ids]) => {
            const [dal, al] = key.split('|');
            const nums = ids.map((id) => '#' + PD.imp(id).num).join(', ');
            if (f.aff) S().lavori.push({ id: PD.uid(), tipo: 'Affissione', titolo: `Campagna ${p.clienteNome}: ${nums}`, impiantoId: ids.length === 1 ? ids[0] : '', impianti: ids, clienteId: p.clienteId, cliente: p.clienteNome, data: dal, ora: '', operatore: '', stato: 'da fare', note: `Preventivo ${p.numero}` });
            if (f.def) S().lavori.push({ id: PD.uid(), tipo: 'Defissione', titolo: `Fine campagna ${p.clienteNome}: ${nums}`, impiantoId: ids.length === 1 ? ids[0] : '', impianti: ids, clienteId: p.clienteId, cliente: p.clienteNome, data: PD.add(al, 1), ora: '', operatore: '', stato: 'da fare', note: '' });
          });
          const sp = S().preventivi.find((x) => x.id === p.id); if (sp) sp.stato = 'accettato';
          S().bozza.stato = 'accettato';
          PD.save(); api.close();
          PD.toast(`${creati} occupazioni create${saltati ? `, ${saltati} saltate per conflitto` : ''}`, 'ok', { label: 'Vedi', fn: () => (location.hash = '#/occupazioni') });
          PD.render();
        };
      }
    });
  }

  const STATI_PREV = { bozza: ['muted', 'Bozza'], inviato: ['info', 'Inviato'], accettato: ['ok', 'Accettato'], rifiutato: ['bad', 'Rifiutato'] };

  PD.pages.preventivo = {
    render(view) {
      const u = PD.ui.prev;
      const b = bozza();
      view.innerHTML = `
        <div class="quote-layout">
          <div class="card">
            <div class="card-head"><h3>1 · Scegli gli impianti</h3><span class="sub">clicca per aggiungerli uno a uno</span></div>
            <div class="toolbar" style="padding:0 16px;margin-bottom:10px">
              <div class="search-box">${PD.icon('search')}<input class="input" data-pk="q" value="${esc(u.q)}" placeholder="Numero, comune, via…"></div>
              <select class="select" data-pk="comune" style="width:auto"><option value="">Tutti i comuni</option>${PD.opts(PD.comuni(), u.comune)}</select>
              <select class="select" data-pk="formato" style="width:auto"><option value="">Formati</option>${PD.opts(PD.formati(), u.formato)}</select>
              <label class="check small"><input type="checkbox" data-libero ${u.soloLiberi ? 'checked' : ''}>Solo liberi nel periodo</label>
            </div>
            <div class="pick-list" data-picks></div>
          </div>
          <div class="card quote-card" data-quote></div>
        </div>
        <div class="card" style="margin-top:18px" data-saved></div>`;
      const picks = view.querySelector('[data-picks]'), quote = view.querySelector('[data-quote]'), saved = view.querySelector('[data-saved]');

      const drawPicks = () => {
        const b = bozza();
        const al = PD.add(b.dal, Math.max(1, +b.giorni || 1) - 1);
        const toks = PD.norm(u.q).trim().split(/\s+/).filter(Boolean);
        const items = S().impianti.filter((i) => i.attivo !== false).filter((i) => {
          if (u.comune && i.comune !== u.comune) return false;
          if (u.formato && i.formato !== u.formato) return false;
          if (toks.length) { const h = PD.norm(`#${i.num} ${i.num} ${i.comune} ${i.localita} ${i.formato} ${i.lato}`); if (!toks.every((t) => h.includes(t))) return false; }
          if (u.soloLiberi && PD.disponibilita(i, b.dal, al).k !== 'ok') return false;
          return true;
        });
        const nq = u.q.trim().replace('#', '');
        if (/^\d+$/.test(nq)) items.sort((x, y) => (String(y.num) === nq) - (String(x.num) === nq));
        picks.innerHTML = items.length ? items.map((i) => {
          const on = b.righe.some((r) => r.impiantoId === i.id);
          const d = PD.disponibilita(i, b.dal, al);
          return `<div class="pick ${on ? 'on' : ''}" data-pick="${i.id}"><img class="thumb" src="${i.foto}" alt="" loading="lazy"><div class="p-main"><b>#${i.num} · ${esc(i.comune)} <span class="tag">${esc(i.formato)}</span></b><small>${esc(i.lato)} · ${esc(i.localita)}</small></div><span class="pill ${d.k} hide-m" title="${esc(d.ov.map((o) => PD.occCliente(o) + ' ' + PD.fd(o.dal, 'dm') + '–' + PD.fd(o.al, 'dm')).join(', '))}">${esc(d.label)}</span><b class="hide-m" style="font-family:var(--font-d);min-width:64px;text-align:right">${PD.prezzoListino(i) ? PD.eur0(PD.prezzoListino(i)) : '<span class="muted">—</span>'}</b><span class="add">${PD.icon(on ? 'check' : 'plus')}</span></div>`;
        }).join('') : '<div class="empty">Nessun impianto trovato</div>';
        PD.$$('[data-pick]', picks).forEach((el) => (el.onclick = () => { A.toggleBozza(el.dataset.pick); drawPicks(); drawQuote(); }));
      };

      const totHTML = (b) => {
        const T = PD.totaliPreventivo(b);
        return `<div><span class="muted">Impianti (${b.righe.length})</span><span>${PD.eur(T.righe)}</span></div>${T.extra ? `<div><span class="muted">Voci extra</span><span>${PD.eur(T.extra)}</span></div>` : ''}${T.sconto ? `<div><span class="muted">Sconto ${b.sconto}%</span><span>− ${PD.eur(T.sconto)}</span></div>` : ''}<div><span class="muted">Imponibile</span><span>${PD.eur(T.imponibile)}</span></div><div><span class="muted">IVA ${b.iva}%</span><span>${PD.eur(T.iva)}</span></div><div class="grand"><span>Totale</span><span>${PD.eur(T.totale)}</span></div>`;
      };

      const drawQuote = () => {
        const b = bozza();
        const fine = PD.add(b.dal, Math.max(1, +b.giorni || 1) - 1);
        const [sk, sl] = STATI_PREV[b.stato] || STATI_PREV.bozza;
        quote.innerHTML = `
          <div class="card-head"><div><div class="eyebrow">2 · Preventivo</div><h3 style="margin-top:3px">N. ${esc(b.numero)}</h3></div><span class="pill ${sk}">${sl}</span>
            <div class="right"><button class="btn btn-sm btn-ghost" data-newq>${PD.icon('plus')}Nuovo</button></div></div>
          <div class="q-section"><h4>${PD.icon('user').replace('<svg', '<svg width="14" height="14"')}Cliente</h4>
            <div class="form-grid">
              <label class="fld two3"><span>Ragione sociale / nome *</span><input class="input" data-b="clienteNome" list="dl-clienti" value="${esc(b.clienteNome)}" placeholder="Nome del cliente" autocomplete="off"></label>
              <label class="fld third"><span>Data</span><input class="input" type="date" data-b="data" value="${b.data}"></label>
              <label class="fld third"><span>Referente</span><input class="input" data-b="referente" value="${esc(b.referente)}"></label>
              <label class="fld third"><span>Telefono</span><input class="input" data-b="telefono" value="${esc(b.telefono)}" inputmode="tel"></label>
              <label class="fld third"><span>Email</span><input class="input" data-b="email" value="${esc(b.email)}" inputmode="email"></label>
            </div>${PD.clientiDatalist()}
          </div>
          <div class="q-section"><h4>${PD.icon('calendar').replace('<svg', '<svg width="14" height="14"')}Periodo della campagna</h4>
            <div class="row wrap">
              <label class="fld" style="width:auto;grid-column:auto"><span>Data di partenza</span><input class="input" type="date" data-b="dal" value="${b.dal}"></label>
              <label class="fld" style="width:96px;grid-column:auto"><span>Giorni</span><input class="input" type="number" min="1" data-b="giorni" value="${b.giorni}"></label>
              <div class="fld" style="width:auto;grid-column:auto"><span>Fine</span><div style="height:38px;display:flex;align-items:center;font-weight:600">${PD.fd(fine)}</div></div>
            </div>
            <div class="chips dur-chips" style="margin-top:10px">${PD.durate().map(([g, l]) => `<button class="chip ${+b.giorni === g ? 'on' : ''}" data-g="${g}">${l}</button>`).join('')}</div>
            <div class="row wrap" style="margin-top:12px;align-items:flex-end">
              <label class="fld" style="width:170px;grid-column:auto"><span>Prezzo € / ${PD.unitaLabel()} per tutti</span><input class="input input-sm" type="number" step="0.01" min="0" data-unitall value="${b.unitAll ?? ''}" placeholder="vuoto = listino"></label>
              <button class="btn btn-sm" data-applyunit ${b.righe.length ? '' : 'disabled'}>${PD.icon('euro')}Applica a tutti gli impianti</button>
            </div>
            ${b.righe.some((r) => r.dal !== b.dal || +r.giorni !== +b.giorni) ? `<button class="btn btn-sm" style="margin-top:10px" data-applyall>${PD.icon('refresh')}Applica questo periodo a tutti gli impianti</button>` : ''}
          </div>
          <div class="q-section"><h4>${PD.icon('billboard').replace('<svg', '<svg width="14" height="14"')}Impianti selezionati <span class="tag">${b.righe.length}</span></h4>
            ${b.righe.length ? `<div class="ql-h"><span>Partenza</span><span>Giorni</span><span>€ / ${PD.unitaLabel()}</span><span>Totale €</span><span></span></div>` : ''}
            <div class="q-lines">${b.righe.length ? b.righe.map((r, k) => {
              const i = PD.imp(r.impiantoId); if (!i) return '';
              const ov = PD.occInRange(i.id, r.dal, fineRiga(r));
              return `<div class="q-line"><img class="thumb" src="${i.foto}" alt=""><div class="ql-t"><b>#${i.num} · ${esc(i.comune)}</b><small>${esc(i.formato)} ${esc(i.lato)} · ${PD.prezzoListino(i) ? 'listino ' + PD.eur0(PD.prezzoListino(i)) + '/' + PD.unitaLabel() : 'nessun listino: inserisci il prezzo'}</small></div><span class="tiny muted">${PD.fd(r.dal, 'dm')} → ${PD.fd(fineRiga(r), 'dm')}</span>
                <div class="ql-f"><input class="input input-sm" type="date" data-r="${k}" data-f="dal" value="${r.dal}" title="Partenza"><input class="input input-sm" type="number" min="1" data-r="${k}" data-f="giorni" value="${r.giorni}" title="Giorni"><input class="input input-sm" type="number" step="0.01" min="0" data-r="${k}" data-f="unit" value="${unitRiga(r) || ''}" placeholder="€" title="Prezzo per ${PD.unitaLabel()}" style="text-align:right"><input class="input input-sm" type="number" step="0.01" min="0" data-r="${k}" data-f="prezzo" value="${r.prezzo || ''}" placeholder="€" title="Totale €${r.manuale ? ' (modificato a mano)' : ''}" style="text-align:right;${r.manuale ? 'border-color:var(--amber)' : ''}"><button class="icon-btn sm" data-rm="${k}" title="Rimuovi">${PD.icon('x')}</button></div>
                ${ov.length ? `<div class="warn-line">⚠ Occupato: ${ov.map((o) => `${esc(PD.occCliente(o))} ${PD.fd(o.dal, 'dm')}–${PD.fd(o.al, 'dm')}`).join(', ')}</div>` : ''}</div>`;
            }).join('') : `<div class="empty small" style="padding:20px">${PD.icon('billboard')}Seleziona gli impianti dall'elenco a sinistra</div>`}</div>
          </div>
          <div class="q-section"><h4>${PD.icon('tag').replace('<svg', '<svg width="14" height="14"')}Voci extra <button class="btn btn-xs" data-addx style="margin-left:auto">${PD.icon('plus')}Aggiungi</button></h4>
            ${(b.extra || []).map((x, k) => `<div class="row" style="margin-bottom:6px"><input class="input input-sm" data-x="${k}" data-f="desc" value="${esc(x.desc)}" placeholder="Es. Stampa manifesti 6x3"><input class="input input-sm" type="number" min="0" data-x="${k}" data-f="qta" value="${x.qta}" style="width:64px" title="Quantità"><input class="input input-sm" type="number" step="0.01" data-x="${k}" data-f="prezzo" value="${x.prezzo}" style="width:96px;text-align:right" title="Prezzo cad."><button class="icon-btn sm" data-rmx="${k}">${PD.icon('x')}</button></div>`).join('') || '<div class="tiny muted">Stampa, affissione, grafica, permessi comunali…</div>'}
          </div>
          <div class="q-section">
            <div class="row" style="margin-bottom:12px"><label class="fld" style="width:110px"><span>Sconto %</span><input class="input input-sm" type="number" min="0" max="100" step="0.5" data-b="sconto" value="${b.sconto}"></label><label class="fld" style="width:90px"><span>IVA %</span><input class="input input-sm" type="number" min="0" data-b="iva" value="${b.iva}"></label>
              <label class="fld" style="width:140px;margin-left:auto"><span>Stato</span><select class="select input-sm" data-b="stato">${PD.opts(Object.entries(STATI_PREV).map(([k, v]) => [k, v[1]]), b.stato)}</select></label></div>
            <div class="totals" data-tot>${totHTML(b)}</div>
          </div>
          <div class="q-section"><details><summary class="small muted" style="cursor:pointer">Note e condizioni (stampate sul PDF)</summary><textarea class="input" data-b="note" rows="4" style="margin-top:8px">${esc(b.note)}</textarea></details></div>
          <div class="q-section row wrap">
            <button class="btn btn-primary" data-print>${PD.icon('printer')}PDF / Stampa</button>
            <button class="btn" data-save>${PD.icon('save')}Salva</button>
            <button class="btn btn-wa" data-wa title="Invia al cliente su WhatsApp">${PD.icon('whatsapp')}</button>
            <button class="btn btn-gm" data-gm title="Invia al cliente via Gmail">${PD.icon('mail')}</button>
            <span class="spacer"></span>
            <button class="btn btn-violet" data-acc ${b.righe.length ? '' : 'disabled'}>${PD.icon('check')}Accettato → occupa</button>
          </div>`;
        bindQuote();
      };

      const bindQuote = () => {
        const b = bozza();
        const persist = PD.debounce(() => PD.save({ silent: true }), 400);
        PD.$$('[data-b]', quote).forEach((el) => {
          const k = el.dataset.b;
          el.addEventListener('input', () => {
            b[k] = el.type === 'number' ? (el.value === '' ? 0 : +el.value) : el.value;
            if (k === 'clienteNome') { const c = PD.trovaCliente(el.value); if (c) { ['referente', 'telefono', 'email'].forEach((f) => { if (!b[f] && c[f]) { b[f] = c[f]; const inp = quote.querySelector(`[data-b="${f}"]`); if (inp) inp.value = c[f]; } }); } }
            quote.querySelector('[data-tot]').innerHTML = totHTML(b);
            persist();
          });
          if (['dal', 'giorni', 'stato'].includes(k)) el.addEventListener('change', () => {
            if (k === 'dal' || k === 'giorni') {
              b.giorni = Math.max(1, +b.giorni || 1);
              // le righe che seguono il periodo comune vengono aggiornate
              b.righe.forEach((r) => { if (r.segue !== false) { r.dal = b.dal; r.giorni = b.giorni; if (!r.manuale) r.prezzo = prezzoRiga(r); } });
            }
            PD.save({ silent: true }); drawQuote(); drawPicks();
          });
        });
        PD.$$('[data-g]', quote).forEach((c) => (c.onclick = () => { b.giorni = +c.dataset.g; b.righe.forEach((r) => { if (r.segue !== false) { r.dal = b.dal; r.giorni = b.giorni; if (!r.manuale) r.prezzo = prezzoRiga(r); } }); PD.save({ silent: true }); drawQuote(); drawPicks(); }));
        const ua = quote.querySelector('[data-unitall]');
        ua.addEventListener('input', () => { b.unitAll = ua.value === '' ? '' : +ua.value; persist(); });
        quote.querySelector('[data-applyunit]').onclick = () => {
          b.righe.forEach((r) => { r.unit = b.unitAll === undefined ? '' : b.unitAll; r.manuale = false; r.prezzo = prezzoRiga(r); });
          PD.save({ silent: true }); drawQuote();
          PD.toast(b.unitAll === '' || b.unitAll === undefined ? 'Prezzi di listino ripristinati' : `Prezzo ${PD.eur(b.unitAll)} / ${PD.unitaLabel()} applicato a tutti`);
        };
        const aa = quote.querySelector('[data-applyall]');
        if (aa) aa.onclick = () => { b.righe.forEach((r) => { r.dal = b.dal; r.giorni = b.giorni; r.segue = true; if (!r.manuale) r.prezzo = prezzoRiga(r); }); PD.save({ silent: true }); drawQuote(); drawPicks(); };
        PD.$$('[data-r]', quote).forEach((el) => {
          const r = b.righe[+el.dataset.r], f = el.dataset.f;
          el.addEventListener('input', () => {
            if (f === 'prezzo') { r.prezzo = +el.value || 0; r.manuale = true; el.style.borderColor = 'var(--amber)'; }
            if (f === 'unit') {
              r.unit = el.value === '' ? '' : +el.value; r.manuale = false;
              r.prezzo = prezzoRiga(r);
              const tot = quote.querySelector(`[data-r="${el.dataset.r}"][data-f="prezzo"]`); if (tot) { tot.value = r.prezzo || ''; tot.style.borderColor = ''; }
            }
            quote.querySelector('[data-tot]').innerHTML = totHTML(b); persist();
          });
          el.addEventListener('change', () => {
            if (f === 'dal') { r.dal = el.value || b.dal; r.segue = false; }
            if (f === 'giorni') { r.giorni = Math.max(1, +el.value || 1); r.segue = false; if (!r.manuale) r.prezzo = prezzoRiga(r); }
            PD.save({ silent: true });
            if (f === 'dal' || f === 'giorni') drawQuote(); // prezzi già aggiornati mentre scrivi
          });
        });
        PD.$$('[data-rm]', quote).forEach((x) => (x.onclick = () => { b.righe.splice(+x.dataset.rm, 1); PD.save({ silent: true }); drawQuote(); drawPicks(); }));
        quote.querySelector('[data-addx]').onclick = () => { b.extra = b.extra || []; b.extra.push({ desc: '', qta: 1, prezzo: 0 }); drawQuote(); const ins = PD.$$('[data-f="desc"]', quote); ins[ins.length - 1]?.focus(); };
        PD.$$('[data-x]', quote).forEach((el) => el.addEventListener('input', () => { const x = b.extra[+el.dataset.x]; x[el.dataset.f] = el.type === 'number' ? +el.value || 0 : el.value; quote.querySelector('[data-tot]').innerHTML = totHTML(b); persist(); }));
        PD.$$('[data-rmx]', quote).forEach((x) => (x.onclick = () => { b.extra.splice(+x.dataset.rmx, 1); PD.save({ silent: true }); drawQuote(); }));
        quote.querySelector('[data-newq]').onclick = async () => {
          if (b.righe.length && !b.id && !(await PD.confirm({ title: 'Iniziare un nuovo preventivo?', text: 'Il preventivo corrente non è stato salvato.', ok: 'Nuovo preventivo' }))) return;
          S().bozza = nuovaBozza(); PD.save({ silent: true }); drawQuote(); drawPicks();
        };
        quote.querySelector('[data-print]').onclick = () => { if (!b.righe.length) { PD.toast('Aggiungi almeno un impianto', 'err'); return; } const p = salvaBozza(true) || b; drawSaved(); PD.stampaPreventivo(p); };
        quote.querySelector('[data-save]').onclick = () => { if (salvaBozza()) { drawQuote(); drawSaved(); } };
        quote.querySelector('[data-wa]').onclick = () => { const p = salvaBozza(true); if (!p) return; if (b.stato === 'bozza') { b.stato = 'inviato'; salvaBozza(true); } drawQuote(); drawSaved(); PD.avv.open(PD.avv.waLink(testoPreventivo(p, true), b.telefono)); };
        quote.querySelector('[data-gm]').onclick = () => { const p = salvaBozza(true); if (!p) return; if (b.stato === 'bozza') { b.stato = 'inviato'; salvaBozza(true); } drawQuote(); drawSaved(); PD.avv.open(PD.avv.gmailLink(b.email, `Preventivo ${S().azienda.nome} n. ${p.numero}`, `Gentile ${b.referente || b.clienteNome},\nle invio il preventivo richiesto.\n\n${testoPreventivo(p, false)}`)); PD.toast('Suggerimento: allega il PDF salvato con «PDF / Stampa»', 'info'); };
        quote.querySelector('[data-acc]').onclick = accettaPreventivo;
      };

      const drawSaved = () => {
        const list = S().preventivi;
        saved.innerHTML = `<div class="card-head"><h3>Preventivi salvati</h3><span class="sub">${list.length} totali · ${list.filter((p) => p.stato === 'accettato').length} accettati</span></div>
          ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>N.</th><th>Data</th><th>Cliente</th><th class="hide-m">Impianti</th><th class="hide-m">Periodo</th><th class="num">Totale</th><th>Stato</th><th></th></tr></thead><tbody>${list.map((p) => {
            const [k, l] = STATI_PREV[p.stato] || STATI_PREV.bozza;
            const dals = p.righe.map((r) => r.dal).sort();
            return `<tr data-open="${p.id}" style="cursor:pointer"><td><b>${esc(p.numero)}</b></td><td>${PD.fd(p.data)}</td><td>${esc(p.clienteNome)}</td><td class="hide-m">${p.righe.length}</td><td class="hide-m">${dals.length ? PD.fd(dals[0], 'dm') : '—'}</td><td class="num"><b>${PD.eur(PD.totaliPreventivo(p).totale)}</b></td><td><span class="pill ${k}">${l}</span></td><td class="act"><button class="btn btn-xs" data-print2="${p.id}" title="PDF">${PD.icon('printer')}</button> <button class="btn btn-xs" data-dup="${p.id}" title="Duplica">${PD.icon('copy')}</button> <button class="btn btn-xs btn-danger" data-delp="${p.id}" title="Elimina">${PD.icon('trash')}</button></td></tr>`;
          }).join('')}</tbody></table></div>` : `<div class="empty">${PD.icon('file')}Nessun preventivo salvato. Quelli che salvi compaiono qui.</div>`}`;
        PD.$$('[data-open]', saved).forEach((tr) => (tr.onclick = (e) => { if (e.target.closest('button')) return; A.apriPreventivo(tr.dataset.open); }));
        PD.$$('[data-print2]', saved).forEach((x) => (x.onclick = () => PD.stampaPreventivo(S().preventivi.find((p) => p.id === x.dataset.print2))));
        PD.$$('[data-dup]', saved).forEach((x) => (x.onclick = () => { const p = S().preventivi.find((q) => q.id === x.dataset.dup); S().bozza = { ...JSON.parse(JSON.stringify(p)), id: null, numero: PD.nuovoNumeroPreventivo(), data: PD.today(), stato: 'bozza' }; PD.save({ silent: true }); PD.render(); PD.toast('Preventivo duplicato: modifica e salva'); }));
        PD.$$('[data-delp]', saved).forEach((x) => (x.onclick = async () => { const p = S().preventivi.find((q) => q.id === x.dataset.delp); if (!(await PD.confirm({ title: `Eliminare il preventivo ${p.numero}?`, text: 'Le occupazioni già create restano.', ok: 'Elimina', danger: true }))) return; S().preventivi = S().preventivi.filter((q) => q.id !== p.id); if (S().bozza && S().bozza.id === p.id) S().bozza.id = null; PD.save(); drawSaved(); }));
      };

      PD.$$('[data-pk]', view).forEach((el) => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', PD.debounce(() => { u[el.dataset.pk] = el.value; drawPicks(); }, 100)));
      view.querySelector('[data-libero]').onchange = (e) => { u.soloLiberi = e.target.checked; drawPicks(); };
      drawPicks(); drawQuote(); drawSaved();
    }
  };

  /* =====================================================
     OCCUPAZIONI
     ===================================================== */
  PD.ui.occ = PD.ui.occ || { start: PD.add(PD.today(), -3), span: 60, q: '', comune: '', tab: 'attive', lq: '' };

  // applica un cambio di occupazione a più impianti
  PD.applicaOccupazione = (o) => new Promise((resolve) => {
    const { impIds, clienteNome, stato, dal, al, prezzo, note, affissione, defissione, telefono } = o;
    if (!impIds.length) { PD.toast('Seleziona almeno un impianto', 'err'); return resolve(false); }
    if (!PD.validISO(dal) || !PD.validISO(al) || al < dal) { PD.toast('Controlla le date', 'err'); return resolve(false); }
    if (stato !== 'libera' && stato !== 'manutenzione' && !clienteNome) { PD.toast('Inserisci a chi assegni gli impianti', 'err'); return resolve(false); }
    const snapshot = JSON.stringify({ o: S().occupazioni, l: S().lavori, c: S().clienti });
    const undo = { label: 'Annulla', fn: () => { const s = JSON.parse(snapshot); S().occupazioni = s.o; S().lavori = s.l; S().clienti = s.c; PD.save(); PD.render(); PD.toast('Modifica annullata', 'info'); } };
    const giorni = PD.diff(dal, al) + 1;
    if (stato === 'libera') {
      let n = 0; impIds.forEach((id) => (n += PD.liberaPeriodo(id, dal, al)));
      PD.save(); PD.toast(n ? `Impianti liberati dal ${PD.fd(dal, 'dm')} al ${PD.fd(al, 'dm')}` : 'Gli impianti erano già liberi', 'ok', n ? undo : null);
      return resolve(true);
    }
    const conflitti = impIds.map((id) => ({ id, ov: PD.occInRange(id, dal, al) })).filter((x) => x.ov.length);
    const esegui = () => {
      const c = stato === 'manutenzione' ? null : PD.ensureCliente(clienteNome, { telefono });
      impIds.forEach((id) => PD.liberaPeriodo(id, dal, al));
      const tot = prezzo === '' || prezzo === undefined || prezzo === null ? null : +prezzo;
      impIds.forEach((id) => {
        const imp = PD.imp(id);
        S().occupazioni.push({
          id: PD.uid(), impiantoId: id, clienteId: c ? c.id : '', cliente: c ? c.nome : '', dal, al, stato,
          prezzo: stato === 'manutenzione' ? 0 : tot !== null ? PD.round2(tot / impIds.length) : PD.prezzoPeriodo(imp, giorni), note: note || ''
        });
      });
      if (stato !== 'manutenzione') {
        const nums = impIds.map((id) => '#' + PD.imp(id).num).join(', ');
        const base = { impiantoId: impIds.length === 1 ? impIds[0] : '', impianti: [...impIds], clienteId: c.id, cliente: c.nome, ora: '', operatore: '', stato: 'da fare', note: '' };
        if (affissione) S().lavori.push({ id: PD.uid(), tipo: 'Affissione', titolo: `Campagna ${c.nome}: ${nums}`, data: dal, ...base });
        if (defissione) S().lavori.push({ id: PD.uid(), tipo: 'Defissione', titolo: `Fine campagna ${c.nome}: ${nums}`, data: PD.add(al, 1), ...base });
      }
      PD.save();
      PD.toast(`${impIds.length} ${impIds.length === 1 ? 'impianto assegnato' : 'impianti assegnati'} ${stato === 'manutenzione' ? 'a manutenzione' : 'a ' + esc(clienteNome)} per ${giorni} giorni`, 'ok', undo);
      resolve(true);
    };
    if (!conflitti.length) return esegui();
    PD.modal({
      title: 'Ci sono sovrapposizioni', icon: 'alert',
      body: `<p style="margin-top:0">Questi impianti sono già occupati in parte del periodo <b>${PD.fd(dal)} → ${PD.fd(al)}</b>:</p><div class="timeline">${conflitti.map((x) => { const i = PD.imp(x.id); return `<div class="tl-item" style="--c:var(--red)"><i></i><div><b>#${i.num} ${esc(i.comune)}</b><div class="tiny muted">${x.ov.map((o) => `${esc(PD.occCliente(o))}: ${PD.fd(o.dal, 'dm')} → ${PD.fd(o.al, 'dm')}`).join(' · ')}</div></div></div>`; }).join('')}</div><p class="small muted">Con «Sostituisci» le occupazioni esistenti vengono accorciate (o rimosse) solo per i giorni che si sovrappongono.</p>`,
      foot: `<span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-danger" data-ok>Sostituisci</button>`,
      onMount: (m, api) => { m.querySelector('[data-x]').onclick = () => { api.close(); resolve(false); }; m.querySelector('[data-ok]').onclick = () => { api.close(); esegui(); }; }
    });
  });

  // modulo "Cambia occupazione" (usato nella pagina e nel popup)
  PD.occForm = (host, preset = {}, onDone) => {
    const dal0 = preset.dal || PD.today();
    const al0 = preset.al || PD.add(dal0, (preset.giorni || +S().impostazioni.unitaGiorni || 14) - 1);
    host.innerHTML = `
      <div class="form-grid">
        <div class="fld"><span>Impianti *</span><div data-picker></div></div>
        <label class="fld two3"><span>A chi (cliente) *</span><input class="input" name="cliente" list="dl-clienti" placeholder="Nome cliente" value="${esc(preset.cliente || '')}" autocomplete="off"></label>
        <label class="fld third"><span>Tipo</span><select class="select" name="stato">${PD.opts([['confermata', 'Occupato (confermato)'], ['opzione', 'Opzionato / prenotato'], ['manutenzione', 'Manutenzione'], ['libera', 'Libera (togli occupazioni)']], preset.stato || 'confermata')}</select></label>
        <label class="fld third"><span>Dal</span><input class="input" type="date" name="dal" value="${dal0}"></label>
        <label class="fld third"><span>Per quanti giorni</span><input class="input" type="number" min="1" name="giorni" value="${PD.diff(dal0, al0) + 1}"></label>
        <label class="fld third"><span>Al</span><input class="input" type="date" name="al" value="${al0}"></label>
        <div class="fld"><div class="chips dur-chips">${[[7, '1 sett.'], ...PD.durate().filter(([g]) => g !== 7)].map(([g, l]) => `<button type="button" class="chip" data-g="${g}">${l}</button>`).join('')}</div></div>
        <label class="fld half"><span>Prezzo totale (€)</span><input class="input" type="number" step="0.01" name="prezzo" placeholder="Vuoto = calcolato dal listino"></label>
        <label class="fld half"><span>Note</span><input class="input" name="note" placeholder="Es. contratto firmato, grafica da ricevere…"></label>
        <label class="fld half check"><input type="checkbox" name="affissione" checked><span style="color:var(--txt)">Crea affissione il giorno di inizio</span></label>
        <label class="fld half check"><input type="checkbox" name="defissione"><span style="color:var(--txt)">Crea defissione a fine periodo</span></label>
      </div>${PD.clientiDatalist()}
      <div class="avail-bar" style="margin-top:14px" data-preview></div>`;
    let ids = [...(preset.impIds || [])];
    const $ = (s) => host.querySelector(s);
    const picker = PD.impPicker($('[data-picker]'), { selected: ids, onChange: (s) => { ids = s; preview(); } });
    const preview = () => {
      const f = PD.readFields(host);
      const ok = PD.validISO(f.dal) && PD.validISO(f.al) && f.al >= f.dal;
      const g = ok ? PD.diff(f.dal, f.al) + 1 : 0;
      const conf = ok ? ids.filter((id) => PD.occInRange(id, f.dal, f.al).length).length : 0;
      const list = ids.reduce((s, id) => s + PD.prezzoPeriodo(PD.imp(id), g), 0);
      ['cliente', 'affissione', 'defissione', 'prezzo'].forEach((n) => { const el = host.querySelector(`[name="${n}"]`); const fl = el.closest('.fld'); fl.style.opacity = f.stato === 'libera' || (f.stato === 'manutenzione' && n !== 'prezzo') ? '.35' : ''; });
      $('[data-preview]').innerHTML = ids.length && ok
        ? `${PD.icon('info').replace('<svg', '<svg width="18" height="18" style="color:var(--accent-2);flex:none"')}<span class="small"><b>${ids.length}</b> impianti · <b>${PD.fd(f.dal)}</b> → <b>${PD.fd(f.al)}</b> (${g} giorni)${f.stato === 'confermata' || f.stato === 'opzione' ? ` · listino ${PD.eur(list)}` : ''}${conf ? ` · <span style="color:#ff8aa3">⚠ ${conf} con sovrapposizioni</span>` : ' · <span style="color:#4ade80">nessuna sovrapposizione</span>'}</span>`
        : `<span class="small muted">Scegli gli impianti e il periodo: vedrai qui il riepilogo prima di applicare.</span>`;
    };
    const dal = $('[name="dal"]'), al = $('[name="al"]'), gg = $('[name="giorni"]');
    dal.addEventListener('change', () => { if (dal.value) al.value = PD.add(dal.value, Math.max(1, +gg.value || 1) - 1); preview(); });
    gg.addEventListener('input', () => { if (dal.value && +gg.value > 0) al.value = PD.add(dal.value, +gg.value - 1); preview(); });
    al.addEventListener('change', () => { if (dal.value && al.value >= dal.value) gg.value = PD.diff(dal.value, al.value) + 1; preview(); });
    PD.$$('[data-g]', host).forEach((c) => (c.onclick = () => { gg.value = c.dataset.g; gg.dispatchEvent(new Event('input')); PD.$$('[data-g]', host).forEach((x) => x.classList.toggle('on', x === c)); }));
    PD.$$('[name]', host).forEach((el) => el.addEventListener('change', preview));
    preview();
    return {
      submit: async () => {
        const f = PD.readFields(host);
        const ok = await PD.applicaOccupazione({ impIds: ids, clienteNome: f.cliente, stato: f.stato, dal: f.dal, al: f.al, prezzo: f.prezzo, note: f.note, affissione: f.affissione, defissione: f.defissione });
        if (ok) { onDone && onDone(); }
        return ok;
      },
      reset: () => { ids = []; picker.set([]); $('[name="cliente"]').value = ''; $('[name="prezzo"]').value = ''; $('[name="note"]').value = ''; preview(); }
    };
  };

  A.nuovaOccupazione = (preset = {}) => {
    let form;
    PD.modal({
      title: 'Cambia occupazione impianti', icon: 'gantt', wide: true,
      body: '<div data-of></div>',
      foot: `<span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Applica</button>`,
      onMount: (m, api) => {
        form = PD.occForm(m.querySelector('[data-of]'), preset, () => { api.close(); PD.render(); });
        m.querySelector('[data-x]').onclick = api.close;
        m.querySelector('[data-ok]').onclick = () => form.submit();
      }
    });
  };

  A.apriOccupazione = (id) => {
    const o = S().occupazioni.find((x) => x.id === id);
    if (!o) { PD.toast('Occupazione non trovata', 'err'); return; }
    const imp = PD.imp(o.impiantoId);
    PD.modal({
      title: `Occupazione ${imp ? '#' + imp.num + ' ' + esc(imp.comune) : ''}`, icon: 'gantt',
      body: `${imp ? `<div class="row" style="margin-bottom:14px"><img class="thumb" src="${imp.foto}" style="width:72px;height:54px"><div><b>#${imp.num} · ${esc(imp.comune)}</b><div class="small muted">${esc(imp.formato)} ${esc(imp.lato)} · ${esc(imp.localita)}</div></div></div>` : ''}
        ${PD.fields([
          { k: 'impiantoId', l: 'Impianto', t: 'select', html: PD.impOpts(o.impiantoId, null) },
          { k: 'cliente', l: 'Cliente', w: 'two3', list: 'dl-clienti' },
          { k: 'stato', l: 'Tipo', t: 'select', w: 'third', o: [['confermata', 'Confermata'], ['opzione', 'Opzione'], ['manutenzione', 'Manutenzione']] },
          { k: 'dal', l: 'Dal', t: 'date', w: 'third' }, { k: 'al', l: 'Al', t: 'date', w: 'third' },
          { k: 'prezzo', l: 'Importo (€)', t: 'number', step: '0.01', w: 'third' },
          { k: 'note', l: 'Note', t: 'textarea', rows: 2 }
        ], { ...o, cliente: PD.occCliente(o) === '—' ? '' : PD.clienteNome(o.clienteId, o.cliente) })}${PD.clientiDatalist()}
        <div class="row wrap" style="margin-top:12px"><span class="small muted">Proroga rapida:</span>${PD.durate().slice(0, 3).map(([g, l]) => `<button class="btn btn-sm" data-ext="${g}">+${l}</button>`).join('')}</div>`,
      foot: `<button class="btn btn-danger" data-del>${PD.icon('trash')}Elimina</button><span class="spacer"></span><button class="btn" data-x>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Salva</button>`,
      onMount: (m, api) => {
        m.querySelector('[data-x]').onclick = api.close;
        PD.$$('[data-ext]', m).forEach((b) => (b.onclick = () => {
          const al = m.querySelector('[name="al"]'), pr = m.querySelector('[name="prezzo"]'), g = +b.dataset.ext;
          al.value = PD.add(al.value, g);
          const im = PD.imp(m.querySelector('[name="impiantoId"]').value);
          if (pr.value !== '' && +pr.value > 0 && m.querySelector('[name="stato"]').value !== 'manutenzione') pr.value = PD.round2(+pr.value + PD.prezzoPeriodo(im, g));
          PD.toast(`Nuova fine: ${PD.fd(al.value)} — premi Salva`, 'info');
        }));
        m.querySelector('[data-ok]').onclick = async () => {
          const f = PD.readFields(m);
          if (!PD.validISO(f.dal) || !PD.validISO(f.al) || f.al < f.dal) { PD.toast('Controlla le date', 'err'); return; }
          const ov = PD.occInRange(f.impiantoId, f.dal, f.al, o.id);
          if (ov.length && !(await PD.confirm({ title: 'Sovrapposizione', text: `Il periodo si sovrappone a: ${ov.map((x) => esc(PD.occCliente(x)) + ' (' + PD.fd(x.dal, 'dm') + '–' + PD.fd(x.al, 'dm') + ')').join(', ')}. Vuoi accorciare le altre occupazioni?`, ok: 'Sì, sostituisci', danger: true }))) return;
          if (ov.length) PD.liberaPeriodo(f.impiantoId, f.dal, f.al, o.id);
          const c = f.stato === 'manutenzione' || !f.cliente ? null : PD.ensureCliente(f.cliente);
          Object.assign(o, { impiantoId: f.impiantoId, clienteId: c ? c.id : '', cliente: c ? c.nome : '', stato: f.stato, dal: f.dal, al: f.al, prezzo: f.prezzo === '' ? 0 : f.prezzo, note: f.note });
          PD.save(); api.close(); PD.toast('Occupazione aggiornata'); PD.render();
        };
        m.querySelector('[data-del]').onclick = async () => {
          if (!(await PD.confirm({ title: 'Eliminare questa occupazione?', text: 'L\'impianto tornerà libero per quel periodo.', ok: 'Elimina', danger: true }))) return;
          S().occupazioni = S().occupazioni.filter((x) => x.id !== o.id); PD.save(); api.close(); PD.render();
        };
      }
    });
  };

  function gantt(host) {
    const u = PD.ui.occ;
    const cw = u.span <= 31 ? 38 : u.span <= 62 ? 26 : u.span <= 95 ? 18 : 9;
    const start = u.start, end = PD.add(start, u.span - 1), t = PD.today();
    const toks = PD.norm(u.q).trim().split(/\s+/).filter(Boolean);
    const imps = S().impianti.filter((i) => {
      if (u.comune && i.comune !== u.comune) return false;
      if (!toks.length) return true;
      const cl = PD.occInRange(i.id, start, end).map((o) => PD.occCliente(o)).join(' ');
      const h = PD.norm(`#${i.num} ${i.num} ${i.comune} ${i.localita} ${i.formato} ${cl}`);
      return toks.every((x) => h.includes(x));
    });
    let head = '', we = '';
    for (let k = 0; k < u.span; k++) {
      const d = PD.add(start, k), dt = PD.d(d), w = PD.dow(d) >= 5;
      const m1 = dt.getDate() === 1 || k === 0;
      head += `<div class="g-day ${w ? 'we' : ''} ${d === t ? 'td' : ''} ${m1 && k ? 'm1' : ''}" style="width:${cw}px">${m1 ? `<span class="mlabel">${PD.MESI_B[dt.getMonth()]}${cw < 14 ? '' : ' ' + String(dt.getFullYear()).slice(2)}</span>` : ''}<b style="margin-top:12px">${cw >= 14 || dt.getDate() % 5 === 1 ? dt.getDate() : ''}</b>${cw >= 22 ? PD.GIORNI_B[PD.dow(d)][0].toUpperCase() : ''}</div>`;
      if (w) we += `<div class="g-we" style="left:${k * cw}px;width:${cw}px"></div>`;
    }
    const clientsSeen = new Map();
    const rows = imps.map((i) => {
      const bars = PD.occInRange(i.id, start, end).map((o) => {
        const s = o.dal < start ? start : o.dal, e = o.al > end ? end : o.al;
        const left = PD.diff(start, s) * cw, width = (PD.diff(s, e) + 1) * cw - 2;
        const cl = PD.occCliente(o);
        const col = o.stato === 'manutenzione' ? '#64748b' : PD.colorFor(cl);
        if (o.stato !== 'manutenzione') clientsSeen.set(cl, col);
        return `<div class="g-bar ${o.stato}" style="left:${left + 1}px;width:${Math.max(width, 6)}px;--c:${col}" data-bar="${o.id}" title="${esc(cl)} · ${PD.fd(o.dal)} → ${PD.fd(o.al)} (${PD.diff(o.dal, o.al) + 1} gg)${o.prezzo ? ' · ' + PD.eur(o.prezzo) : ''}">${width > 40 ? esc(cl) : ''}</div>`;
      }).join('');
      return `<div class="g-row"><div class="g-label" data-lab="${i.id}"><img src="${i.foto}" alt="" loading="lazy"><div class="gl-t"><b>#${i.num} ${esc(i.comune)}</b><small>${esc(i.formato)} · ${esc(i.lato)}</small></div></div><div class="g-track" data-track="${i.id}" style="width:${u.span * cw}px">${bars}</div></div>`;
    }).join('');
    const todayIdx = PD.diff(start, t);
    host.innerHTML = `<div class="gantt" style="--cw:${cw}px"><div class="g-head"><div class="g-corner">Impianto (${imps.length})</div><div class="g-days">${head}</div></div>
      <div class="g-body"><div class="g-layer" style="width:${u.span * cw}px">${we}</div>${todayIdx >= 0 && todayIdx < u.span ? `<div class="g-today" style="left:${todayIdx * cw + cw / 2}px"></div>` : ''}${rows || '<div class="empty">Nessun impianto</div>'}</div></div>`;
    const leg = document.querySelector('[data-legend]');
    if (leg) leg.innerHTML = [...clientsSeen.entries()].slice(0, 14).map(([n, c]) => `<span><i style="--c:${c}"></i>${esc(n)}</span>`).join('') + '<span><i style="--c:#64748b"></i>Manutenzione</span><span><i style="--c:repeating-linear-gradient(135deg,#8b5cf6 0 4px,#4f8cff 4px 8px)"></i>Opzione</span>';

    PD.$$('[data-bar]', host).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); A.apriOccupazione(b.dataset.bar); }));
    PD.$$('[data-lab]', host).forEach((l) => (l.onclick = () => A.apriImpianto(l.dataset.lab)));
    PD.$$('[data-track]', host).forEach((tr) => {
      let a = null, sel = null, moved = false, ptype = 'mouse';
      const idx = (e) => Math.max(0, Math.min(u.span - 1, Math.floor((e.clientX - tr.getBoundingClientRect().left) / cw)));
      const paint = (b) => { const s = Math.min(a, b), e = Math.max(a, b); sel.style.left = s * cw + 'px'; sel.style.width = (e - s + 1) * cw + 'px'; };
      tr.addEventListener('pointerdown', (e) => {
        if (e.target.closest('[data-bar]') || e.button > 0) return;
        ptype = e.pointerType; a = idx(e); moved = false;
        if (ptype === 'mouse') {
          tr.setPointerCapture(e.pointerId);
          sel = document.createElement('div'); sel.className = 'g-sel'; tr.appendChild(sel); paint(a);
        }
      });
      tr.addEventListener('pointermove', (e) => { if (a === null || !sel) return; const b = idx(e); if (b !== a) moved = true; paint(b); });
      tr.addEventListener('pointerup', (e) => {
        if (a === null) return;
        const b = ptype === 'mouse' ? idx(e) : a;
        const s = Math.min(a, b), en = Math.max(a, b);
        if (sel) sel.remove();
        sel = null; a = null;
        const dal = PD.add(start, s);
        const al = moved ? PD.add(start, en) : PD.add(dal, 13);
        A.nuovaOccupazione({ impIds: [tr.dataset.track], dal, al });
      });
      tr.addEventListener('pointercancel', () => { if (sel) sel.remove(); sel = null; a = null; });
    });
  }

  PD.pages.occupazioni = {
    render(view) {
      const u = PD.ui.occ;
      view.innerHTML = `
        <div class="card" style="margin-bottom:18px"><div class="card-head"><div><div class="eyebrow">Cambio rapido</div><h3 style="margin-top:3px">Cambia l'occupazione degli impianti</h3></div><span class="sub hide-m">scegli impianti, cliente e per quanti giorni</span></div>
          <div style="padding:0 18px 18px"><div data-form></div><div class="row" style="margin-top:14px"><span class="spacer"></span><button class="btn" data-reset>Svuota</button><button class="btn btn-primary" data-apply>${PD.icon('check')}Applica occupazione</button></div></div></div>
        <div class="card" style="margin-bottom:18px">
          <div class="card-head"><h3>Planning impianti</h3><span class="sub hide-m">trascina su una riga per occupare · clicca una barra per modificarla</span>
            <div class="right">
              <button class="icon-btn sm" data-sh="-1">${PD.icon('left')}</button><button class="btn btn-sm" data-td>Oggi</button><button class="icon-btn sm" data-sh="1">${PD.icon('right')}</button>
              <input type="date" class="input input-sm" style="width:auto" data-start value="${u.start}">
              <div class="seg">${[[30, '30 gg'], [60, '60 gg'], [90, '90 gg'], [180, '6 mesi']].map(([s, l]) => `<button data-span="${s}" class="${u.span === s ? 'on' : ''}">${l}</button>`).join('')}</div>
            </div></div>
          <div class="toolbar" style="padding:0 18px;margin-bottom:12px">
            <div class="search-box">${PD.icon('search')}<input class="input input-sm" data-gq value="${esc(u.q)}" placeholder="Filtra per impianto, comune o cliente…"></div>
            <select class="select input-sm" data-gc style="width:auto"><option value="">Tutti i comuni</option>${PD.opts(PD.comuni(), u.comune)}</select>
            <div class="legend" data-legend></div>
          </div>
          <div class="gantt-wrap" data-gantt></div>
        </div>
        <div class="card" data-occlist></div>`;
      const form = PD.occForm(view.querySelector('[data-form]'), {}, () => PD.render());
      view.querySelector('[data-apply]').onclick = () => form.submit();
      view.querySelector('[data-reset]').onclick = () => form.reset();
      const g = view.querySelector('[data-gantt]');
      const redraw = () => gantt(g);
      PD.$$('[data-sh]', view).forEach((b) => (b.onclick = () => { u.start = PD.add(u.start, (+b.dataset.sh * u.span) / 2); view.querySelector('[data-start]').value = u.start; redraw(); }));
      view.querySelector('[data-td]').onclick = () => { u.start = PD.add(PD.today(), -3); view.querySelector('[data-start]').value = u.start; redraw(); };
      view.querySelector('[data-start]').onchange = (e) => { if (e.target.value) { u.start = e.target.value; redraw(); } };
      PD.$$('[data-span]', view).forEach((b) => (b.onclick = () => { u.span = +b.dataset.span; PD.$$('[data-span]', view).forEach((x) => x.classList.toggle('on', x === b)); redraw(); }));
      view.querySelector('[data-gq]').addEventListener('input', PD.debounce((e) => { u.q = e.target.value; redraw(); }, 150));
      view.querySelector('[data-gc]').onchange = (e) => { u.comune = e.target.value; redraw(); };
      redraw();

      const lh = view.querySelector('[data-occlist]');
      const drawList = () => {
        const t = PD.today();
        const lq = PD.norm(u.lq).trim();
        let list = S().occupazioni.slice();
        if (u.tab === 'attive') list = list.filter((o) => o.dal <= t && o.al >= t);
        else if (u.tab === 'future') list = list.filter((o) => o.dal > t);
        else if (u.tab === 'passate') list = list.filter((o) => o.al < t);
        if (lq) list = list.filter((o) => { const i = PD.imp(o.impiantoId); return PD.norm(`${PD.occCliente(o)} #${i ? i.num : ''} ${i ? i.comune : ''} ${o.note}`).includes(lq); });
        list.sort((a, b) => (u.tab === 'passate' ? b.al.localeCompare(a.al) : a.al.localeCompare(b.al)));
        const cnt = (f) => S().occupazioni.filter(f).length;
        lh.innerHTML = `<div class="card-head"><h3>Elenco occupazioni</h3>
          <div class="seg">${[['attive', 'In corso', cnt((o) => o.dal <= t && o.al >= t)], ['future', 'Future', cnt((o) => o.dal > t)], ['passate', 'Passate', cnt((o) => o.al < t)], ['tutte', 'Tutte', S().occupazioni.length]].map(([k, l, n]) => `<button data-tab="${k}" class="${u.tab === k ? 'on' : ''}">${l} · ${n}</button>`).join('')}</div>
          <div class="right"><div class="search-box" style="min-width:220px">${PD.icon('search')}<input class="input input-sm" data-lq value="${esc(u.lq)}" placeholder="Cerca cliente…"></div></div></div>
          ${list.length ? `<div class="table-wrap" style="max-height:520px"><table class="tbl"><thead><tr><th>Impianto</th><th>Cliente</th><th>Dal</th><th>Al</th><th class="hide-m">Giorni</th><th>Stato</th><th class="num hide-m">Importo</th><th></th></tr></thead><tbody>${list.map((o) => {
            const i = PD.imp(o.impiantoId); const left = PD.diff(t, o.al);
            const st = o.stato === 'manutenzione' ? ['muted', 'Manutenzione'] : o.stato === 'opzione' ? ['vio', 'Opzione'] : o.al < t ? ['muted', 'Conclusa'] : o.dal > t ? ['info', 'Futura'] : left <= 7 ? ['warn', `Scade ${PD.rel(o.al)}`] : ['ok', 'In corso'];
            return `<tr><td><div class="row"><img class="thumb hide-m" src="${i ? i.foto : ''}" alt=""><div><b>${i ? '#' + i.num : '?'}</b> ${i ? esc(i.comune) : ''}<div class="tiny muted">${i ? esc(i.formato + ' ' + i.lato) : ''}</div></div></div></td><td><span style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${PD.colorFor(PD.occCliente(o))};margin-right:6px"></span>${esc(PD.occCliente(o))}</td><td>${PD.fd(o.dal)}</td><td>${PD.fd(o.al)}</td><td class="hide-m">${PD.diff(o.dal, o.al) + 1}</td><td><span class="pill ${st[0]}">${st[1]}</span></td><td class="num hide-m">${o.prezzo ? PD.eur(o.prezzo) : '—'}</td><td class="act"><button class="btn btn-xs hide-m" data-pro="${o.id}" title="Proroga di ${PD.durate()[0][1]}">+${PD.durate()[0][1]}</button> <button class="btn btn-xs" data-eo="${o.id}">${PD.icon('edit')}</button></td></tr>`;
          }).join('')}</tbody></table></div>` : `<div class="empty">${PD.icon('gantt')}Nessuna occupazione in questo elenco.</div>`}`;
        PD.$$('[data-tab]', lh).forEach((b) => (b.onclick = () => { u.tab = b.dataset.tab; drawList(); }));
        const lqi = lh.querySelector('[data-lq]');
        lqi.addEventListener('input', PD.debounce(() => { u.lq = lqi.value; drawList(); const n = lh.querySelector('[data-lq]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 200));
        PD.$$('[data-eo]', lh).forEach((b) => (b.onclick = () => A.apriOccupazione(b.dataset.eo)));
        PD.$$('[data-pro]', lh).forEach((b) => (b.onclick = async () => {
          const o = S().occupazioni.find((x) => x.id === b.dataset.pro);
          const ext = PD.durate()[0][0];
          const nuovoAl = PD.add(o.al, ext);
          const ov = PD.occInRange(o.impiantoId, PD.add(o.al, 1), nuovoAl, o.id);
          if (ov.length) { PD.toast(`Non posso prorogare: occupato da ${PD.occCliente(ov[0])} dal ${PD.fd(ov[0].dal, 'dm')}`, 'err'); return; }
          const imp = PD.imp(o.impiantoId);
          const extra = PD.prezzoPeriodo(imp, ext);
          o.al = nuovoAl; if (o.stato === 'confermata') o.prezzo = PD.round2((+o.prezzo || 0) + extra);
          PD.save(); PD.toast(`Prorogata fino al ${PD.fd(nuovoAl)}`); PD.render();
        }));
      };
      drawList();
    }
  };
})();
