/**
 * =====================================================================
 *  PUBLIDREAM — Collegamento Google per il gestionale
 *  - email automatica ogni mattina con scadenze, affissioni e campagne
 *  - calendario "Publidream" su Google Calendar (notifiche sul telefono)
 *  - salvataggio dei dati su Google Drive (stessi dati su PC e cellulare)
 * =====================================================================
 *
 *  COME SI INSTALLA (una volta sola, 5 minuti):
 *  1) Vai su https://script.google.com  →  "Nuovo progetto"
 *  2) Cancella tutto e incolla questo file
 *  3) Qui sotto cambia CHIAVE (una parola segreta a tua scelta) e controlla EMAIL
 *  4) Salva (icona dischetto). In alto scegli la funzione "installa" e premi ▶ Esegui.
 *     Google chiede i permessi: "Consenti" (Gmail, Drive, Calendar sono i tuoi).
 *  5) "Distribuisci" → "Nuova distribuzione" → ingranaggio → "App web"
 *       Esegui come: Me      Chi ha accesso: Chiunque      → Distribuisci
 *  6) Copia l'URL che finisce con /exec e incollalo nel gestionale:
 *       Impostazioni → Email automatiche e dati sul cloud (insieme alla stessa CHIAVE)
 *
 *  Se in futuro modifichi questo codice: Distribuisci → Gestisci distribuzioni →
 *  matita → Versione: "Nuova versione" → Distribuisci (l'URL resta lo stesso).
 * =====================================================================
 */

const CONFIG = {
  CHIAVE: 'cambia-questa-chiave',      // ⚠️ cambiala: la stessa va inserita nel gestionale
  EMAIL: 'cesare2409@gmail.com',       // dove ricevere gli avvisi (più indirizzi separati da virgola)
  ORA_INVIO: 7,                        // ora dell'email giornaliera (0-23)
  GIORNI_PREAVVISO: [30, 7, 1],        // avvisi per assicurazioni, revisioni, bolli
  SOLO_SE_CI_SONO_AVVISI: true,        // true = niente email nei giorni senza novità

  GOOGLE_CALENDAR: true,               // crea/aggiorna il calendario "Publidream"
  NOME_CALENDARIO: 'Publidream',       // calendario dedicato: non aggiungerci eventi a mano
  GIORNI_CALENDARIO: 120,              // quanti giorni in avanti sincronizzare

  // FACOLTATIVO — messaggio WhatsApp automatico sul TUO numero con CallMeBot (servizio gratuito esterno).
  // Segui le istruzioni su https://www.callmebot.com/blog/free-api-whatsapp-messages/
  // per ottenere la tua apikey, poi compila qui (numero con prefisso, es. 393332066383).
  // Nota: WhatsApp non consente l'invio automatico nei GRUPPI; per il gruppo usa il pulsante del gestionale.
  CALLMEBOT_TELEFONO: '',
  CALLMEBOT_APIKEY: ''
};

const NOME_FILE = 'publidream-dati.json';
const COLORI = { campagne: '#0891b2', lavori: '#7c3aed', assicurazioni: '#e11d48', mezzi: '#d97706', promemoria: '#2563eb', obiettivi: '#16a34a', preventivi: '#db2777' };

/* ------------------------------------------------------------------ */
/*  API usata dal gestionale                                           */
/* ------------------------------------------------------------------ */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.key !== CONFIG.CHIAVE) return json_({ ok: false, errore: 'Chiave non valida' });
  const pk = leggi_();
  return json_({ ok: true, data: pk ? pk.data : null, salvatoIl: pk ? pk.salvatoIl : null });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, errore: 'Richiesta non valida' }); }
  if (body.key !== CONFIG.CHIAVE) return json_({ ok: false, errore: 'Chiave non valida' });
  try {
    if (body.action === 'save') {
      const pk = { salvatoIl: new Date().toISOString(), data: body.data, eventi: body.eventi || [] };
      scrivi_(JSON.stringify(pk));
      return json_({ ok: true, salvatoIl: pk.salvatoIl });
    }
    if (body.action === 'test') {
      inviaEmail_('Publidream · Email di prova ✅', corpo_('Collegamento riuscito', '<p style="margin:0">Il gestionale Publidream è collegato correttamente a Google. Da domani riceverai qui il riepilogo delle scadenze alle ore ' + CONFIG.ORA_INVIO + ':00.</p>'));
      return json_({ ok: true });
    }
    if (body.action === 'riepilogo') {
      const inviata = inviaPromemoria(true);
      return json_({ ok: true, inviata: inviata });
    }
    return json_({ ok: false, errore: 'Azione sconosciuta' });
  } catch (err) {
    return json_({ ok: false, errore: String(err && err.message || err) });
  }
}

