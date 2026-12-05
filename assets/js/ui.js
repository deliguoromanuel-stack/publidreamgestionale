/* =========================================================
   PUBLIDREAM · interfaccia: icone, modali, drawer, toast, form, ricerca
   ========================================================= */
(function () {
  'use strict';
  const PD = window.PD;
  const esc = PD.esc;

  const I = {
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    calplus: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v5M9.5 16.5h5"/>',
    billboard: '<rect x="2" y="3" width="20" height="12" rx="2"/><path d="M7 15v6M17 15v6M5 21h4M15 21h4M6 7h7M6 10.5h4"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    gantt: '<path d="M3 3v18h18"/><rect x="7" y="6" width="8" height="3" rx="1"/><rect x="10" y="11" width="9" height="3" rx="1"/><rect x="6" y="16" width="6" height="3" rx="1"/>',
    brush: '<path d="M9.06 11.9 18 3l3 3-8.94 8.94"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/>',
    truck: '<path d="M1 4h14v12H1zM15 8h4l3 3v5h-7"/><circle cx="5.5" cy="18" r="2.2"/><circle cx="18.5" cy="18" r="2.2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    whatsapp: '<path d="M3 21l1.7-4.6A9 9 0 1 1 8 19.6z"/><path d="M8.5 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.9-1-1 .9a4 4 0 0 1-2.3-2.3l.9-1-1-1.9z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    euro: '<path d="M4 10h12M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    sparkles: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M19 3v4M17 5h4"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
    tag: '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>'
  };
  PD.ICONS = I;
  PD.icon = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;
  PD.$ = (s, r = document) => r.querySelector(s);
  PD.$$ = (s, r = document) => [...r.querySelectorAll(s)];

  // gradiente globale per gli anelli
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gradRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset=".55" stop-color="#4f8cff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs></svg>');

  PD.ring = (pct, label) => {
    const p = Math.max(0, Math.min(100, +pct || 0));
    const r = 26, c = 2 * Math.PI * r;
    return `<div class="ring"><svg viewBox="0 0 64 64"><circle class="r-bg" cx="32" cy="32" r="${r}" fill="none" stroke-width="7"/><circle class="r-fg" cx="32" cy="32" r="${r}" fill="none" stroke-width="7" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c * (1 - p / 100)}"/></svg><b>${label ?? Math.round(p) + '%'}</b></div>`;
  };
  PD.animateRings = (root = document) => {
    requestAnimationFrame(() => requestAnimationFrame(() => PD.$$('.r-fg[data-off]', root).forEach((c) => { c.style.strokeDashoffset = c.dataset.off; })));
  };
  PD.countUp = (root = document) => {
    PD.$$('[data-count]', root).forEach((el) => {
      const target = +el.dataset.count, fmt = el.dataset.fmt;
      const t0 = performance.now(), dur = 700;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), v = target * (1 - Math.pow(1 - k, 3));
        el.textContent = fmt === 'eur' ? PD.eur0(v) : PD.num(k === 1 ? target : Math.round(v));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };

  /* ---------------- toast ---------------- */
  PD.toast = (msg, type = 'ok', action) => {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `${PD.icon(type === 'err' ? 'alert' : type === 'info' ? 'info' : 'check')}<span>${msg}</span>`;
    if (action) {
      const b = document.createElement('button');
      b.className = 'btn btn-sm'; b.textContent = action.label;
      b.onclick = () => { action.fn(); el.remove(); };
      el.appendChild(b);
    }
    root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, action ? 5200 : 3000);
  };

  /* ---------------- modale ---------------- */
  const stack = [];
  PD.modal = ({ title, icon = 'sparkles', body = '', foot = '', wide = false, onMount, onClose }) => {
    const root = document.getElementById('modal-root');
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
      <div class="modal-head"><span class="m-ico">${PD.icon(icon)}</span><h3>${title}</h3><span class="spacer"></span><button class="icon-btn sm" data-close aria-label="Chiudi">${PD.icon('x')}</button></div>
      <div class="modal-body">${body}</div>
      ${foot ? `<div class="modal-foot">${foot}</div>` : ''}
    </div>`;
    root.appendChild(ov);
    const m = ov.firstElementChild;
    const api = {
      el: m,
      close: () => {
        ov.remove();
        const i = stack.indexOf(api); if (i >= 0) stack.splice(i, 1);
        onClose && onClose();
      }
    };
    stack.push(api);
    ov.addEventListener('mousedown', (e) => { if (e.target === ov) api.close(); });
    m.querySelector('[data-close]').onclick = api.close;
    onMount && onMount(m, api);
    setTimeout(() => { const f = m.querySelector('[autofocus]') || m.querySelector('.modal-body input:not([type=checkbox]):not([type=date]), .modal-body textarea'); f && window.innerWidth > 900 && f.focus(); }, 60);
    return api;
  };
  PD.closeTop = () => {
    const pal = document.querySelector('.palette-ov'); if (pal) { pal.remove(); return true; }
    if (stack.length) { stack[stack.length - 1].close(); return true; }
    const dr = document.querySelector('.drawer'); if (dr) { PD.closeDrawer(); return true; }
    const qm = document.getElementById('quickMenu'); if (qm && !qm.hidden) { qm.hidden = true; return true; }
    return false;
  };
  PD.confirm = ({ title = 'Sei sicuro?', text = '', ok = 'Conferma', danger = false, icon = 'alert' } = {}) => new Promise((res) => {
    let done = false;
    PD.modal({
      title, icon, body: `<p style="margin:0;color:var(--txt-2)">${text}</p>`,
      foot: `<span class="spacer"></span><button class="btn" data-no>Annulla</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-yes>${ok}</button>`,
      onMount: (m, api) => {
        m.querySelector('[data-no]').onclick = () => { done = true; api.close(); res(false); };
        m.querySelector('[data-yes]').onclick = () => { done = true; api.close(); res(true); };
        setTimeout(() => m.querySelector('[data-yes]').focus(), 50);
      },
      onClose: () => { if (!done) res(false); }
    });
  });

  /* ---------------- drawer ---------------- */
  PD.drawer = ({ title, body = '', foot = '', onMount, onClose }) => {
    PD.closeDrawer();
    const root = document.getElementById('drawer-root');
    root.innerHTML = `<div class="drawer-ov"></div><aside class="drawer" role="dialog"><div class="drawer-head"><h3>${title}</h3><span class="spacer"></span><button class="icon-btn sm" data-close aria-label="Chiudi">${PD.icon('x')}</button></div><div class="drawer-body">${body}</div>${foot ? `<div class="drawer-foot">${foot}</div>` : ''}</aside>`;
    const dr = root.querySelector('.drawer');
    PD._drawerClose = onClose;
    root.querySelector('.drawer-ov').onclick = PD.closeDrawer;
    dr.querySelector('[data-close]').onclick = PD.closeDrawer;
    onMount && onMount(dr);
    return dr;
  };
  PD.closeDrawer = () => {
    const root = document.getElementById('drawer-root');
    if (root && root.innerHTML) { root.innerHTML = ''; const f = PD._drawerClose; PD._drawerClose = null; f && f(); }
  };

  /* ---------------- form ---------------- */
  PD.opts = (list, sel) => list.map((o) => {
    const [v, l] = Array.isArray(o) ? o : [o, o];
    return `<option value="${esc(v)}" ${String(v) === String(sel ?? '') ? 'selected' : ''}>${esc(l)}</option>`;
  }).join('');
  PD.impOpts = (sel, empty = '— Nessun impianto —') =>
    (empty !== null ? `<option value="">${empty}</option>` : '') +
    PD.S.impianti.map((i) => `<option value="${i.id}" ${i.id === sel ? 'selected' : ''}>#${i.num} · ${esc(i.comune)} · ${esc(i.formato)} ${esc(i.lato || '')}</option>`).join('');
  PD.clientiDatalist = () => `<datalist id="dl-clienti">${PD.S.clienti.map((c) => `<option value="${esc(c.nome)}">`).join('')}</datalist>`;

  PD.fields = (defs, v = {}) => `<div class="form-grid">${defs.map((f) => {
    if (f.t === 'html') return `<div class="fld ${f.w || ''}">${f.html}</div>`;
    const val = v[f.k] ?? f.def ?? '';
    const req = f.req ? 'required' : '';
    let ctl;
    switch (f.t) {
      case 'select': ctl = `<select class="select" name="${f.k}" ${req}>${f.html || PD.opts(f.o || [], val)}</select>`; break;
      case 'textarea': ctl = `<textarea class="input" name="${f.k}" rows="${f.rows || 3}" placeholder="${esc(f.ph || '')}">${esc(val)}</textarea>`; break;
      case 'check': return `<label class="fld ${f.w || ''} check" style="flex-direction:row;align-self:end;padding-bottom:8px"><input type="checkbox" name="${f.k}" ${val ? 'checked' : ''}><span style="color:var(--txt);font-size:13.5px">${f.l}</span></label>`;
      default: ctl = `<input class="input" name="${f.k}" type="${f.t || 'text'}" value="${esc(val)}" placeholder="${esc(f.ph || '')}" ${f.list ? `list="${f.list}"` : ''} ${f.step ? `step="${f.step}"` : ''} ${f.min !== undefined ? `min="${f.min}"` : ''} ${req} ${f.af ? 'autofocus' : ''} autocomplete="off">`;
    }
    return `<label class="fld ${f.w || ''}"><span>${f.l}${f.req ? ' *' : ''}</span>${ctl}${f.hint ? `<small class="hint">${f.hint}</small>` : ''}</label>`;
  }).join('')}</div>`;
  PD.readFields = (root) => {
    const o = {};
    PD.$$('[name]', root).forEach((el) => {
      if (el.type === 'checkbox') o[el.name] = el.checked;
      else if (el.type === 'number') o[el.name] = el.value === '' ? '' : +el.value;
      else o[el.name] = String(el.value).trim();
    });
    return o;
  };

  /* ---------------- selettore multiplo impianti ---------------- */
  PD.impPicker = (host, { selected = [], onChange } = {}) => {
    let sel = [...selected], hl = 0, items = [];
    host.innerHTML = `<div class="picker"><div class="picker-chips"><span class="pc-list"></span><input type="text" placeholder="Cerca per numero o comune… (es. 31, Cassino, 6x3)"></div><div class="picker-drop" hidden></div></div>`;
    const chips = host.querySelector('.pc-list'), inp = host.querySelector('input'), drop = host.querySelector('.picker-drop');
    host.querySelector('.picker-chips').onclick = () => inp.focus();
    const renderChips = () => {
      chips.style.display = 'contents';
      chips.innerHTML = sel.map((id) => { const i = PD.imp(id); return i ? `<span class="picker-chip">#${i.num} ${esc(i.comune)}<button type="button" data-rm="${id}" aria-label="Rimuovi">${PD.icon('x')}</button></span>` : ''; }).join('');
      PD.$$('[data-rm]', chips).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); sel = sel.filter((x) => x !== b.dataset.rm); renderChips(); onChange && onChange(sel); }));
    };
    const search = () => {
      const q = PD.norm(inp.value).trim();
      const toks = q.split(/\s+/).filter(Boolean);
      items = PD.S.impianti.filter((i) => !sel.includes(i.id)).filter((i) => {
        if (!toks.length) return true;
        const hay = PD.norm(`#${i.num} ${i.num} ${i.comune} ${i.localita} ${i.formato} ${i.tipo} ${i.lato}`);
        return toks.every((t) => (/^\d+$/.test(t) ? new RegExp(`(^|[#\\s])${t}(\\s|$)`).test(hay) || hay.includes(t) : hay.includes(t)));
      }).slice(0, 40);
      hl = 0;
      const comuneMatch = toks.length && PD.comuni().find((c) => PD.norm(c) === q);
      drop.innerHTML = (comuneMatch ? `<div class="picker-opt" data-all="${esc(comuneMatch)}"><span class="ev-ico" style="--c:var(--accent-2)">${PD.icon('layers')}</span><div><b>Aggiungi tutti gli impianti di ${esc(comuneMatch)}</b><small>${PD.S.impianti.filter((i) => i.comune === comuneMatch).length} impianti</small></div></div>` : '') +
        (items.length ? items.map((i, k) => { const st = PD.stato(i); return `<div class="picker-opt ${k === 0 ? 'hl' : ''}" data-id="${i.id}"><img src="${i.foto}" alt="" loading="lazy"><div style="flex:1;min-width:0"><b>#${i.num} · ${esc(i.comune)}</b><small>${esc(i.formato)} · ${esc(i.lato)} · ${esc(i.localita)}</small></div><span class="pill ${st.k}">${st.label}</span></div>`; }).join('') : '<div class="empty small">Nessun impianto trovato</div>');
      drop.hidden = false;
      PD.$$('[data-id]', drop).forEach((el) => (el.onmousedown = (e) => { e.preventDefault(); add(el.dataset.id); }));
      PD.$$('[data-all]', drop).forEach((el) => (el.onmousedown = (e) => { e.preventDefault(); PD.S.impianti.filter((i) => i.comune === el.dataset.all).forEach((i) => { if (!sel.includes(i.id)) sel.push(i.id); }); inp.value = ''; renderChips(); search(); onChange && onChange(sel); }));
    };
    const add = (id) => { if (!sel.includes(id)) sel.push(id); inp.value = ''; renderChips(); search(); onChange && onChange(sel); };
    inp.addEventListener('focus', search);
    inp.addEventListener('input', search);
    inp.addEventListener('blur', () => setTimeout(() => (drop.hidden = true), 120));
    inp.addEventListener('keydown', (e) => {
      const opts = PD.$$('[data-id]', drop);
      if (e.key === 'ArrowDown') { e.preventDefault(); hl = Math.min(opts.length - 1, hl + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); hl = Math.max(0, hl - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (opts[hl]) add(opts[hl].dataset.id); return; }
      else if (e.key === 'Backspace' && !inp.value && sel.length) { sel.pop(); renderChips(); onChange && onChange(sel); return; }
      else return;
      opts.forEach((o, k) => o.classList.toggle('hl', k === hl));
      opts[hl] && opts[hl].scrollIntoView({ block: 'nearest' });
    });
    renderChips();
    return { get: () => sel, set: (ids) => { sel = [...ids]; renderChips(); } };
  };

  /* ---------------- file ---------------- */
  PD.download = (name, content, mime = 'application/octet-stream') => {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  PD.pickFile = (accept) => new Promise((res) => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = accept;
    i.onchange = () => res(i.files[0] || null);
    i.click();
  });
  PD.imageToDataURL = (file, max = 640) => new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = rej; img.src = fr.result;
    };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
  PD.copy = async (text) => {
    try { await navigator.clipboard.writeText(text); PD.toast('Copiato negli appunti'); }
    catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); PD.toast('Copiato negli appunti'); }
  };

  /* ---------------- ricerca rapida (Ctrl+K) ---------------- */
  PD.openPalette = () => {
    if (document.querySelector('.palette-ov')) return;
    const root = document.getElementById('palette-root');
    const ov = document.createElement('div');
    ov.className = 'overlay palette-ov';
    ov.innerHTML = `<div class="palette"><div class="palette-in">${PD.icon('search')}<input type="text" placeholder="Cerca impianti (#31, Cassino), clienti, targhe, pagine, azioni…" autofocus><kbd>Esc</kbd></div><div class="palette-list"></div><div class="palette-foot"><span>↑↓ per muoverti</span><span>Invio per aprire</span><span>Esc per chiudere</span></div></div>`;
    root.appendChild(ov);
    const inp = ov.querySelector('input'), list = ov.querySelector('.palette-list');
    let hl = 0, flat = [];
    const A = PD.actions;
    const base = () => {
      const pages = (PD.PAGES || []).map((p) => ({ g: 'Pagine', ico: p.icon, t: p.title, s: p.sub || '', run: () => (location.hash = '#/' + p.id) }));
      const acts = [
        { g: 'Azioni', ico: 'bell', t: 'Nuovo promemoria', s: 'Aggiungi al calendario', run: () => A.nuovoPromemoria() },
        { g: 'Azioni', ico: 'brush', t: 'Nuova affissione / lavoro esterno', s: 'Pianifica un\'attività', run: () => A.nuovoLavoro() },
        { g: 'Azioni', ico: 'gantt', t: 'Cambia occupazione impianti', s: 'Assegna impianti a un cliente per X giorni', run: () => A.nuovaOccupazione() },
        { g: 'Azioni', ico: 'file', t: 'Nuovo preventivo', s: 'Seleziona impianti e prezzi', run: () => (location.hash = '#/preventivo') },
        { g: 'Azioni', ico: 'shield', t: 'Nuova polizza assicurativa', s: '', run: () => A.apriAssicurazione() },
        { g: 'Azioni', ico: 'user', t: 'Nuovo cliente', s: '', run: () => A.apriCliente() },
        { g: 'Azioni', ico: 'whatsapp', t: 'Invia riepilogo su WhatsApp', s: 'Scadenze e attività dei prossimi giorni', run: () => PD.avv.whatsappRiepilogo() },
        { g: 'Azioni', ico: 'mail', t: 'Invia riepilogo via Gmail', s: '', run: () => PD.avv.gmailRiepilogo() },
        { g: 'Azioni', ico: 'calplus', t: 'Esporta calendario (.ics) per Google Calendar', s: '', run: () => PD.avv.esportaICS() },
        { g: 'Azioni', ico: 'download', t: 'Backup dati (esporta)', s: '', run: () => PD.avv.backup() }
      ];
      return pages.concat(acts);
    };
    const all = () => {
      const imps = PD.S.impianti.map((i) => ({ g: 'Impianti', img: i.foto, t: `#${i.num} · ${i.comune}`, s: `${i.formato} · ${i.lato} · ${i.localita}`, key: `#${i.num} ${i.num} ${i.comune} ${i.localita} ${i.formato}`, num: i.num, run: () => A.apriImpianto(i.id) }));
      const cli = PD.S.clienti.map((c) => ({ g: 'Clienti', ico: 'user', t: c.nome, s: [c.referente, c.telefono, c.email].filter(Boolean).join(' · '), run: () => A.apriCliente(c.id) }));
      const mez = PD.S.mezzi.map((m) => ({ g: 'Mezzi e targhe', ico: 'truck', t: `${m.targa} · ${m.nome}`, s: m.tipo, key: `${m.targa} ${m.targa.replace(/\s/g, '')} ${m.nome}`, run: () => A.apriMezzo(m.id) }));
      return base().concat(imps, cli, mez);
    };
    const render = () => {
      const q = PD.norm(inp.value).trim();
      const toks = q.split(/\s+/).filter(Boolean);
      let res;
      if (!toks.length) res = base();
      else {
        res = all().filter((x) => { const h = PD.norm(`${x.key || ''} ${x.t} ${x.s} ${x.g}`); return toks.every((t) => h.includes(t)); });
        const n = +q.replace('#', '');
        if (!isNaN(n)) res.sort((a, b) => (b.num === n) - (a.num === n));
      }
      flat = res.slice(0, 40);
      hl = 0;
      let html = '', g = '';
      flat.forEach((x, k) => {
        if (x.g !== g) { g = x.g; html += `<div class="palette-grp">${g}</div>`; }
        html += `<div class="palette-item ${k === 0 ? 'hl' : ''}" data-k="${k}"><span class="pi-ico">${x.img ? `<img src="${x.img}" alt="">` : PD.icon(x.ico)}</span><div style="min-width:0"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div></div>`;
      });
      list.innerHTML = html || '<div class="empty">Nessun risultato</div>';
      PD.$$('.palette-item', list).forEach((el) => {
        el.onclick = () => run(+el.dataset.k);
        el.onmousemove = () => { hl = +el.dataset.k; mark(); };
      });
    };
    const mark = () => PD.$$('.palette-item', list).forEach((el) => el.classList.toggle('hl', +el.dataset.k === hl));
    const run = (k) => { const x = flat[k]; if (!x) return; ov.remove(); x.run(); };
    inp.addEventListener('input', render);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); hl = Math.min(flat.length - 1, hl + 1); mark(); PD.$(`.palette-item[data-k="${hl}"]`, list)?.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); hl = Math.max(0, hl - 1); mark(); PD.$(`.palette-item[data-k="${hl}"]`, list)?.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); run(hl); }
    });
    ov.addEventListener('mousedown', (e) => { if (e.target === ov) ov.remove(); });
    render();
    setTimeout(() => inp.focus(), 20);
  };
})();
