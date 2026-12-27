# Conti

Web app per gestire le spese personali: andamento dei costi, categorie, budget, percentuale messa da parte e import dei PDF (estratti conto, bollette, Telepass, abbonamenti).

- I dati restano sul dispositivo. Con l'account facoltativo si sincronizzano tra i dispositivi, cifrati prima di partire.
- Su iPhone: apri il sito in Safari, poi Condividi → Aggiungi alla schermata Home.

## Dove sta il codice

Il codice dell'app sta in `src/`, diviso per argomento. Il file `app.js` che il sito carica è solo l'unione dei file di `src/`, in ordine di numero:

| File | Cosa contiene |
| --- | --- |
| `00-base.js` | funzioni comuni: date, importi, categorie |
| `01-riconoscimento.js` | categorie, giroconti, carta di credito, doppioni, rimborsi |
| `02-stato-e-salvataggio.js` | dati in memoria, salvataggio sul dispositivo, calcoli del mese |
| `03-pagine.js` | Home: riepiloghi e grafico; categorie e budget |
| `04-ricorrenze.js` | spese fisse, scadenze, previsione del mese |
| `05-gesti-e-risparmio.js` | scorri per togliere, «Dove puoi risparmiare», Spese fisse, pagina Conti, Movimenti, documenti, ridisegno di tutte le pagine (renderAll) |
| `06-schermate-e-moduli.js` | cambio pagina, avvisi, moduli per scrivere movimenti e conti |
| `07-import-pdf.js` | lettura dei PDF e import |
| `08-import-csv-excel.js` | CSV, Excel .xlsx e .xls |
| `09-analisi-ed-export.js` | pagina Spese, esporta in Excel, statistiche |
| `10-tema-e-avvio.js` | tema, avvio dell'app, versione |
| `11-cartella-automatica.js` | import automatico da una cartella del PC (Google Drive spento per ora: `GDRIVE=false`) |
| `12-account.js` | account, cifratura, sincronizzazione, chiave di recupero |
| `12-widget.js` | widget per iPhone: riepilogo cifrato, spese al volo e loro unione con l'estratto |
| `13-animazioni.js` | animazioni |

Il widget è `conti-widget.js`, uno script per l'app Scriptable: Impostazioni → Widget per iPhone lo consegna già compilato con la chiave di chi lo usa. Sul server servono le tabelle di `supabase/widget.sql`.

Dopo una modifica in `src/`:

```
node tools/build.js        # ricompone app.js
node tools/rilascio.js     # nuova versione: data, cache e app.js in un colpo solo
```

La prova `sorgenti` controlla che `app.js` sia identico a `src/` e che versione e cache combacino ovunque.

## Prove automatiche

Le prove girano da sole su GitHub a ogni modifica (scheda **Actions**, "Prove"). Per lanciarle sul computer servono Node.js e Playwright:

```
npm install
npx playwright install chromium
npm test                      # tutte le prove
node tests/run.js causali csv # solo alcune
```

- `sorgenti`: `app.js` ricomposto da `src/`, versione e cache uguali in tutti i file.
- `causali`: 77 causali di banche diverse e la categoria attesa.
- `scenari`: giroconti tra conti propri, rimborsi, investimenti, spese fisse.
- `csv`: import di CSV in formato Fineco e N26.
- `banche`: file CSV ed Excel nei formati di Intesa Sanpaolo, UniCredit, BancoPosta, BPER, Banco BPM, ING, Hype, Fineco, Credem e carte; PDF di banche non ancora tarate (colonne Dare/Avere, importi con segno, Entrate/Uscite).
- `sicurezza`: codice nascosto nelle causali, file strani, Content-Security-Policy, nessun sito esterno.
- `sync`: sincronizzazione cifrata, PDF nell'account, chiave di recupero e password dimenticata, con un finto Supabase.
- `widget`: lo script vero in un finto Scriptable, spese dal widget, unione con l'estratto senza doppi conteggi.
- `velocita`: un ridisegno completo con 3.000 movimenti resta sotto i 2 secondi e dà le stesse pagine del calcolo senza memoria.
- `layout`: spaziature di 16 px su iPhone e PC.

Le prove usano solo dati inventati. Per provare i propri estratti conto veri senza metterli nel repository: `CONTI_PDF_DIR=/cartella/con/i/pdf node tests/run.js pdf`.