/* ------------------------------------------------------------------ */
/*  Installazione: attiva gli invii automatici                         */
/* ------------------------------------------------------------------ */
function installa() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('inviaPromemoria').timeBased().everyDays(1).atHour(CONFIG.ORA_INVIO).create();
  if (CONFIG.GOOGLE_CALENDAR) ScriptApp.newTrigger('sincronizzaCalendario').timeBased().everyDays(1).atHour((CONFIG.ORA_INVIO + 23) % 24).create();
  if (!file_()) scrivi_(JSON.stringify({ salvatoIl: new Date().toISOString(), data: null, eventi: [] }));
  if (CONFIG.GOOGLE_CALENDAR) calendario_();
  inviaEmail_('Publidream · Avvisi automatici attivati', corpo_('Tutto pronto', '<p style="margin:0">Riceverai ogni giorno alle ' + CONFIG.ORA_INVIO + ':00 il riepilogo di scadenze, affissioni e campagne.<br>Ultimo passo: <b>Distribuisci → Nuova distribuzione → App web</b> e incolla l\'URL nel gestionale.</p>'));
  Logger.log('Installazione completata. Ora distribuisci come App web.');
}

/* ------------------------------------------------------------------ */
/*  Email giornaliera                                                  */
/* ------------------------------------------------------------------ */
function inviaPromemoria(forza) {
  const pk = leggi_();
  if (!pk || !pk.eventi) return false;
  const oggi = oggi_();
  const c = categorizza_(pk.eventi, oggi);
  const tot = c.scaduti.length + c.oggi.length + c.settimana.length + c.preavviso.length;
  if (!tot && CONFIG.SOLO_SE_CI_SONO_AVVISI && forza !== true) return false;

  let html = '';
  html += sezione_('🔴 Scaduti / in ritardo', c.scaduti, '#e11d48', true);
  html += sezione_('📌 Oggi', c.oggi, '#0891b2', false);
  html += sezione_('🗓️ Prossimi 7 giorni', c.settimana, '#d97706', true);
  html += sezione_('⏳ Scadenze in arrivo', c.preavviso, '#64748b', true);
  if (!tot) html = '<p style="margin:0">✅ Nessuna scadenza o attività nei prossimi giorni.</p>';
  const titolo = tot ? (tot + (tot === 1 ? ' cosa da ricordare' : ' cose da ricordare')) : 'Tutto in ordine';
  inviaEmail_('Publidream · ' + titolo + ' · ' + formatta_(oggi), corpo_(titolo, html));

  if (CONFIG.CALLMEBOT_TELEFONO && CONFIG.CALLMEBOT_APIKEY && tot) {
    const righe = [].concat(c.scaduti, c.oggi, c.settimana, c.preavviso).slice(0, 15).map(function (e) { return '• ' + formatta_(e.date).slice(0, 5) + ' ' + e.title; });
    const testo = '*PUBLIDREAM* · ' + formatta_(oggi) + '\n' + righe.join('\n');
    try {
      UrlFetchApp.fetch('https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(CONFIG.CALLMEBOT_TELEFONO) + '&text=' + encodeURIComponent(testo) + '&apikey=' + encodeURIComponent(CONFIG.CALLMEBOT_APIKEY), { muteHttpExceptions: true });
    } catch (err) { Logger.log('CallMeBot: ' + err); }
  }
  return true;
}

function categorizza_(eventi, oggi) {
  const r = { scaduti: [], oggi: [], settimana: [], preavviso: [] };
  eventi.forEach(function (e) {
    if (e.fatto) return;
    const n = giorni_(oggi, e.date);
    if (n < 0) {
      if ((e.scadenza && n >= -90) || ((e.cat === 'lavori' || e.cat === 'promemoria') && n >= -14)) r.scaduti.push(e);
      return;
    }
    if (n === 0) { if (e.cat !== 'obiettivi') r.oggi.push(e); return; }
    if (n <= 7 && (e.alert || e.cat === 'campagne')) { r.settimana.push(e); return; }
    if (e.scadenza && CONFIG.GIORNI_PREAVVISO.indexOf(n) >= 0) r.preavviso.push(e);
  });
  return r;
}

/* ------------------------------------------------------------------ */
/*  Google Calendar                                                    */
/* ------------------------------------------------------------------ */
function sincronizzaCalendario() {
  if (!CONFIG.GOOGLE_CALENDAR) return;
  const pk = leggi_();
  if (!pk || !pk.eventi) return;
  const cal = calendario_();
  const oggi = oggi_();
  const da = aggiungi_(oggi, -7), a = aggiungi_(oggi, CONFIG.GIORNI_CALENDARIO);
  const voluti = {};
  pk.eventi.forEach(function (e) { if (!e.fatto && e.date >= da && e.date <= a) voluti[e.date + '|' + e.title] = e; });
  const esistenti = {};
  cal.getEvents(data_(da), data_(aggiungi_(a, 1))).forEach(function (ev) {
    const d = ev.isAllDayEvent() ? ev.getAllDayStartDate() : ev.getStartTime();
    const k = Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd') + '|' + ev.getTitle();
    if (esistenti[k] || !voluti[k]) { ev.deleteEvent(); Utilities.sleep(120); } else esistenti[k] = ev;
  });
  Object.keys(voluti).forEach(function (k) {
    if (esistenti[k]) return;
    const e = voluti[k];
    const ev = cal.createAllDayEvent(e.title, data_(e.date), { description: (e.sub || '') + '\n\n' + (e.catLabel || '') + ' · Gestionale Publidream' });
    ev.removeAllReminders();
    if (e.alert) { ev.addPopupReminder(15 * 60); if (e.scadenza) ev.addEmailReminder(15 * 60); }
    Utilities.sleep(150);
  });
}

function calendario_() {
  const c = CalendarApp.getCalendarsByName(CONFIG.NOME_CALENDARIO);
  return c.length ? c[0] : CalendarApp.createCalendar(CONFIG.NOME_CALENDARIO, { color: CalendarApp.Color.CYAN, timeZone: Session.getScriptTimeZone() });
}

/* ------------------------------------------------------------------ */
/*  Utilità                                                            */
/* ------------------------------------------------------------------ */
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function file_() { const it = DriveApp.getFilesByName(NOME_FILE); return it.hasNext() ? it.next() : null; }
function leggi_() { const f = file_(); if (!f) return null; const t = f.getBlob().getDataAsString('UTF-8'); return t ? JSON.parse(t) : null; }
function scrivi_(txt) { const f = file_(); if (f) f.setContent(txt); else DriveApp.createFile(NOME_FILE, txt, MimeType.PLAIN_TEXT); }
function oggi_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function data_(iso) { const p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function aggiungi_(iso, n) { const d = data_(iso); d.setDate(d.getDate() + n); return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function giorni_(a, b) { return Math.round((data_(b) - data_(a)) / 864e5); }
function formatta_(iso) { const p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
function esc_(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function inviaEmail_(oggetto, html) {
  const testo = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  MailApp.sendEmail({ to: CONFIG.EMAIL, subject: oggetto, htmlBody: html, body: testo, name: 'Publidream Gestionale' });
}

function sezione_(titolo, lista, colore, conData) {
  if (!lista.length) return '';
  const oggi = oggi_();
  let h = '<h3 style="margin:22px 0 10px;font:600 15px Arial,sans-serif;color:' + colore + '">' + titolo + ' (' + lista.length + ')</h3>';
  h += '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse">';
  lista.forEach(function (e) {
    const n = giorni_(oggi, e.date);
    const quando = n === 0 ? 'oggi' : n === 1 ? 'domani' : n > 0 ? 'tra ' + n + ' gg' : (-n) + ' gg fa';
    h += '<tr><td style="padding:9px 10px;border-left:4px solid ' + (COLORI[e.cat] || '#64748b') + ';background:#f8fafc;border-bottom:6px solid #fff">' +
      '<div style="font:600 14px Arial,sans-serif;color:#0f172a">' + esc_(e.title) + '</div>' +
      '<div style="font:12px Arial,sans-serif;color:#64748b;margin-top:2px">' + (conData ? formatta_(e.date) + ' · ' + quando + ' · ' : (e.time ? 'ore ' + e.time + ' · ' : '')) + esc_(e.sub || e.catLabel || '') + '</div></td></tr>';
  });
  return h + '</table>';
}

function corpo_(titolo, contenuto) {
  return '<div style="background:#eef2f9;padding:24px 12px"><div style="max-width:620px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 6px 24px rgba(15,23,42,.08)">' +
    '<div style="background:linear-gradient(135deg,#1e1b4b,#1d4ed8 55%,#0891b2);padding:22px 24px;color:#fff">' +
    '<div style="font:700 20px Arial,sans-serif;letter-spacing:4px">PUBLIDREAM</div>' +
    '<div style="font:13px Arial,sans-serif;opacity:.85;margin-top:4px">' + formatta_(oggi_()) + ' · ' + esc_(titolo) + '</div></div>' +
    '<div style="padding:8px 24px 24px;font:14px Arial,sans-serif;color:#0f172a">' + contenuto + '</div>' +
    '<div style="padding:14px 24px;background:#f8fafc;font:11px Arial,sans-serif;color:#94a3b8">Email automatica del gestionale Publidream · per modificare gli avvisi apri il gestionale → Impostazioni</div>' +
    '</div></div>';
}
