// Widget di Conti per Scriptable (iPhone).
// Contiene la chiave del tuo widget: non mandare questo script a nessuno.
// Come widget mostra il riepilogo; toccandolo si aggiunge una spesa.
const URL_ = '__URL__', APIKEY = '__APIKEY__', TOK = '__TOK__', KEY = '__KEY__';

/* ---------- testo, base64, cifratura AES-256-GCM (Scriptable non ha crypto.subtle) ---------- */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function b64e(u) {
  let s = '';
  for (let i = 0; i < u.length; i += 3) {
    const n = (u[i] << 16) | ((u[i + 1] || 0) << 8) | (u[i + 2] || 0);
    s += B64[n >> 18] + B64[(n >> 12) & 63] + (i + 1 < u.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < u.length ? B64[n & 63] : '=');
  }
  return s;
}
function b64d(s) {
  const o = []; let b = 0, n = 0;
  for (const c of s) { const v = B64.indexOf(c); if (v < 0) continue; b = ((b << 6) | v) & 0xffffff; n += 6; if (n >= 8) { n -= 8; o.push((b >> n) & 255); } }
  return Uint8Array.from(o);
}
const utf8e = s => Uint8Array.from(unescape(encodeURIComponent(s)), c => c.charCodeAt(0));
const utf8d = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return decodeURIComponent(escape(s)); };

const SBOX = (() => {
  const s = new Uint8Array(256); let p = 1, q = 1;
  do {
    p = (p ^ (p << 1) ^ (p & 128 ? 0x11b : 0)) & 255;
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9;
    const r = n => ((q << n) | (q >> (8 - n))) & 255;
    s[p] = q ^ r(1) ^ r(2) ^ r(3) ^ r(4) ^ 0x63;
  } while (p !== 1);
  s[0] = 0x63; return s;
})();
const x2 = a => ((a << 1) ^ (a & 128 ? 0x1b : 0)) & 255;
function expand(key) {
  const w = []; for (let i = 0; i < 8; i++) w.push([...key.slice(i * 4, i * 4 + 4)]);
  let rc = 1;
  for (let i = 8; i < 60; i++) {
    let t = [...w[i - 1]];
    if (i % 8 === 0) { t = [t[1], t[2], t[3], t[0]].map(b => SBOX[b]); t[0] ^= rc; rc = x2(rc); }
    else if (i % 8 === 4) t = t.map(b => SBOX[b]);
    w.push(t.map((b, j) => b ^ w[i - 8][j]));
  }
  return w;
}
function block(w, inp) {
  let s = Uint8Array.from(inp);
  const add = r => { for (let i = 0; i < 16; i++) s[i] ^= w[r * 4 + (i >> 2)][i & 3]; };
  add(0);
  for (let r = 1; r <= 14; r++) {
    const t = new Uint8Array(16);
    for (let i = 0; i < 16; i++) t[i] = SBOX[s[(i + 4 * (i & 3)) & 15]];
    if (r < 14) for (let c = 0; c < 16; c += 4) {
      const [a, b, d, e] = t.slice(c, c + 4), x = a ^ b ^ d ^ e;
      t[c] = a ^ x ^ x2(a ^ b); t[c + 1] = b ^ x ^ x2(b ^ d); t[c + 2] = d ^ x ^ x2(d ^ e); t[c + 3] = e ^ x ^ x2(e ^ a);
    }
    s = t; add(r);
  }
  return s;
}
const big = u => { let h = '0x0'; for (const b of u) h += (b < 16 ? '0' : '') + b.toString(16); return BigInt(h); };
function mul(x, h) {
  const R = BigInt('0xe1') << BigInt(120), I = BigInt(1), O = BigInt(0); let z = O;
  for (let i = 127; i >= 0; i--) { if ((x >> BigInt(i)) & I) z ^= h; h = h & I ? (h >> I) ^ R : h >> I; }
  return z;
}
// iv di 12 byte: restituisce il testo trasformato e l'etichetta calcolata sul testo cifrato
function gcm(key, iv, data, enc) {
  const w = expand(key), H = big(block(w, new Uint8Array(16))), ctr = new Uint8Array(16); ctr.set(iv);
  const at = n => { ctr[12] = n >>> 24; ctr[13] = n >>> 16; ctr[14] = n >>> 8; ctr[15] = n; return block(w, ctr); };
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i += 16) { const k = at(2 + i / 16); for (let j = i; j < Math.min(i + 16, data.length); j++) out[j] = data[j] ^ k[j - i]; }
  const c = enc ? out : data; let g = BigInt(0);
  for (let i = 0; i < c.length; i += 16) { const b = new Uint8Array(16); b.set(c.slice(i, i + 16)); g = mul(g ^ big(b), H); }
  g = mul(g ^ BigInt(c.length * 8), H) ^ big(at(1));
  const h = g.toString(16).padStart(32, '0'), tag = new Uint8Array(16); for (let i = 0; i < 16; i++) tag[i] = parseInt(h.substr(i * 2, 2), 16);
  return { out, tag };
}
// 12 byte casuali dalle parti interamente casuali di due UUID
const rnd12 = () => Uint8Array.from((UUID.string().slice(-12) + UUID.string().slice(-12)).match(/../g), h => parseInt(h, 16));
function seal(obj) {
  const iv = rnd12(), { out, tag } = gcm(b64d(KEY), iv, utf8e(JSON.stringify(obj)), true), ct = new Uint8Array(out.length + 16);
  ct.set(out); ct.set(tag, out.length); return JSON.stringify({ iv: b64e(iv), ct: b64e(ct) });
}
function open_(txt) {
  const o = JSON.parse(txt), ct = b64d(o.ct), n = ct.length - 16, { out, tag } = gcm(b64d(KEY), b64d(o.iv), ct.slice(0, n), false);
  let d = 0; for (let i = 0; i < 16; i++) d |= tag[i] ^ ct[n + i];
  if (d) throw new Error('dati non leggibili: copia di nuovo lo script da Conti');
  return JSON.parse(utf8d(out));
}

