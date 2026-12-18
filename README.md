# Conti

Web app per gestire le spese personali: andamento dei costi, categorie, budget, percentuale messa da parte e import dei PDF (estratti conto, bollette, Telepass, abbonamenti).

- Nessun server: i dati restano sul dispositivo e nei file JSON che salvi tu.
- Sul computer (Chrome o Edge) puoi collegare una cartella, anche dentro Google Drive: l'app scrive lì `conti.json`, `movimenti.json`, `budget.json`, `regole.json`, `documenti.json` e i PDF in `documenti/`.
- Su iPhone: apri il sito in Safari, poi Condividi → Aggiungi alla schermata Home.
- Lettura intelligente dei PDF facoltativa con una chiave API Anthropic personale.

## Prove automatiche

Le prove girano da sole su GitHub a ogni modifica (scheda **Actions**, "Prove"). Per lanciarle sul computer servono Node.js e Playwright:

```
npm install
npx playwright install chromium
npm test                      # tutte le prove
node tests/run.js causali csv # solo alcune
```

- `causali`: 77 causali di banche diverse e la categoria attesa.
- `scenari`: giroconti tra conti propri, rimborsi, investimenti, spese fisse.
- `csv`: import di CSV in formato Fineco e N26.
- `banche`: file CSV ed Excel nei formati di Intesa Sanpaolo, UniCredit, BancoPosta, BPER, Banco BPM, ING, Hype, Fineco, Credem e carte; PDF di banche non ancora tarate (colonne Dare/Avere, importi con segno, Entrate/Uscite).
- `sicurezza`: codice nascosto nelle causali, file strani, Content-Security-Policy, nessun sito esterno.
- `sync`: sincronizzazione cifrata, PDF nell'account, chiave di recupero e password dimenticata, con un finto Supabase.
- `velocita`: un ridisegno completo con 3.000 movimenti resta sotto i 2 secondi e dà le stesse pagine del calcolo senza memoria.
- `layout`: spaziature di 16 px su iPhone e PC.

Le prove usano solo dati inventati. Per provare i propri estratti conto veri senza metterli nel repository: `CONTI_PDF_DIR=/cartella/con/i/pdf node tests/run.js pdf`.
