/* =========================================================
   PUBLIDREAM · Home: calendario con tutti i promemoria
   ========================================================= */
(function () {
  'use strict';
  const PD = window.PD;
  const esc = PD.esc;
  PD.pages = PD.pages || {};
  PD.actions = PD.actions || {};
  PD.ui = PD.ui || {};
  const A = PD.actions;

  const now = new Date();
  PD.ui.cal = PD.ui.cal || { y: now.getFullYear(), m: now.getMonth(), view: 'mese', sel: PD.today(), filtri: Object.keys(PD.CATS) };

  /* ---------------- elementi evento ---------------- */
  PD.evItem = (e, { acts = true, showDate = false } = {}) => {
    const c = PD.CATS[e.cat];
    const canDone = e.ref && (e.ref.t === 'lav' || e.ref.t === 'pro');
    const idx = PD._evReg.push(e) - 1;
    return `<div class="ev-item ${e.done ? 'done' : ''}" style="--c:${c.color}" data-ev="${idx}">
      <span class="ev-ico">${PD.icon(e.kind === 'fine' ? 'flag' : e.kind === 'inizio' ? 'play' : c.icon)}</span>
      <div class="ev-txt"><b>${esc(e.title)}</b><small>${showDate ? `<span style="color:var(--txt-2)">${PD.fd(e.date, 'dm')} · ${PD.rel(e.date)}</span> · ` : ''}${e.time ? esc(e.time) + ' · ' : ''}${esc(e.sub || c.label)}</small></div>
      ${acts ? `<div class="ev-acts">
        ${canDone ? `<button class="icon-btn sm" data-done="${idx}" title="${e.done ? 'Segna da fare' : 'Segna come fatto'}">${PD.icon(e.done ? 'refresh' : 'check')}</button>` : ''}
        <button class="icon-btn sm hide-m" data-wa="${idx}" title="Condividi su WhatsApp">${PD.icon('whatsapp')}</button>
        <a class="icon-btn sm hide-m" href="${PD.avv.gcalLink(e)}" target="_blank" rel="noopener" title="Aggiungi a Google Calendar (con promemoria)" data-stop>${PD.icon('calplus')}</a>
      </div>` : ''}
    </div>`;
  };
  PD._evReg = [];
  PD.bindEvItems = (root, rerender) => {
    PD.$$('[data-ev]', root).forEach((el) => {
      el.onclick = (ev) => {
        if (ev.target.closest('[data-done],[data-wa],[data-stop]')) return;
        A.apriRef(PD._evReg[+el.dataset.ev].ref);
      };
    });
    PD.$$('[data-done]', root).forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); A.toggleDone(PD._evReg[+b.dataset.done]); rerender && rerender(); }));
    PD.$$('[data-wa]', root).forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); PD.avv.waEvento(PD._evReg[+b.dataset.wa]); }));
  };

  A.toggleDone = (e) => {
    if (!e || !e.ref) return;
    if (e.ref.t === 'lav') {
      const l = PD.S.lavori.find((x) => x.id === e.ref.id); if (!l) return;
      l.stato = l.stato === 'fatto' ? 'da fare' : 'fatto';
      PD.toast(l.stato === 'fatto' ? 'Attività completata ✓' : 'Attività riaperta');
    } else if (e.ref.t === 'pro') {
      const p = PD.S.promemoria.find((x) => x.id === e.ref.id); if (!p) return;
      if (p.ripeti && p.ripeti !== 'no') {
        p.fatte = p.fatte || [];
        const i = p.fatte.indexOf(e.ref.date);
        if (i >= 0) p.fatte.splice(i, 1); else p.fatte.push(e.ref.date);
      } else p.fatto = !p.fatto;
      PD.toast('Promemoria aggiornato');
    }
    PD.save();
  };

  A.apriRef = (ref) => {
    if (!ref) return;
    switch (ref.t) {
      case 'occ': A.apriOccupazione(ref.id); break;
      case 'lav': A.apriLavoro(ref.id); break;
      case 'ass': A.apriAssicurazione(ref.id); break;
      case 'mez': A.apriMezzo(ref.id); break;
      case 'pro': A.apriPromemoria(ref.id); break;
      case 'obi': location.hash = '#/obiettivi'; break;
      case 'prev': A.apriPreventivo(ref.id); break;
    }
  };

  /* ---------------- promemoria ---------------- */
  const CATEGORIE_PRO = ['Generale', 'Affissioni', 'Scadenze', 'Clienti', 'Amministrazione', 'Pagamenti', 'Personale'];
  A.nuovoPromemoria = (date) => A.apriPromemoria(null, date);
  A.apriPromemoria = (id, date) => {
    const p = id ? PD.S.promemoria.find((x) => x.id === id) : null;
    const v = p || { data: date || PD.ui.cal.sel || PD.today(), ripeti: 'no', categoria: 'Generale' };
    PD.modal({
      title: p ? 'Modifica promemoria' : 'Nuovo promemoria', icon: 'bell',
      body: PD.fields([
        { k: 'titolo', l: 'Cosa devi ricordare?', req: true, ph: 'Es. Chiamare il Comune per il rinnovo autorizzazioni', af: true },
        { k: 'data', l: 'Data', t: 'date', w: 'third', req: true },
        { k: 'ora', l: 'Ora (facoltativa)', t: 'time', w: 'third' },
        { k: 'ripeti', l: 'Ripeti', t: 'select', w: 'third', o: [['no', 'Mai'], ['settimanale', 'Ogni settimana'], ['mensile', 'Ogni mese'], ['annuale', 'Ogni anno']] },
        { k: 'categoria', l: 'Categoria', t: 'select', w: 'half', o: CATEGORIE_PRO },
        { k: 'fatto', l: 'Già fatto', t: 'check', w: 'half' },
        { k: 'note', l: 'Note', t: 'textarea', rows: 3 }
      ], v),
      foot: `${p ? `<button class="btn btn-danger" data-del>${PD.icon('trash')}Elimina</button>` : ''}<span class="spacer"></span><button class="btn" data-close2>Annulla</button><button class="btn btn-primary" data-ok>${PD.icon('check')}Salva</button>`,
      onMount: (m, api) => {
        m.querySelector('[data-close2]').onclick = api.close;
        m.querySelector('[data-ok]').onclick = () => {
          const f = PD.readFields(m);
          if (!f.titolo || !f.data) { PD.toast('Inserisci titolo e data', 'err'); return; }
          if (p) Object.assign(p, f); else PD.S.promemoria.push({ id: PD.uid(), ...f, fatte: [] });
          PD.save(); api.close(); PD.toast('Promemoria salvato'); PD.render();
        };
        const del = m.querySelector('[data-del]');
        if (del) del.onclick = async () => {
          if (!(await PD.confirm({ title: 'Eliminare il promemoria?', text: esc(p.titolo), ok: 'Elimina', danger: true }))) return;
          PD.S.promemoria = PD.S.promemoria.filter((x) => x.id !== p.id); PD.save(); api.close(); PD.render();
        };
      }
    });
  };

  /* ---------------- pannello avvisi (campanella) ---------------- */
  PD.avvisiHTML = (a, limit = 99) => {
    const grp = (title, list, cls) => list.length ? `<div class="alert-group"><h4>${title} <span class="pill ${cls} nodot" style="height:19px;padding:0 7px;margin-left:4px">${list.length}</span></h4><div class="ev-list">${list.slice(0, limit).map((e) => PD.evItem(e, { acts: false, showDate: !!e.date })).join('')}${list.length > limit ? `<button class="btn btn-ghost btn-sm" data-allalerts>Mostra tutti (${list.length})</button>` : ''}</div></div>` : '';
    const html = grp('Scaduti / in ritardo', a.scaduti, 'bad') + grp('Oggi', a.oggi, 'info') + grp('Prossimi 7 giorni', a.settimana, 'warn') + grp('Scadenze in arrivo', a.scadenze, 'muted') + grp('Dati da completare', a.mancanti, 'muted');
    return html || `<div class="empty">${PD.icon('check')}Tutto in ordine: nessuna scadenza imminente.</div>`;
  };
  A.apriAvvisi = () => {
    const a = PD.avvisi();
    PD.drawer({
      title: 'Avvisi e scadenze',
      body: `<div class="note" style="margin:0 0 6px">Invia il riepilogo al gruppo WhatsApp o via email con un clic. Per le email automatiche ogni mattina collega Google in <a href="#/impostazioni">Impostazioni</a>.</div>${PD.avvisiHTML(a)}`,
      foot: `<button class="btn btn-wa" data-wa>${PD.icon('whatsapp')}WhatsApp</button><button class="btn btn-gm" data-gm>${PD.icon('mail')}Gmail</button><span class="spacer"></span><button class="btn" data-ics>${PD.icon('calplus')}.ics</button>`,
      onMount: (dr) => {
        dr.querySelector('[data-wa]').onclick = PD.avv.whatsappRiepilogo;
        dr.querySelector('[data-gm]').onclick = PD.avv.gmailRiepilogo;
        dr.querySelector('[data-ics]').onclick = PD.avv.esportaICS;
        PD.bindEvItems(dr);
        PD.$$('[data-ev]', dr).forEach((el) => el.addEventListener('click', () => PD.closeDrawer()));
      }
    });
  };

  /* ---------------- pagina calendario ---------------- */
  function kpis() {
    const t = PD.today();
    const imps = PD.impAttivi();
    const occ = imps.filter((i) => { const o = PD.occAt(i.id, t); return o && o.stato !== 'manutenzione'; }).length;
    const pct = imps.length ? Math.round((occ / imps.length) * 100) : 0;
    const fine7 = new Set(PD.S.occupazioni.filter((o) => o.stato !== 'manutenzione' && o.al >= t && o.al <= PD.add(t, 7)).map((o) => o.id)).size;
    const a = PD.avvisi();
    const scadOk = [...a.scaduti, ...a.scadenze, ...a.settimana, ...a.oggi].filter((e) => e.scadenza);
    const scadute = a.scaduti.filter((e) => e.scadenza).length;
    const lav = PD.S.lavori.filter((l) => l.stato !== 'fatto' && l.data && l.data <= PD.add(t, 7));
    const late = lav.filter((l) => l.data < t).length;
    const y = new Date().getFullYear();
    const fatt = PD.fatturatoAnno(y);
    const ob = PD.S.obiettivi.find((o) => o.metrica === 'fatturato' && +o.anno === y);
    const obPct = ob && ob.target ? Math.min(100, Math.round((fatt / ob.target) * 100)) : null;
    return `<div class="kpis">
      <div class="card kpi" style="--c:var(--accent-2)" data-go="occupazioni"><div class="row" style="justify-content:space-between;align-items:center"><div><div class="k-lbl">${PD.icon('billboard')}Occupazione oggi</div><div class="k-val" style="margin-top:8px"><span data-count="${occ}">0</span><small> / ${imps.length}</small></div></div>${PD.ring(pct)}</div></div>
      <div class="card kpi" style="--c:var(--green)" data-go="impianti?stato=ok"><div class="k-lbl">${PD.icon('sparkles')}Impianti liberi oggi</div><div class="k-val" data-count="${imps.length - occ}">0</div><div class="k-sub">pronti da proporre</div></div>
      <div class="card kpi" style="--c:var(--amber)" data-go="occupazioni"><div class="k-lbl">${PD.icon('flag')}Campagne in scadenza</div><div class="k-val" data-count="${fine7}">0</div><div class="k-sub">nei prossimi 7 giorni</div></div>
      <div class="card kpi" style="--c:var(--red)" data-go="assicurazioni"><div class="k-lbl">${PD.icon('shield')}Scadenze mezzi e polizze</div><div class="k-val" data-count="${scadOk.length}">0</div><div class="k-sub">${scadute ? `<span style="color:#ff8aa3">${scadute} già scadute</span>` : `entro ${Math.max(...PD.S.impostazioni.preavvisi.map(Number).filter((n) => !isNaN(n)), 30)} giorni`}${a.mancanti.length ? ` · ${a.mancanti.length} da inserire` : ''}</div></div>
      <div class="card kpi" style="--c:var(--violet)" data-go="lavori"><div class="k-lbl">${PD.icon('brush')}Affissioni e lavori</div><div class="k-val" data-count="${lav.length}">0</div><div class="k-sub">${late ? `<span style="color:#ff8aa3">${late} in ritardo</span>` : 'da fare entro 7 giorni'}</div></div>
      <div class="card kpi" style="--c:var(--accent)" data-go="obiettivi"><div class="k-lbl">${PD.icon('target')}Fatturato ${y}</div><div class="k-val" data-count="${Math.round(fatt)}" data-fmt="eur">0</div>${obPct !== null ? `<div class="bar" title="${obPct}% dell'obiettivo"><i style="width:0" data-w="${obPct}%"></i></div><div class="k-sub">${obPct}% di ${PD.eur0(ob.target)}</div>` : '<div class="k-sub">imposta un obiettivo</div>'}</div>
    </div>`;
  }

  function calHead() {
    const c = PD.ui.cal;
    return `<div class="cal-head">
      <button class="icon-btn sm" data-nav="-1" aria-label="Mese precedente">${PD.icon('left')}</button>
      <div class="cal-title">${PD.MESI[c.m]} ${c.y}</div>
      <button class="icon-btn sm" data-nav="1" aria-label="Mese successivo">${PD.icon('right')}</button>
      <button class="btn btn-sm" data-today>Oggi</button>
      <span class="spacer"></span>
      <div class="seg"><button class="${c.view === 'mese' ? 'on' : ''}" data-view="mese">Mese</button><button class="${c.view === 'agenda' ? 'on' : ''}" data-view="agenda">Agenda</button></div>
      <button class="btn btn-sm hide-m" data-ics title="Esporta tutto in Google Calendar / Outlook">${PD.icon('calplus')}Esporta .ics</button>
    </div>
    <div class="cal-filters"><div class="chips">${Object.entries(PD.CATS).map(([k, v]) => `<button class="chip ${c.filtri.includes(k) ? 'on' : ''}" style="--c:${v.color}" data-f="${k}"><i></i>${v.label}</button>`).join('')}</div></div>`;
  }

  function calBody() {
    const c = PD.ui.cal;
    if (c.view === 'agenda') {
      const from = PD.today() > c.sel ? c.sel : PD.today();
      const ev = PD.eventi(from, PD.add(from, 75)).filter((e) => c.filtri.includes(e.cat));
      if (!ev.length) return `<div class="empty">${PD.icon('calendar')}Nessun evento nei prossimi 75 giorni.</div>`;
      const byDay = {};
      ev.forEach((e) => (byDay[e.date] = byDay[e.date] || []).push(e));
      return Object.entries(byDay).map(([d, list]) => `<div class="agenda-day ${d === PD.today() ? 'today' : ''}"><div class="agenda-date"><b>${PD.d(d).getDate()}</b><small>${PD.GIORNI_B[PD.dow(d)]} ${PD.MESI_B[PD.d(d).getMonth()]}</small><div class="tiny muted">${PD.rel(d)}</div></div><div class="ev-list">${list.map((e) => PD.evItem(e)).join('')}</div></div>`).join('');
    }
    const first = `${c.y}-${String(c.m + 1).padStart(2, '0')}-01`;
    const off = PD.dow(first);
    const dim = new Date(c.y, c.m + 1, 0).getDate();
    const weeks = Math.ceil((off + dim) / 7);
    const start = PD.add(first, -off), end = PD.add(start, weeks * 7 - 1);
    const ev = PD.eventi(start, end).filter((e) => c.filtri.includes(e.cat));
    const byDay = {};
    ev.forEach((e) => (byDay[e.date] = byDay[e.date] || []).push(e));
    const t = PD.today();
    let html = PD.GIORNI_B.map((g) => `<div class="cal-dow">${g}</div>`).join('');
    for (let i = 0; i < weeks * 7; i++) {
      const d = PD.add(start, i), list = byDay[d] || [];
      const dt = PD.d(d), other = dt.getMonth() !== c.m, we = PD.dow(d) >= 5;
      const max = 3;
      html += `<div class="cal-cell ${other ? 'other' : ''} ${we ? 'weekend' : ''} ${d === t ? 'today' : ''} ${d === c.sel ? 'sel' : ''}" data-day="${d}">
        <span class="cal-num">${dt.getDate()}</span>
        ${list.slice(0, max).map((e) => `<div class="ev ${e.done ? 'done' : ''} ${e.alert && !e.done ? 'alert' : ''}" style="--c:${PD.CATS[e.cat].color}" title="${esc(e.title + (e.sub ? ' — ' + e.sub : ''))}"><span>${e.time ? esc(e.time) + ' ' : ''}${esc(e.short || e.title)}</span></div>`).join('')}
        ${list.length > max ? `<div class="ev-more">+${list.length - max} altri</div>` : ''}
        <div class="cal-dots">${list.slice(0, 6).map((e) => `<i style="--c:${PD.CATS[e.cat].color}"></i>`).join('')}</div>
      </div>`;
    }
    return `<div class="cal-grid">${html}</div>`;
  }

  function dayPanel() {
    const c = PD.ui.cal;
    const ev = PD.eventi(c.sel, c.sel).filter((e) => c.filtri.includes(e.cat));
    const attive = PD.S.occupazioni.filter((o) => o.stato === 'confermata' && o.dal <= c.sel && o.al >= c.sel).length;
    return `<div class="day-panel-head"><div class="eyebrow">${PD.rel(c.sel)}</div><h3>${PD.fd(c.sel, 'dlong')}</h3><div class="small muted" style="margin-top:3px">${attive} impianti in campagna in questa data</div></div>
      <div style="padding:10px 18px 6px" class="ev-list">${ev.length ? ev.map((e) => PD.evItem(e)).join('') : `<div class="empty small" style="padding:18px 0">Nessun evento in questo giorno.</div>`}</div>
      <div class="row wrap" style="padding:8px 18px 18px">
        <button class="btn btn-sm" data-add="pro">${PD.icon('bell')}Promemoria</button>
        <button class="btn btn-sm" data-add="lav">${PD.icon('brush')}Affissione / lavoro</button>
        <button class="btn btn-sm" data-add="occ">${PD.icon('gantt')}Occupazione</button>
      </div>`;
  }

  PD.pages.calendario = {
    render(view) {
      const t = PD.today();
      const h = new Date().getHours();
      const saluto = h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera';
      const nome = (PD.S.azienda.titolare || '').split(' ')[0] || '';
      const a = PD.avvisi();
      const urg = a.scaduti.length + a.oggi.length;
      view.innerHTML = `
        <div class="hero">
          <div><div class="eyebrow">${PD.fd(t, 'long')}</div><h2>${saluto}${nome ? ', ' + esc(nome) : ''} <span class="grad-text">✦</span></h2>
            <p>${urg ? `Hai <b>${urg}</b> ${urg === 1 ? 'cosa' : 'cose'} da gestire oggi` : 'Nessuna urgenza per oggi'}${a.settimana.length ? ` · <b>${a.settimana.length}</b> in arrivo questa settimana` : ''}.</p></div>
          <div class="right">
            <button class="btn btn-wa" data-wa>${PD.icon('whatsapp')}<span class="hide-m">Riepilogo </span>WhatsApp</button>
            <button class="btn btn-gm" data-gm>${PD.icon('mail')}<span class="hide-m">Riepilogo </span>Gmail</button>
          </div>
        </div>
        ${kpis()}
        <div class="home-grid">
          <div class="card cal-card"><div data-calhead>${calHead()}</div><div data-calbody>${calBody()}</div></div>
          <div class="side-col">
            <div class="card" data-daypanel>${dayPanel()}</div>
            <div class="card"><div class="card-head"><h3>Avvisi</h3><span class="sub">${a.urgenti} urgenti</span><div class="right"><button class="btn btn-ghost btn-sm" data-allalerts>Vedi tutti</button></div></div><div data-alerts style="padding-bottom:6px">${PD.avvisiHTML(a, 4)}</div></div>
          </div>
        </div>`;

      const $ = (s) => view.querySelector(s);
      const rCal = () => { $('[data-calhead]').innerHTML = calHead(); $('[data-calbody]').innerHTML = calBody(); bindCal(); rDay(); };
      const rDay = () => { $('[data-daypanel]').innerHTML = dayPanel(); bindDay(); };
      const bindCal = () => {
        const c = PD.ui.cal;
        PD.$$('[data-nav]', view).forEach((b) => (b.onclick = () => { c.m += +b.dataset.nav; if (c.m < 0) { c.m = 11; c.y--; } if (c.m > 11) { c.m = 0; c.y++; } rCal(); }));
        $('[data-today]').onclick = () => { const n = new Date(); c.y = n.getFullYear(); c.m = n.getMonth(); c.sel = PD.today(); rCal(); };
        PD.$$('[data-view]', view).forEach((b) => (b.onclick = () => { c.view = b.dataset.view; rCal(); }));
        PD.$$('[data-f]', view).forEach((b) => (b.onclick = () => { const k = b.dataset.f; c.filtri = c.filtri.includes(k) ? c.filtri.filter((x) => x !== k) : [...c.filtri, k]; rCal(); }));
        const ics = $('[data-ics]'); if (ics) ics.onclick = PD.avv.esportaICS;
        PD.$$('[data-day]', view).forEach((el) => {
          el.onclick = () => {
            c.sel = el.dataset.day;
            const d = PD.d(c.sel);
            if (d.getMonth() !== c.m) { c.m = d.getMonth(); c.y = d.getFullYear(); rCal(); return; }
            PD.$$('.cal-cell.sel', view).forEach((x) => x.classList.remove('sel'));
            el.classList.add('sel'); rDay();
            if (window.innerWidth <= 1200) $('[data-daypanel]').scrollIntoView({ behavior: 'smooth', block: 'start' });
          };
          el.ondblclick = () => A.nuovoPromemoria(el.dataset.day);
        });
        PD.bindEvItems($('[data-calbody]'), () => PD.render());
      };
      const bindDay = () => {
        const dp = $('[data-daypanel]');
        PD.bindEvItems(dp, () => PD.render());
        PD.$$('[data-add]', dp).forEach((b) => (b.onclick = () => {
          const d = PD.ui.cal.sel;
          if (b.dataset.add === 'pro') A.nuovoPromemoria(d);
          else if (b.dataset.add === 'lav') A.nuovoLavoro({ data: d });
          else A.nuovaOccupazione({ dal: d });
        }));
      };
      bindCal(); bindDay();
      PD.bindEvItems($('[data-alerts]'));
      PD.$$('[data-allalerts]', view).forEach((b) => (b.onclick = A.apriAvvisi));
      $('[data-wa]').onclick = PD.avv.whatsappRiepilogo;
      $('[data-gm]').onclick = PD.avv.gmailRiepilogo;
      PD.$$('[data-go]', view).forEach((k) => (k.onclick = () => (location.hash = '#/' + k.dataset.go)));
      PD.animateRings(view); PD.countUp(view);
      requestAnimationFrame(() => PD.$$('[data-w]', view).forEach((i) => (i.style.width = i.dataset.w)));
    }
  };
})();