/* ---------- memoria sul telefono e server ---------- */
const FM = FileManager.local(), FILE = FM.joinPath(FM.documentsDirectory(), 'conti-widget.json');
function load() { try { const o = JSON.parse(FM.readString(FILE)); if (o.tok === TOK.slice(0, 8)) return o; } catch (e) {} return { tok: TOK.slice(0, 8), sum: null, wait: [], queue: [] }; }
const store = o => FM.writeString(FILE, JSON.stringify(o));
async function rpc(name, body) {
  const r = new Request(URL_ + '/rest/v1/rpc/' + name);
  r.method = 'POST'; r.timeoutInterval = 12; r.headers = { apikey: APIKEY, 'Content-Type': 'application/json' }; r.body = JSON.stringify(body);
  const txt = await r.loadString(), st = r.response && r.response.statusCode;
  if (st < 200 || st > 299) throw new Error('il server ha risposto ' + st);
  return JSON.parse(txt);
}
const OFF = 'Il widget è stato disattivato: in Conti riattivalo e copia di nuovo lo script.';
async function flush() { // spedisce le spese rimaste in coda senza connessione
  for (const q of load().queue) {
    if (!(await rpc('widget_scrivi', { t: TOK, i: q.id, d: seal(q.o) }))) throw new Error(OFF);
    const m = load(); m.queue = m.queue.filter(x => x.id !== q.id); m.wait.push(q); store(m);
  }
}
async function refresh() {
  await flush();
  const j = await rpc('widget_leggi', { t: TOK }); if (!j) throw new Error(OFF);
  const m = load(); m.sum = j.data ? open_(j.data) : null;
  m.wait = (j.in || []).map(x => { try { return { id: x.id, o: open_(x.data) }; } catch (e) { return null; } }).filter(Boolean);
  store(m); return m;
}

