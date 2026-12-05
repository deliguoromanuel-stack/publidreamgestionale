/* =========================================================
   PUBLIDREAM · core: dati, date, calcoli, eventi
   ========================================================= */
(function () {
  'use strict';
  const PD = (window.PD = window.PD || {});
  const KEY = 'publidream_dati_v1';

  /* ---------------- utilità date ---------------- */
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const MESI_B = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  const GIORNI = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
  const GIORNI_B = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
  Object.assign(PD, { MESI, MESI_B, GIORNI, GIORNI_B });

  const pad = (n) => String(n).padStart(2, '0');
  PD.iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  PD.today = () => PD.iso(new Date());
  PD.d = (iso) => new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
  PD.add = (iso, n) => { const d = PD.d(iso); d.setDate(d.getDate() + n); return PD.iso(d); };
  PD.diff = (a, b) => Math.round((PD.d(b) - PD.d(a)) / 864e5);
  PD.addMonths = (iso, n) => {
    const d = PD.d(iso), day = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + n);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
    return PD.iso(d);
  };
  PD.dow = (iso) => (PD.d(iso).getDay() + 6) % 7; // 0 = lunedì
  PD.validISO = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  PD.fd = (iso, mode = 'short') => {
    if (!PD.validISO(iso)) return '—';
    const d = PD.d(iso);
    switch (mode) {
      case 'dm': return `${d.getDate()} ${MESI_B[d.getMonth()]}`;
      case 'num': return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
      case 'numb': return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
      case 'long': return `${GIORNI[PD.dow(iso)]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
      case 'dlong': return `${GIORNI[PD.dow(iso)]} ${d.getDate()} ${MESI[d.getMonth()]}`;
      default: return `${d.getDate()} ${MESI_B[d.getMonth()]} ${d.getFullYear()}`;
    }
  };
  PD.rel = (iso) => {
    if (!PD.validISO(iso)) return '';
    const n = PD.diff(PD.today(), iso);
    if (n === 0) return 'oggi';
    if (n === 1) return 'domani';
    if (n === -1) return 'ieri';
    return n > 0 ? `tra ${n} gg` : `${-n} gg fa`;
  };

  /* ---------------- utilità varie ---------------- */
  const EUR = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
  const EUR0 = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  PD.eur = (n) => EUR.format(+n || 0);
  PD.eur0 = (n) => EUR0.format(+n || 0);
  PD.num = (n, dec = 0) => new Intl.NumberFormat('it-IT', { maximumFractionDigits: dec }).format(+n || 0);
  PD.round2 = (n) => Math.round((+n || 0) * 100) / 100;
  PD.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  PD.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  PD.norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  PD.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  PD.colorFor = (str) => {
    let h = 0; const s = String(str || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const hues = [205, 190, 265, 330, 150, 25, 45, 175, 290, 230, 350, 120];
    return `hsl(${hues[h % hues.length] + (h % 9)} 78% 58%)`;
  };
  PD.initials = (name) => String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  PD.telWA = (tel) => {
    let t = String(tel || '').replace(/[^\d+]/g, '');
    if (!t) return '';
    if (t.startsWith('+')) t = t.slice(1);
    else if (t.startsWith('00')) t = t.slice(2);
    else if (t.length <= 10) t = '39' + t;
    return t;
  };

  /* ---------------- stato iniziale ---------------- */
  function annoObiettivi() { const d = new Date(); return d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear(); }

  function defaultState() {
    const seed = window.PD_SEED || { impianti: [], mezzi: [] };
    const y = annoObiettivi();
    return {
      v: 2,
      updatedAt: 0,
      azienda: {
        nome: 'Publidream', titolare: 'Cesare Deliguoro Agusto', ruolo: 'Titolare',
        telefono: '333 2066383', telefono2: '347 5833049', email: 'cesare2409@gmail.com',
        piva: '', indirizzo: '', iban: '', sito: ''
      },
      impostazioni: {
        iva: 22, unitaGiorni: 14, validitaPreventivo: 30,
        // listino Publidream: prezzo per impianto ogni 2 settimane
        listino: { '3x2': 80, '2x3': 80, '5x2': 100, '6x3': 120 },
        listinoVela: '',
        condizioni: '',
        preavvisi: [30, 7, 1],
        emailAvvisi: 'cesare2409@gmail.com',
        waNumero: '',
        scriptUrl: '', scriptKey: '', autoSync: true,
        notificheBrowser: false,
        pinHash: '',
        tema: 'dark'
      },
      impianti: seed.impianti.map((i) => ({ ...i, prezzo: null, note: '', illuminato: false, attivo: true, seed: true })),
      mezzi: seed.mezzi.map((m) => ({ ...m, revisione: '', bollo: '', altre: [], note: '', seed: true })),
      assicurazioni: seed.mezzi.map((m) => ({
        id: 'ass-' + m.id, mezzoId: m.id, oggetto: 'RCA ' + m.nome, compagnia: '', polizza: '', scadenza: '',
        premio: '', frazionamento: 'Annuale', agente: '', telAgente: '', note: ''
      })),
      clienti: [], occupazioni: [], preventivi: [], lavori: [], promemoria: [],
      obiettivi: [],
      bozza: null,
      seedRemoved: []
    };
  }

  function load() {
    const def = defaultState();
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') return def;
    return migrate(s, def);
  }

  const OLD_COND = 'Prezzi IVA esclusa.\nStampa dei manifesti esclusa, salvo diversa indicazione.\nPagamento: 50% alla conferma, saldo all\'inizio della campagna.\nLe date di affissione possono variare di ±2 giorni per condizioni meteo.';
  function migrate(s, def = defaultState()) {
    for (const k of Object.keys(def)) if (s[k] === undefined) s[k] = def[k];
    s.azienda = { ...def.azienda, ...(s.azienda || {}) };
    s.impostazioni = { ...def.impostazioni, ...(s.impostazioni || {}) };
    s.impostazioni.listino = { ...def.impostazioni.listino, ...((s.impostazioni || {}).listino || {}) };
    ['impianti', 'mezzi', 'assicurazioni', 'clienti', 'occupazioni', 'preventivi', 'lavori', 'promemoria', 'obiettivi', 'seedRemoved'].forEach((k) => { if (!Array.isArray(s[k])) s[k] = []; });
    // nuove foto/impianti aggiunti nel repository → compaiono in automatico
    const removed = new Set(s.seedRemoved);
    const impIds = new Set(s.impianti.map((i) => i.id));
    def.impianti.forEach((i) => { if (!impIds.has(i.id) && !removed.has(i.id)) s.impianti.push(i); });
    const mezIds = new Set(s.mezzi.map((m) => m.id));
    def.mezzi.forEach((m) => { if (!mezIds.has(m.id) && !removed.has(m.id)) s.mezzi.push(m); });
    // v2: listino a 2 settimane, niente valori di esempio
    if ((+s.v || 1) < 2) {
      s.impostazioni.listino = { ...def.impostazioni.listino };
      s.impostazioni.listinoVela = '';
      s.impostazioni.unitaGiorni = 14;
      if (s.impostazioni.condizioni === OLD_COND) s.impostazioni.condizioni = '';
      s.obiettivi = s.obiettivi.filter((o) => !o.esempio);
      if (s.bozza && !s.bozza.id) s.bozza = null;
      s.v = 2;
    }
    s.impianti.sort((a, b) => (a.num || 0) - (b.num || 0));
    s.mezzi.forEach((m) => { if (!Array.isArray(m.altre)) m.altre = []; });
    s.obiettivi.forEach((o) => { if (!Array.isArray(o.milestones)) o.milestones = []; });
    return s;
  }
  PD.migrate = migrate;
  PD.defaultState = defaultState;
  PD.S = load();

  const listeners = new Set();
  PD.onSave = (fn) => listeners.add(fn);
  PD.save = (opts = {}) => {
    PD.S.updatedAt = Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify(PD.S));
    } catch (e) {
      PD.toast && PD.toast('Memoria del browser piena: esporta un backup e riduci le foto caricate.', 'err');
    }
    if (!opts.silent) listeners.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
  };
  PD.replaceState = (data) => {
    PD.S = migrate(data);
    localStorage.setItem(KEY, JSON.stringify(PD.S));
  };
  PD.resetAll = () => { localStorage.removeItem(KEY); PD.S = defaultState(); PD.save(); };

  /* ---------------- accesso entità ---------------- */
  const byId = (arr, id) => arr.find((x) => x.id === id);
  PD.imp = (id) => byId(PD.S.impianti, id);
  PD.cliente = (id) => byId(PD.S.clienti, id);
  PD.mezzo = (id) => byId(PD.S.mezzi, id);
  PD.impAttivi = () => PD.S.impianti.filter((i) => i.attivo !== false);
  PD.impLabel = (imp, long) => (imp ? `#${imp.num} ${imp.comune}${long ? ' · ' + imp.formato + ' ' + (imp.lato || '') : ''}` : 'Impianto rimosso');
  PD.clienteNome = (id, fallback) => (PD.cliente(id) || {}).nome || fallback || '';
  PD.trovaCliente = (nome) => {
    const n = PD.norm(nome).trim();
    return n ? PD.S.clienti.find((c) => PD.norm(c.nome).trim() === n) : null;
  };
  PD.ensureCliente = (nome, extra = {}) => {
    nome = String(nome || '').trim();
    if (!nome) return null;
    let c = PD.trovaCliente(nome);
    if (!c) { c = { id: PD.uid(), nome, referente: '', telefono: '', email: '', piva: '', indirizzo: '', note: '', creato: PD.today() }; PD.S.clienti.push(c); }
    for (const [k, v] of Object.entries(extra)) if (v && !c[k]) c[k] = v;
    return c;
  };
  PD.comuni = () => [...new Set(PD.S.impianti.map((i) => i.comune))].sort((a, b) => a.localeCompare(b, 'it'));
  PD.formati = () => [...new Set(PD.S.impianti.map((i) => i.formato))].sort((a, b) => parseFloat(b.replace(',', '.')) - parseFloat(a.replace(',', '.')));

  /* ---------------- prezzi ---------------- */
  PD.prezzoListino = (imp) => {
    if (!imp) return 0;
    if (imp.prezzo !== null && imp.prezzo !== '' && imp.prezzo !== undefined && !isNaN(+imp.prezzo)) return +imp.prezzo;
    const I = PD.S.impostazioni;
    if (imp.tipo === 'Vela') return +I.listinoVela || 0;
    return +I.listino[imp.formato] || 0;
  };
  PD.prezzoPeriodo = (imp, giorni, base) => {
    const u = +PD.S.impostazioni.unitaGiorni || 14;
    const b = base === undefined ? PD.prezzoListino(imp) : +base;
    return PD.round2((b * (+giorni || 0)) / u);
  };
  PD.unitaLabel = () => { const u = +PD.S.impostazioni.unitaGiorni || 14; return u === 30 ? 'mese' : u === 14 ? '2 sett.' : u === 7 ? 'sett.' : `${u} gg`; };
  // durate rapide proposte nei moduli, in base all'unità del listino
  PD.durate = () => {
    const u = +PD.S.impostazioni.unitaGiorni || 14;
    if (u === 30) return [[14, '14 gg'], [30, '1 mese'], [60, '2 mesi'], [90, '3 mesi'], [180, '6 mesi'], [365, '1 anno']];
    if (u === 7) return [[7, '1 sett.'], [14, '2 sett.'], [21, '3 sett.'], [28, '4 sett.'], [56, '8 sett.'], [91, '13 sett.']];
    return [[14, '2 sett.'], [28, '4 sett.'], [42, '6 sett.'], [56, '8 sett.'], [84, '12 sett.'], [182, '26 sett.'], [364, '52 sett.']];
  };

  /* ---------------- occupazioni ---------------- */
  PD.occDi = (impId) => PD.S.occupazioni.filter((o) => o.impiantoId === impId).sort((a, b) => a.dal.localeCompare(b.dal));
  PD.occInRange = (impId, dal, al, exceptId) =>
    PD.S.occupazioni.filter((o) => o.impiantoId === impId && o.id !== exceptId && o.dal <= al && o.al >= dal);
  PD.occAt = (impId, date) => {
    const list = PD.S.occupazioni.filter((o) => o.impiantoId === impId && o.dal <= date && o.al >= date);
    return list.find((o) => o.stato === 'confermata') || list[0] || null;
  };
  PD.occCliente = (o) => (o ? PD.clienteNome(o.clienteId, o.cliente) || (o.stato === 'manutenzione' ? 'Manutenzione' : '—') : '');

  PD.stato = (imp, date = PD.today()) => {
    const o = PD.occAt(imp.id, date);
    if (imp.attivo === false) return { k: 'muted', label: 'Non attivo' };
    if (!o) {
      const next = PD.occDi(imp.id).find((x) => x.dal > date);
      return { k: 'ok', label: 'Libero', next, sub: next ? `occupato dal ${PD.fd(next.dal, 'dm')}` : '' };
    }
    if (o.stato === 'manutenzione') return { k: 'muted', label: 'Manutenzione', o, sub: `fino al ${PD.fd(o.al, 'dm')}` };
    if (o.stato === 'opzione') return { k: 'vio', label: 'Opzionato', o, sub: `${PD.occCliente(o)} · fino al ${PD.fd(o.al, 'dm')}` };
    const left = PD.diff(date, o.al);
    if (left <= 7) return { k: 'warn', label: left === 0 ? 'Si libera domani' : `Libero tra ${left + 1} gg`, o, sub: PD.occCliente(o) };
    return { k: 'bad', label: 'Occupato', o, sub: `${PD.occCliente(o)} · fino al ${PD.fd(o.al, 'dm')}` };
  };

  PD.disponibilita = (imp, dal, al, exceptIds = []) => {
    const ov = PD.occInRange(imp.id, dal, al).filter((o) => !exceptIds.includes(o.id));
    if (!ov.length) return { k: 'ok', label: 'Libero', ov };
    const tot = PD.diff(dal, al) + 1;
    const days = new Set();
    ov.forEach((o) => {
      const s = o.dal > dal ? o.dal : dal, e = o.al < al ? o.al : al;
      for (let d = s; d <= e; d = PD.add(d, 1)) days.add(d);
    });
    if (days.size >= tot) return { k: 'bad', label: 'Occupato', ov };
    return { k: 'warn', label: `Parziale (${tot - days.size} gg liberi)`, ov };
  };

  // taglia le occupazioni esistenti per liberare [dal, al] su un impianto
  PD.liberaPeriodo = (impId, dal, al, exceptId) => {
    const ov = PD.occInRange(impId, dal, al, exceptId);
    ov.forEach((o) => {
      const prima = o.dal < dal ? { dal: o.dal, al: PD.add(dal, -1) } : null;
      const dopo = o.al > al ? { dal: PD.add(al, 1), al: o.al } : null;
      if (prima && dopo) {
        const tot = PD.diff(o.dal, o.al) + 1;
        const clone = { ...o, id: PD.uid(), dal: dopo.dal, al: dopo.al };
        if (o.prezzo) {
          clone.prezzo = PD.round2((o.prezzo * (PD.diff(dopo.dal, dopo.al) + 1)) / tot);
          o.prezzo = PD.round2((o.prezzo * (PD.diff(prima.dal, prima.al) + 1)) / tot);
        }
        o.al = prima.al;
        PD.S.occupazioni.push(clone);
      } else if (prima) {
        if (o.prezzo) o.prezzo = PD.round2((o.prezzo * (PD.diff(prima.dal, prima.al) + 1)) / (PD.diff(o.dal, o.al) + 1));
        o.al = prima.al;
      } else if (dopo) {
        if (o.prezzo) o.prezzo = PD.round2((o.prezzo * (PD.diff(dopo.dal, dopo.al) + 1)) / (PD.diff(o.dal, o.al) + 1));
        o.dal = dopo.dal;
      } else {
        PD.S.occupazioni = PD.S.occupazioni.filter((x) => x.id !== o.id);
      }
    });
    return ov.length;
  };

  /* ---------------- scadenze ---------------- */
  PD.scadStato = (iso) => {
    if (!PD.validISO(iso)) return { k: 'muted', label: 'Da inserire', days: null };
    const n = PD.diff(PD.today(), iso);
    if (n < 0) return { k: 'bad', label: `Scaduta da ${-n} gg`, days: n };
    if (n === 0) return { k: 'bad', label: 'Scade oggi', days: n };
    if (n <= 30) return { k: 'warn', label: `Tra ${n} gg`, days: n };
    return { k: 'ok', label: PD.fd(iso), days: n };
  };
  PD.assDiMezzo = (mezzoId) => PD.S.assicurazioni.filter((a) => a.mezzoId === mezzoId).sort((a, b) => (a.scadenza || '9').localeCompare(b.scadenza || '9'))[0];

  /* ---------------- eventi del calendario ---------------- */
  PD.CATS = {
    campagne: { label: 'Campagne', color: 'var(--c-campagne)', icon: 'megaphone' },
    lavori: { label: 'Affissioni & lavori', color: 'var(--c-lavori)', icon: 'brush' },
    assicurazioni: { label: 'Assicurazioni', color: 'var(--c-assicurazioni)', icon: 'shield' },
    mezzi: { label: 'Mezzi & targhe', color: 'var(--c-mezzi)', icon: 'truck' },
    promemoria: { label: 'Promemoria', color: 'var(--c-promemoria)', icon: 'bell' },
    obiettivi: { label: 'Obiettivi', color: 'var(--c-obiettivi)', icon: 'target' },
    preventivi: { label: 'Preventivi', color: 'var(--c-preventivi)', icon: 'file' }
  };
  PD.CAT_HEX = { campagne: '#22d3ee', lavori: '#a78bfa', assicurazioni: '#f43f5e', mezzi: '#f5a524', promemoria: '#4f8cff', obiettivi: '#22c55e', preventivi: '#f0509b' };

  function occorrenze(p, from, to) {
    const out = [];
    if (!PD.validISO(p.data)) return out;
    const rip = p.ripeti || 'no';
    if (rip === 'no') { if (p.data >= from && p.data <= to) out.push(p.data); return out; }
    let d = p.data, guard = 0, k = 0;
    while (d <= to && guard++ < 2000) {
      if (d >= from) out.push(d);
      k++;
      if (rip === 'settimanale') d = PD.add(p.data, 7 * k);
      else if (rip === 'mensile') d = PD.addMonths(p.data, k);
      else if (rip === 'annuale') d = PD.addMonths(p.data, 12 * k);
      else break;
    }
    return out;
  }
  PD.occorrenze = occorrenze;

  PD.eventi = (from, to) => {
    const S = PD.S, ev = [];
    const push = (e) => { if (PD.validISO(e.date) && e.date >= from && e.date <= to) ev.push(e); };

    // campagne: raggruppate per cliente e data
    const groups = {};
    S.occupazioni.forEach((o) => {
      const imp = PD.imp(o.impiantoId);
      if (o.stato === 'manutenzione') {
        push({ date: o.dal, cat: 'lavori', title: `Manutenzione ${imp ? '#' + imp.num : ''}`, sub: imp ? imp.comune + (o.note ? ' · ' + o.note : '') : o.note, ref: { t: 'occ', id: o.id } });
        return;
      }
      const cl = PD.occCliente(o);
      ['dal', 'al'].forEach((k) => {
        const key = `${o.clienteId || cl}|${o[k]}|${k}|${o.stato}`;
        (groups[key] = groups[key] || { o, k, list: [] }).list.push(o);
      });
    });
    Object.values(groups).forEach(({ o, k, list }) => {
      const cl = PD.occCliente(o);
      const imps = list.map((x) => PD.imp(x.impiantoId)).filter(Boolean);
      const n = imps.length;
      const opz = o.stato === 'opzione' ? ' (opzione)' : '';
      push({
        date: o[k], cat: 'campagne', kind: k === 'dal' ? 'inizio' : 'fine',
        title: `${k === 'dal' ? 'Inizio' : 'Fine'} campagna · ${cl}${opz}`, short: `${k === 'dal' ? '▶' : '■'} ${cl}${n > 1 ? ' (' + n + ')' : ''}`,
        sub: n === 1 ? PD.impLabel(imps[0], true) : `${n} impianti: ${imps.slice(0, 6).map((i) => '#' + i.num).join(', ')}${n > 6 ? '…' : ''}`,
        alert: k === 'al', ref: { t: 'occ', id: o.id, ids: list.map((x) => x.id) }
      });
    });

    S.lavori.forEach((l) => {
      const imp = PD.imp(l.impiantoId);
      const cl = PD.clienteNome(l.clienteId, l.cliente);
      const multi = (l.impianti || []).length > 1;
      push({
        date: l.data, cat: 'lavori', time: l.ora || '',
        title: `${l.tipo}${multi ? ' · ' + l.impianti.length + ' impianti' : imp ? ' #' + imp.num + ' ' + imp.comune : l.luogo ? ' · ' + l.luogo : ''}`,
        sub: [l.titolo, cl, l.operatore ? 'Squadra: ' + l.operatore : ''].filter(Boolean).join(' · '),
        done: l.stato === 'fatto', alert: l.stato !== 'fatto', ref: { t: 'lav', id: l.id }
      });
    });

    S.mezzi.forEach((m) => {
      if (m.revisione) push({ date: m.revisione, cat: 'mezzi', title: `Revisione ${m.targa}`, short: `Rev. ${m.targa}`, sub: m.nome, alert: true, scadenza: true, ref: { t: 'mez', id: m.id } });
      if (m.bollo) push({ date: m.bollo, cat: 'mezzi', title: `Bollo ${m.targa}`, short: `Bollo ${m.targa}`, sub: m.nome, alert: true, scadenza: true, ref: { t: 'mez', id: m.id } });
      (m.altre || []).forEach((a) => { if (a.data) push({ date: a.data, cat: 'mezzi', title: `${a.nome || 'Scadenza'} ${m.targa}`, sub: m.nome, alert: true, scadenza: true, ref: { t: 'mez', id: m.id } }); });
    });

    S.assicurazioni.forEach((a) => {
      const m = PD.mezzo(a.mezzoId);
      if (a.scadenza) push({ date: a.scadenza, cat: 'assicurazioni', title: `Scade assicurazione ${m ? m.targa : a.oggetto}`, short: `Assic. ${m ? m.targa : a.oggetto}`, sub: [m ? m.nome : '', a.compagnia, a.polizza ? 'Pol. ' + a.polizza : ''].filter(Boolean).join(' · '), alert: true, scadenza: true, ref: { t: 'ass', id: a.id } });
    });

    S.promemoria.forEach((p) => {
      occorrenze(p, from, to).forEach((d) => {
        const done = p.ripeti && p.ripeti !== 'no' ? (p.fatte || []).includes(d) : !!p.fatto;
        push({ date: d, cat: 'promemoria', time: p.ora || '', title: p.titolo, sub: [p.categoria !== 'Generale' ? p.categoria : '', p.note].filter(Boolean).join(' · '), done, alert: !done, ref: { t: 'pro', id: p.id, date: d } });
      });
    });

    S.obiettivi.forEach((o) => { if (o.scadenza) push({ date: o.scadenza, cat: 'obiettivi', title: `Obiettivo: ${o.titolo}`, sub: o.tipo === 'annuo' ? `Obiettivo ${o.anno}` : 'Obiettivo generale', ref: { t: 'obi', id: o.id } }); });

    S.preventivi.forEach((p) => {
      if (p.stato === 'inviato' && p.data) {
        const sc = PD.add(p.data, +PD.S.impostazioni.validitaPreventivo || 30);
        push({ date: sc, cat: 'preventivi', title: `Scade preventivo ${p.numero}`, sub: `${PD.clienteNome(p.clienteId, p.clienteNome)} · ${PD.eur(PD.totaliPreventivo(p).totale)}`, alert: true, ref: { t: 'prev', id: p.id } });
      }
    });

    const order = Object.keys(PD.CATS);
    ev.sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99') || order.indexOf(a.cat) - order.indexOf(b.cat));
    return ev;
  };

  /* ---------------- avvisi ---------------- */
  PD.avvisi = () => {
    const t = PD.today();
    const maxPre = Math.max(30, ...(PD.S.impostazioni.preavvisi || [30]).map(Number).filter((n) => !isNaN(n)));
    const ev = PD.eventi(PD.add(t, -120), PD.add(t, maxPre));
    const scaduti = [], oggi = [], settimana = [], scadenze = [];
    ev.forEach((e) => {
      if (e.done) return;
      const n = PD.diff(t, e.date);
      if (n < 0) {
        if (e.scadenza || (e.cat === 'lavori' && n >= -60) || (e.cat === 'promemoria' && n >= -30)) scaduti.push(e);
        return;
      }
      if (n === 0) { if (e.cat !== 'obiettivi') oggi.push(e); return; }
      if (n <= 7 && (e.alert || e.cat === 'campagne')) { settimana.push(e); return; }
      if (e.scadenza && n <= maxPre) scadenze.push(e);
    });
    // per le scadenze passate, mostra solo l'ultima per elemento (non duplicare dopo il rinnovo)
    const mancanti = PD.S.assicurazioni.filter((a) => !a.scadenza).map((a) => ({ cat: 'assicurazioni', title: `Inserisci scadenza: ${a.oggetto}`, sub: 'Dato mancante', ref: { t: 'ass', id: a.id } }));
    const mezziSenza = PD.S.mezzi.filter((m) => !m.revisione).map((m) => ({ cat: 'mezzi', title: `Inserisci revisione: ${m.targa}`, sub: m.nome, ref: { t: 'mez', id: m.id } }));
    return { scaduti, oggi, settimana, scadenze, mancanti: mancanti.concat(mezziSenza), urgenti: scaduti.length + oggi.length + settimana.filter((e) => e.cat !== 'campagne' || e.kind === 'fine').length };
  };

  /* ---------------- preventivi ---------------- */
  PD.totaliPreventivo = (p) => {
    const righe = (p.righe || []).reduce((s, r) => s + (+r.prezzo || 0), 0);
    const extra = (p.extra || []).reduce((s, x) => s + (+x.qta || 0) * (+x.prezzo || 0), 0);
    const lordo = righe + extra;
    const sconto = PD.round2((lordo * (+p.sconto || 0)) / 100);
    const imponibile = PD.round2(lordo - sconto);
    const iva = PD.round2((imponibile * (p.iva === undefined ? +PD.S.impostazioni.iva : +p.iva)) / 100);
    return { righe: PD.round2(righe), extra: PD.round2(extra), lordo: PD.round2(lordo), sconto, imponibile, iva, totale: PD.round2(imponibile + iva) };
  };
  PD.nuovoNumeroPreventivo = () => {
    const y = new Date().getFullYear();
    const nums = PD.S.preventivi.filter((p) => String(p.numero || '').startsWith(y + '/')).map((p) => +String(p.numero).split('/')[1] || 0);
    return `${y}/${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0')}`;
  };

  /* ---------------- metriche obiettivi ---------------- */
  PD.fatturatoAnno = (y) => PD.S.occupazioni.filter((o) => o.stato === 'confermata' && String(o.dal).startsWith(String(y))).reduce((s, o) => s + (+o.prezzo || 0), 0);
  PD.fatturatoMesi = (y) => {
    const m = Array(12).fill(0);
    PD.S.occupazioni.forEach((o) => { if (o.stato === 'confermata' && String(o.dal).startsWith(String(y))) m[+o.dal.slice(5, 7) - 1] += +o.prezzo || 0; });
    return m;
  };
  PD.occupazioneAnno = (y) => {
    const start = `${y}-01-01`; const t = PD.today();
    let end = `${y}-12-31`;
    if (t.slice(0, 4) === String(y)) end = t; // anno in corso: fino a oggi
    const days = PD.diff(start, end) + 1;
    const imps = PD.impAttivi();
    if (!imps.length || days <= 0) return 0;
    let occ = 0;
    imps.forEach((imp) => {
      const set = new Set();
      PD.occInRange(imp.id, start, end).forEach((o) => {
        if (o.stato !== 'confermata') return;
        const s = o.dal > start ? o.dal : start, e = o.al < end ? o.al : end;
        for (let d = s; d <= e; d = PD.add(d, 1)) set.add(d);
      });
      occ += set.size;
    });
    return Math.round((occ / (imps.length * days)) * 1000) / 10;
  };
  PD.clientiAnno = (y) => new Set(PD.S.occupazioni.filter((o) => o.stato === 'confermata' && String(o.dal).startsWith(String(y))).map((o) => o.clienteId || o.cliente)).size;
  PD.contrattiAnno = (y) => PD.S.preventivi.filter((p) => p.stato === 'accettato' && String(p.data).startsWith(String(y))).length;
  PD.valoreObiettivo = (o) => {
    const y = o.anno || new Date().getFullYear();
    switch (o.metrica) {
      case 'fatturato': return PD.fatturatoAnno(y);
      case 'occupazione': return PD.occupazioneAnno(y);
      case 'clienti': return PD.clientiAnno(y);
      case 'contratti': return PD.contrattiAnno(y);
      case 'checklist': { const m = o.milestones || []; return m.length ? Math.round((m.filter((x) => x.ok).length / m.length) * 100) : 0; }
      default: return +o.attuale || 0;
    }
  };
  PD.METRICHE = {
    fatturato: { label: 'Fatturato (€) — automatico', unit: '€' },
    occupazione: { label: 'Occupazione media impianti (%) — automatico', unit: '%' },
    clienti: { label: 'Clienti attivi nell\'anno — automatico', unit: '' },
    contratti: { label: 'Preventivi accettati — automatico', unit: '' },
    checklist: { label: 'Checklist di traguardi (%)', unit: '%' },
    manuale: { label: 'Valore manuale', unit: '' }
  };
  PD.fmtMetrica = (o, v) => {
    const u = (PD.METRICHE[o.metrica] || {}).unit;
    if (o.metrica === 'fatturato') return PD.eur0(v);
    if (u === '%') return PD.num(v, 1) + '%';
    return PD.num(v, 1) + (o.unita ? ' ' + o.unita : '');
  };
})();
