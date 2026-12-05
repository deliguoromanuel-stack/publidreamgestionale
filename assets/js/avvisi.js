/* =========================================================
   PUBLIDREAM · avvisi: WhatsApp, Gmail, Google Calendar, .ics,
   notifiche del browser, backup e sincronizzazione cloud
   ========================================================= */
(function () {
  'use strict';
  const PD = window.PD;
  const avv = (PD.avv = {});
  const I = () => PD.S.impostazioni;

  /* ---------------- testo riepilogo ---------------- */
  avv.testoRiepilogo = (forWA = true) => {
    const a = PD.avvisi();
    const B = (s) => (forWA ? `*${s}*` : s.toUpperCase());
    const line = (e, withDate = true) => `• ${withDate ? PD.fd(e.date, 'numb') + ' ' : ''}${e.title}${e.sub ? ' — ' + e.sub : ''}`;
    const out = [B(`${PD.S.azienda.nome} · Promemoria`), PD.fd(PD.today(), 'long'), ''];
    if (a.scaduti.length) out.push(`🔴 ${B('Scaduti / in ritardo')}`, ...a.scaduti.map((e) => line(e)), '');
    if (a.oggi.length) out.push(`📌 ${B('Oggi')}`, ...a.oggi.map((e) => line(e, false)), '');
    if (a.settimana.length) out.push(`🗓️ ${B('Prossimi 7 giorni')}`, ...a.settimana.map((e) => line(e)), '');
    if (a.scadenze.length) out.push(`⏳ ${B('Scadenze in arrivo')}`, ...a.scadenze.map((e) => line(e)), '');
    if (!a.scaduti.length && !a.oggi.length && !a.settimana.length && !a.scadenze.length) out.push('✅ Nessuna scadenza o attività nei prossimi giorni.', '');
    out.push(`— Gestionale ${PD.S.azienda.nome}`);
    return out.join('\n');
  };

  /* ---------------- link esterni ---------------- */
  avv.waLink = (text, numero) => `https://wa.me/${numero ? PD.telWA(numero) : ''}?text=${encodeURIComponent(text)}`;
  avv.gmailLink = (to, subject, body) => {
    if (body.length > 6000) body = body.slice(0, 5990) + '\n…';
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to || '')}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  avv.open = (url) => window.open(url, '_blank', 'noopener');
  avv.whatsappRiepilogo = () => avv.open(avv.waLink(avv.testoRiepilogo(true), I().waNumero));
  avv.gmailRiepilogo = () => avv.open(avv.gmailLink(I().emailAvvisi, `${PD.S.azienda.nome} · Promemoria del ${PD.fd(PD.today(), 'num')}`, avv.testoRiepilogo(false)));
  avv.testoEvento = (e) => `📅 ${PD.fd(e.date, 'long')}${e.time ? ' ore ' + e.time : ''}\n${e.title}${e.sub ? '\n' + e.sub : ''}\n— ${PD.S.azienda.nome}`;
  avv.waEvento = (e) => avv.open(avv.waLink(avv.testoEvento(e), I().waNumero));
  avv.gcalLink = (e) => {
    const d = e.date.replace(/-/g, '');
    let dates;
    if (e.time) {
      const [h, m] = e.time.split(':');
      const end = `${String((+h + 1) % 24).padStart(2, '0')}${m}`;
      dates = `${d}T${h}${m}00/${d}T${end}00`;
    } else dates = `${d}/${PD.add(e.date, 1).replace(/-/g, '')}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${dates}&details=${encodeURIComponent((e.sub || '') + '\n\nDa gestionale ' + PD.S.azienda.nome)}&ctz=Europe/Rome`;
  };

  /* ---------------- esporta .ics ---------------- */
  const icsEsc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const fold = (line) => { const out = []; while (line.length > 73) { out.push(line.slice(0, 73)); line = ' ' + line.slice(73); } out.push(line); return out.join('\r\n'); };
  avv.esportaICS = () => {
    const t = PD.today();
    const ev = PD.eventi(PD.add(t, -30), PD.add(t, 400)).filter((e) => !e.done);
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Publidream//Gestionale//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Publidream', 'X-WR-TIMEZONE:Europe/Rome'];
    ev.forEach((e, k) => {
      const d = e.date.replace(/-/g, '');
      const uid = `${e.cat}-${(e.ref && e.ref.id) || k}-${d}@publidream`;
      L.push('BEGIN:VEVENT', `UID:${uid}`, `DTSTAMP:${stamp}`);
      if (e.time) {
        const [h, m] = e.time.split(':');
        L.push(`DTSTART;TZID=Europe/Rome:${d}T${h}${m}00`, `DTEND;TZID=Europe/Rome:${d}T${String((+h + 1) % 24).padStart(2, '0')}${m}00`);
      } else L.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${PD.add(e.date, 1).replace(/-/g, '')}`);
      L.push(fold(`SUMMARY:${icsEsc(e.title)}`), fold(`DESCRIPTION:${icsEsc(e.sub || '')}`), `CATEGORIES:${icsEsc(PD.CATS[e.cat].label)}`);
      if (e.alert) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', fold(`DESCRIPTION:${icsEsc(e.title)}`), 'TRIGGER:-PT15H', 'END:VALARM');
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    PD.download(`publidream-calendario-${t}.ics`, L.join('\r\n'), 'text/calendar;charset=utf-8');
    PD.toast(`${ev.length} eventi esportati. Importali in Google Calendar → Impostazioni → Importa.`, 'info');
  };

  /* ---------------- notifiche browser ---------------- */
  avv.attivaNotifiche = async () => {
    if (!('Notification' in window)) { PD.toast('Questo browser non supporta le notifiche', 'err'); return false; }
    const p = await Notification.requestPermission();
    if (p !== 'granted') { PD.toast('Permesso notifiche negato dal browser', 'err'); return false; }
    I().notificheBrowser = true; PD.save();
    localStorage.removeItem('pd_notif_' + PD.today());
    avv.notificaBrowser(true);
    return true;
  };
  avv.notificaBrowser = (force) => {
    if (!I().notificheBrowser || !('Notification' in window) || Notification.permission !== 'granted') return;
    const k = 'pd_notif_' + PD.today();
    if (!force && localStorage.getItem(k)) return;
    const a = PD.avvisi();
    const items = [...a.scaduti, ...a.oggi, ...a.settimana];
    localStorage.setItem(k, '1');
    if (!items.length && !force) return;
    try {
      new Notification(`${PD.S.azienda.nome} · ${items.length} promemoria`, {
        body: items.length ? items.slice(0, 5).map((e) => `${PD.fd(e.date, 'numb')} ${e.title}`).join('\n') : 'Nessuna scadenza nei prossimi giorni ✅',
        icon: 'img/icon-192.png', tag: 'publidream-daily'
      });
    } catch (e) { /* alcuni browser mobili richiedono il service worker */ }
  };

  /* ---------------- backup ---------------- */
  avv.backup = () => {
    PD.download(`publidream-backup-${PD.today()}.json`, JSON.stringify(PD.S, null, 1), 'application/json');
    localStorage.setItem('pd_last_backup', PD.today());
    PD.toast('Backup scaricato. Conservalo in un posto sicuro (Drive, chiavetta…)');
  };
  avv.importa = async () => {
    const f = await PD.pickFile('.json,application/json');
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || !Array.isArray(data.impianti)) throw new Error('file non valido');
      const ok = await PD.confirm({ title: 'Ripristinare il backup?', text: `Il file «${PD.esc(f.name)}» sostituirà tutti i dati presenti su questo dispositivo.`, ok: 'Ripristina', danger: true });
      if (!ok) return;
      PD.replaceState(data); PD.save();
      PD.toast('Backup ripristinato');
      PD.render();
    } catch (e) { PD.toast('Impossibile leggere il file di backup', 'err'); }
  };

  /* ---------------- sincronizzazione cloud (Google Apps Script) ---------------- */
  const syncEl = () => document.getElementById('syncState');
  avv.setSync = (kind, text) => {
    const el = syncEl(); if (!el) return;
    el.className = 'sync-state ' + (kind || '');
    el.querySelector('.txt').textContent = text;
  };
  avv.cloudAttivo = () => !!(I().scriptUrl && I().scriptKey);
  const eventiPerScript = () => {
    const t = PD.today();
    return PD.eventi(PD.add(t, -60), PD.add(t, 400)).map((e) => ({ date: e.date, time: e.time || '', title: e.title, sub: e.sub || '', cat: e.cat, catLabel: PD.CATS[e.cat].label, alert: !!e.alert, scadenza: !!e.scadenza, fatto: !!e.done }));
  };
  async function post(payload) {
    const body = JSON.stringify({ key: I().scriptKey, ...payload });
    try {
      const r = await fetch(I().scriptUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, redirect: 'follow' });
      return await r.json();
    } catch (e) {
      await fetch(I().scriptUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
      return { ok: true, opaco: true };
    }
  }
  avv.push = async (silent) => {
    if (!avv.cloudAttivo()) return false;
    avv.setSync('busy', 'Salvataggio sul cloud…');
    try {
      const j = await post({ action: 'save', data: PD.S, eventi: eventiPerScript(), preavvisi: I().preavvisi, email: I().emailAvvisi });
      if (!j.ok) throw new Error(j.errore || 'errore');
      localStorage.setItem('pd_last_push', String(PD.S.updatedAt));
      avv.setSync('cloud', 'Sincronizzato · ' + new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }));
      if (!silent) PD.toast('Dati salvati sul cloud Google');
      return true;
    } catch (e) {
      avv.setSync('err', 'Cloud non raggiungibile');
      if (!silent) PD.toast('Salvataggio cloud non riuscito: controlla URL e chiave', 'err');
      return false;
    }
  };
  avv.pull = async (force) => {
    if (!avv.cloudAttivo()) return false;
    avv.setSync('busy', 'Controllo cloud…');
    try {
      const r = await fetch(`${I().scriptUrl}?key=${encodeURIComponent(I().scriptKey)}&t=${Date.now()}`);
      const j = await r.json();
      if (!j.ok) throw new Error(j.errore || 'errore');
      if (j.data && (force || (+j.data.updatedAt || 0) > (+PD.S.updatedAt || 0))) {
        const keep = { scriptUrl: I().scriptUrl, scriptKey: I().scriptKey };
        PD.replaceState(j.data);
        Object.assign(PD.S.impostazioni, keep);
        PD.save({ silent: true });
        PD.render();
        PD.toast('Dati aggiornati dal cloud', 'info');
      }
      avv.setSync('cloud', 'Sincronizzato con Google');
      return true;
    } catch (e) {
      avv.setSync('err', 'Cloud non raggiungibile');
      if (force) PD.toast('Lettura dal cloud non riuscita: controlla URL e chiave', 'err');
      return false;
    }
  };
  avv.testEmail = async () => {
    if (!avv.cloudAttivo()) { PD.toast('Inserisci prima URL e chiave dello script', 'err'); return; }
    const j = await post({ action: 'test', email: I().emailAvvisi });
    PD.toast(j.ok ? `Email di prova inviata a ${I().emailAvvisi}` : 'Invio non riuscito: ' + (j.errore || ''), j.ok ? 'ok' : 'err');
  };
  avv.inviaOraEmail = async () => {
    if (!avv.cloudAttivo()) { PD.toast('Collega prima lo script Google (Impostazioni)', 'err'); return; }
    await avv.push(true);
    const j = await post({ action: 'riepilogo' });
    PD.toast(j.ok ? 'Riepilogo inviato via email' : 'Invio non riuscito', j.ok ? 'ok' : 'err');
  };
  const autoPush = PD.debounce(() => { if (avv.cloudAttivo() && I().autoSync) avv.push(true); }, 2500);
  PD.onSave(() => {
    if (avv.cloudAttivo() && I().autoSync) { avv.setSync('busy', 'Modifiche in attesa…'); autoPush(); }
    else avv.setSync('', 'Salvato sul dispositivo · ' + new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }));
  });
})();