/* ---------- numeri ---------- */
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const MN = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const MNL = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const day = d => +d.slice(8, 10) + ' ' + MN[+d.slice(5, 7) - 1];
const group = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const eur = (c, dec) => { const a = Math.abs(Math.round(c)); return dec ? group(Math.floor(a / 100)) + ',' + pad(a % 100) + ' €' : group(Math.round(a / 100)) + ' €'; };
function view(m) { // riepilogo dell'app meno le spese che l'app non ha ancora preso
  const s = m.sum; if (!s || s.puoi == null) return null;
  if (s.m !== today().slice(0, 7)) return { old: true };
  const known = new Set(s.ids || []), all = new Map([...m.wait, ...m.queue].map(x => [x.id, x.o]));
  let v = 0, n = 0; for (const [id, o] of all) { if (known.has(id)) continue; n++; if (!o.c && o.d.slice(0, 7) === s.m) v += o.a; }
  return { puoi: s.puoi - v, parte: s.parte - v, next: (s.next || []).find(x => x.d >= today()) || null, n, t: s.t };
}
function amount(s) {
  s = String(s || '').replace(/[€\s]/g, '');
  if (/[.,]\d{1,2}$/.test(s)) s = s.replace(/[.,](?=.*[.,])/g, '').replace(',', '.'); else s = s.replace(/[.,]/g, '');
  return /^\d+(\.\d{1,2})?$/.test(s) ? Math.round(parseFloat(s) * 100) : 0;
}

/* ---------- widget ---------- */
const dyn = (l, d) => Color.dynamic(new Color(l), new Color(d));
const C = { bg: dyn('#ffffff', '#15141d'), ink: dyn('#1b1a24', '#f4f2fb'), mute: dyn('#6d6b80', '#a5a2ba'), pos: dyn('#0f8a4b', '#3ddc84'), neg: dyn('#d12c3f', '#ff6b78'), mag: new Color('#e83ad6') };
function logo() { // la C di Conti: arco a gradiente con il punto bianco
  const S = 60, x = new DrawContext(); x.size = new Size(S, S); x.opaque = false; x.respectScreenScale = true;
  const st = [[255, 138, 31], [232, 58, 214], [123, 63, 242]], hex = n => pad2(Math.round(n).toString(16)), pad2 = h => h.length < 2 ? '0' + h : h;
  for (let i = 0; i <= 120; i++) {
    const k = i / 120, a = (-45 - 270 * k) * Math.PI / 180, j = k < .5 ? 0 : 1, f = k * 2 - j, c = st[j].map((v, q) => v + (st[j + 1][q] - v) * f);
    x.setFillColor(new Color('#' + c.map(hex).join(''))); x.fillEllipse(new Rect(S / 2 + 21 * Math.cos(a) - 7, S / 2 + 21 * Math.sin(a) - 7, 14, 14));
  }
  return x.getImage();
}
function text(p, s, font, col, lines) { const t = p.addText(s); t.font = font; t.textColor = col; t.lineLimit = lines || 1; t.minimumScaleFactor = .6; return t; }
function head(w, right) {
  const h = w.addStack(); h.centerAlignContent(); const i = h.addImage(logo()); i.imageSize = new Size(18, 18); h.addSpacer(6);
  text(h, 'Conti', Font.semiboldSystemFont(13), C.ink); h.addSpacer(); if (right) text(h, right, Font.systemFont(11), C.mute);
}
function pill(p) {
  const b = p.addStack(); b.backgroundColor = C.mag; b.cornerRadius = 13; b.setPadding(6, 12, 6, 12); b.centerAlignContent();
  text(b, '+ Aggiungi spesa', Font.semiboldSystemFont(12), Color.white());
}
function col(p, v) { p.layoutVertically(); text(p, v.puoi >= 0 ? 'Puoi ancora spendere' : 'Rischi di andare sotto di', Font.systemFont(12), C.mute); text(p, eur(v.puoi), Font.boldSystemFont(28), v.puoi >= 0 ? C.pos : C.neg); }
function build(m, fam, err) {
  const w = new ListWidget(), v = view(m); w.url = URLScheme.forRunningScript(); w.refreshAfterDate = new Date(Date.now() + 15 * 60000);
  const msg = v ? 'Mese nuovo: apri Conti per aggiornare' : err || 'Apri Conti per avere i numeri';
  if (/^accessory/.test(fam)) {
    if (!v || v.old) { w.addText(fam === 'accessoryCircular' ? 'Conti' : 'Apri Conti'); return w; }
    const a = (v.puoi < 0 ? '−' : '') + eur(v.puoi);
    const t = w.addText(fam === 'accessoryCircular' ? a : fam === 'accessoryInline' ? 'Puoi spendere ' + a : 'Puoi ancora spendere\n' + a + (v.next ? '\n' + day(v.next.d) + ' · ' + v.next.n : '')); t.minimumScaleFactor = .5;
    if (fam !== 'accessoryInline') t.font = Font.semiboldSystemFont(14); return w;
  }
  w.backgroundColor = C.bg; w.setPadding(14, 14, 14, 14);
  const small = fam === 'small';
  head(w, small || !v || v.old ? '' : 'al ' + new Date(v.t).getDate() + ' ' + MN[new Date(v.t).getMonth()] + ', ' + pad(new Date(v.t).getHours()) + ':' + pad(new Date(v.t).getMinutes())); w.addSpacer(small ? 8 : 10);
  if (!v || v.old) { text(w, msg, Font.systemFont(13), C.mute, 4); w.addSpacer(); pill(w); return w; }
  const part = (v.parte >= 0 ? '+' : '−') + eur(v.parte);
  if (small) { col(w.addStack(), v); text(w, 'Da parte ' + part, Font.mediumSystemFont(12), C.ink); w.addSpacer(); pill(w); return w; }
  const r = w.addStack(); r.topAlignContent(); col(r.addStack(), v); r.addSpacer();
  const b = r.addStack(); b.layoutVertically(); text(b, 'Da parte a ' + MNL[+today().slice(5, 7) - 1], Font.systemFont(12), C.mute); text(b, part, Font.semiboldSystemFont(18), v.parte >= 0 ? C.pos : C.neg);
  w.addSpacer();
  const f = w.addStack(); f.centerAlignContent(); const d = f.addStack(); d.layoutVertically();
  text(d, 'Prossima scadenza', Font.systemFont(11), C.mute); text(d, v.next ? day(v.next.d) + ' · ' + v.next.n + ' · ' + eur(v.next.c) : 'Nessuna in vista', Font.mediumSystemFont(12), C.ink);
  f.addSpacer(8); pill(f); return w;
}

