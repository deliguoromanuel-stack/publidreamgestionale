# PUBLIDREAM · Gestionale

Gestionale web di **Publidream** (titolare Cesare Deliguoro Agusto): un unico sito, veloce, che funziona su PC e cellulare.

| Sezione | Cosa fa |
|---|---|
| **Calendario** (home) | Tutti i promemoria in un colpo d'occhio: inizio e fine campagne, affissioni, scadenze di assicurazioni, revisioni e bolli, promemoria, obiettivi. Avvisi e riepilogo da inviare su WhatsApp o Gmail con un clic. |
| **Impianti** | 94 impianti con foto, divisi per comune. Filtri per formato e stato, e **verifica della disponibilità da una data a un'altra**. |
| **Preventivo** | Scegli gli impianti uno a uno, imposta data di partenza e durata (2, 4, 6 settimane… o giorni a scelta). Il prezzo parte dal listino a 2 settimane ma puoi cambiarlo riga per riga (prezzo per 2 settimane o totale) o applicare un prezzo a tutti. Sconto, IVA → **PDF pronto** da inviare (anche su WhatsApp o Gmail). Quando il cliente accetta, un clic crea le occupazioni e l'affissione. |
| **Occupazioni** | Cambia l'occupazione degli impianti **per un tot di giorni e a chi**. Planning visivo (trascina su una riga per occupare), proroghe rapide, gestione delle sovrapposizioni. |
| **Affissioni & lavori** | Bacheca Da fare / In corso / Fatto per affissioni, defissioni e lavori esterni (trascina le schede). |
| **Mezzi & targhe** | Gli 8 mezzi letti dalla cartella *targhe* con scadenze di revisione, bollo e altre. |
| **Assicurazioni** | Polizze con compagnia, numero, premio e scadenza; pulsante «Rinnovata». |
| **Obiettivi** | Obiettivi annui (fatturato, occupazione media, clienti calcolati in automatico) e obiettivi generali con traguardi. |
| **Clienti** | Anagrafica creata in automatico da preventivi e occupazioni, con storico. |

Scorciatoie: **Ctrl + K** (o `/`) per cercare qualsiasi cosa, **N** per creare, **Esc** per chiudere.

---

## 1. Metterlo online con GitHub Pages (gratis)

1. Crea un account su [github.com](https://github.com) (se non ce l'hai).
2. In alto a destra **+ → New repository**. Nome, ad esempio: `publidream`. Lascia **Public** e premi **Create repository**.
3. Nella pagina del repository clicca **uploading an existing file**.
4. Estrai lo zip sul computer. GitHub accetta al massimo 100 file per volta, quindi carica in **due volte**:
   - **Prima volta:** trascina tutto **tranne la cartella `foto`** (cioè `index.html`, `manifest.webmanifest`, `README.md` e le cartelle `assets`, `img`, `apps-script`) → **Commit changes**.
   - **Seconda volta:** di nuovo **Add file → Upload files**, trascina la cartella **`foto`** → **Commit changes**.
5. Vai su **Settings → Pages**. In *Build and deployment* scegli **Deploy from a branch**, branch **main**, cartella **/ (root)** → **Save**.
6. Dopo 1–2 minuti il sito è online su: `https://TUO-NOME-UTENTE.github.io/publidream/`

**Sul telefono:** apri il link in Chrome (Android) o Safari (iPhone) → menu → **Aggiungi a schermata Home**: si apre come un'app.

> Nota: con l'account GitHub gratuito il repository è pubblico, quindi chi conosce il link può vedere le foto degli impianti e dei mezzi. **I dati che inserisci** (clienti, prezzi, occupazioni, scadenze) **non vanno su GitHub**: restano nel tuo browser o nel tuo Google Drive. In *Impostazioni* puoi attivare un **PIN** all'apertura.

---

## 2. Dove sono salvati i dati

- **Senza collegamenti:** i dati restano nel browser del dispositivo che usi. Ogni tanto premi *Impostazioni → Scarica backup*.
- **Con il collegamento Google (consigliato):** i dati vengono salvati sul tuo Google Drive e sono **gli stessi su PC e cellulare**.

## 3. Avvisi su Gmail e WhatsApp

- **WhatsApp:** il pulsante *Riepilogo WhatsApp* prepara il messaggio con scadenze e attività e ti fa scegliere **il gruppo** a cui inviarlo. WhatsApp non permette a un sito di scrivere da solo in un gruppo, quindi l'invio richiede un clic.
- **Gmail con un clic:** il pulsante *Riepilogo Gmail* apre una email già scritta.
- **Email automatica ogni mattina + Google Calendar sul telefono:** collega Google con lo script `apps-script/Codice.gs`:
  1. Apri [script.google.com](https://script.google.com) → **Nuovo progetto** → incolla il contenuto di `apps-script/Codice.gs`.
  2. Cambia `CHIAVE` (una parola segreta) e controlla `EMAIL`. Salva.
  3. Scegli la funzione `installa` → **Esegui** → accetta i permessi.
  4. **Distribuisci → Nuova distribuzione → App web** (Esegui come: *Me*, Accesso: *Chiunque*) → copia l'URL.
  5. Nel gestionale: *Impostazioni → Email automatiche e dati sul cloud* → incolla URL e chiave.

  Da quel momento ricevi ogni giorno l'email con scadute, oggi, prossimi 7 giorni e scadenze a 30/7/1 giorni, e il calendario **Publidream** compare in Google Calendar con le notifiche.
- **Senza script:** *Esporta .ics* nel calendario e importa il file in Google Calendar (Impostazioni → Importa).

## 4. Primi passi consigliati

1. *Impostazioni → Listino*: il listino è già impostato a **2 settimane** (3x2 → 80 €, 5x2 → 100 €, 6x3 → 120 €). Gli altri formati (12x3, 4x3, vele…) sono vuoti: aggiungi il prezzo oppure inseriscilo a mano nel preventivo.
2. *Assicurazioni*: inserisci compagnia e scadenza delle 8 polizze già create per le targhe.
3. *Mezzi & targhe*: inserisci revisione e bollo.
4. *Occupazioni*: carica le campagne in corso.
5. *Obiettivi*: aggiungi i tuoi obiettivi annui e generali.

## 5. Aggiungere impianti

Dal gestionale: *Impianti → Nuovo impianto* (puoi caricare la foto dal telefono).
In alternativa, per averli nel sito per tutti i dispositivi: aggiungi la foto in `foto/` (es. `96.jpg`) e una voce in `assets/js/dati-iniziali.js`.

## Struttura

```
index.html               pagina unica dell'app
assets/css/style.css     grafica
assets/js/               logica (calendario, impianti, preventivi, occupazioni, gestione, avvisi)
assets/js/dati-iniziali.js  94 impianti e 8 mezzi letti dalle cartelle originali
foto/                    foto degli impianti (numero.jpg)
img/                     logo, icone, foto dei mezzi
apps-script/Codice.gs    script Google per email automatiche, Calendar e cloud
```