/* ---------- aggiungi spesa ---------- */
async function say(title, message) { const a = new Alert(); a.title = title; a.message = message; a.addAction('OK'); await a.presentAlert(); }
async function addExpense() {
  let val = ['', '', ''], note = '';
  for (;;) {
    const a = new Alert(); a.title = 'Nuova spesa'; a.message = note;
    const f = a.addTextField('Importo in €', val[0]); if (f && f.setDecimalPadKeyboard) f.setDecimalPadKeyboard();
    a.addTextField('Dove o cosa', val[1]); a.addTextField('Nota (facoltativa)', val[2]);
    a.addAction('Aggiungi, con carta o conto'); a.addAction('Aggiungi, in contanti'); a.addCancelAction('Annulla');
    const k = await a.presentAlert(); if (k < 0) return;
    val = [0, 1, 2].map(i => a.textFieldValue(i).trim()); const c = amount(val[0]);
    if (!c) { note = 'Scrivi un importo, per esempio 12,50.'; continue; }
    const m = load(); m.queue.push({ id: UUID.string().toLowerCase(), o: { a: c, d: today(), w: val[1].slice(0, 120), n: val[2].slice(0, 300), c: k === 1 ? 1 : 0 } }); store(m);
    let msg = k === 1 ? 'Resta annotata, ma non si conta: i contanti contano quando li prelevi.' : 'La trovi in Conti alla prossima apertura.';
    try { const v = view(await refresh()); if (v && !v.old && k === 0) msg = (v.puoi >= 0 ? 'Puoi ancora spendere ' : 'Rischi di andare sotto di ') + eur(v.puoi) + '. ' + msg; }
    catch (e) { msg = 'È salvata sul telefono e la spedisco appena possibile (' + (e.message || e) + ').'; }
    await say('Aggiunta: ' + eur(c, true), msg); return;
  }
}

/* ---------- avvio ---------- */
async function main() {
  if (config.runsInWidget) { let m, err = ''; try { m = await refresh(); } catch (e) { m = load(); err = String(e.message || e); } Script.setWidget(build(m, config.widgetFamily || 'small', err)); }
  else if (!load().sum) { // primo avvio, da Scriptable
    let m; try { m = await refresh(); } catch (e) { await say('Non riesco a collegarmi', String(e.message || e)); return; }
    await say('Tutto pronto', 'Ora aggiungi il widget di Scriptable alla schermata Home e in Script scegli «' + Script.name() + '». Toccandolo aggiungi una spesa.');
    if (!m.sum) m.sum = {}; store(m); await build(m, 'medium').presentMedium();
  } else await addExpense();
}
await main();
Script.complete();
