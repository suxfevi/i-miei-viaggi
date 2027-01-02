const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const I = { edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', tel: '<path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', ok: '<path d="m5 12 5 5 9-10"/>', map: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>' };
I.bin = '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>';
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const okD = s => /^\d{4}-\d\d-\d\d$/.test(s || ''), D = s => new Date(s + 'T12:00:00');
const fd = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => okD(s) ? D(s).toLocaleDateString('it-IT', o) : esc(s), gap = s => Math.round((D(s) - D(today())) / 864e5);
const nz = s => String(s || '').trim(), num = s => { const n = parseFloat(String(s).replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const STATI = ['Da prenotare', 'In attesa', 'Prenotata', 'Annullata'], cls = s => ({ 'Da prenotare': 'red', 'In attesa': 'amb', Prenotata: 'grn' })[s] || '';
const COL = ['#F3866B', '#EE7FB4', '#3FC7BA', '#74B1FB', '#E8C757', '#A9D36A', '#B79CF2', '#C29674', '#F59A3C', '#7FE3F0', '#6FBF73', '#D77BE8'], COLN = ['Corallo', 'Rosa', 'Turchese', 'Azzurro', 'Giallo', 'Verde', 'Viola', 'Sabbia', 'Arancione', 'Ghiaccio', 'Bosco', 'Orchidea'];
const SPESA = ['', 'Inclusa (WeRoad)', 'Cassa comune', 'A carico dei pax', 'Mia', 'Gratis'];
const FORM = {
  viaggi: { t: 'Viaggio', f: [['nome', 'Nome'], [['inizio', 'Inizio', 'date'], ['fine', 'Fine', 'date']], ['colore', 'Colore', 'color']] },
  giorni: { t: 'Giorno', f: [['titolo', 'Titolo'], ['data', 'Data', 'date']] },
  attivita: { t: 'Attività' }, alternativa: { t: 'Alternativa' },
  prenotazioni: { t: 'Prenotazione', f: [['titolo', 'Cosa'], [['stato', 'Stato', STATI], ['persone', 'Per quante persone', 'number']], [['entro', 'Da fare entro', 'date'], ['cancella', 'Disdetta gratis fino al', 'date']], [['importo', 'Importo'], ['valuta', 'Valuta'], ['pagato', 'Pagata', ['No', 'Acconto', 'Sì']]], [['spesa', 'Chi paga', SPESA], ['carta', 'Carta usata']], ['riferimento', 'Numero di prenotazione'], [['attivita', 'Attività', 'act'], ['contatto', 'Contatto', 'con']], ['link', 'Link a mail o siti (uno per riga, anche "nome | link")', 'area'], ['note', 'Note', 'area']] },
  contatti: { t: 'Contatto', f: [[['nome', 'Nome'], ['ruolo', 'Per cosa']], [['telefono', 'Telefono', 'tel'], ['email', 'Email', 'email']], ['link', 'Link', 'area'], ['note', 'Note', 'area']] },
  appunti: { t: 'Info', f: [['titolo', 'Titolo'], ['testo', 'Testo', 'area']] },
};
// Ogni tipo di attivita' mostra solo le sue voci.
const TIT = ['titolo', 'Titolo'], ORA = ['ora', 'Ora', 'time'], INFO = ['info', 'Note', 'area'], ORE = [ORA, ['fine', 'Fine (facoltativa)', 'time']], ENTRO = ['entro', 'Entro il', 'date'], PREN = [['prenota', 'Prenotazione', ['', 'Da prenotare', 'Prenotato']], ENTRO];
const TIPI = {
  Trasferimento: [[ORA, TIT], [['mezzo', 'Mezzo', ['', 'Volo', 'Treno', 'Bus', 'Traghetto', 'Auto', 'Van', 'Taxi', 'A piedi']], ['transfer', 'Durata (ore)', 'ore']], [['da', 'Da'], ['verso', 'A']], PREN, INFO],
  Alloggio: [TIT, ORE, ['luogo', 'Nome e indirizzo'], PREN, INFO],
  Ristorante: [TIT, ORE, ['luogo', 'Nome e indirizzo'], PREN, INFO],
  'Attività': [TIT, ORE, PREN, INFO],
  Promemoria: [[ORA, TIT], INFO],
  Info: [TIT, INFO],
};
// Nomi usati prima: valgono ancora per le attivita' gia' scritte.
const tipoDi = t => ({ Pasto: 'Ristorante', Esperienza: 'Attività', 'Tempo libero': 'Attività', Altro: 'Attività' })[t] || t || '';
// Voci non proposte: compaiono solo se contengono gia' qualcosa. Per rimetterne una basta aggiungerla al suo tipo.
const EXTRA = [['fuso', 'Fuso orario, se cambia (es. +1)'], ['portare', 'Cosa portare'], ['spesa', 'Chi paga', SPESA], ['link', 'Link (uno per riga, anche "nome | link")', 'area']];
// Un'icona per tipo (disegni Lucide, licenza ISC).
const TICO = { 'Trasferimento': `<path d="M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15" /> <circle cx="18" cy="19" r="3" /> <circle cx="6" cy="5" r="3" />`, 'Alloggio': `<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" /> <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" /> <path d="M12 4v6" /> <path d="M2 18h20" />`, 'Ristorante': `<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /> <path d="M7 2v20" /> <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7" />`, 'Attività': `<circle cx="12" cy="12" r="10" /> <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />`, Promemoria: `<path d="M10.268 21a2 2 0 0 0 3.464 0" /> <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />`, Info: `<circle cx="12" cy="12" r="10" /> <path d="M12 16v-4" /> <path d="M12 8h.01" />` };
const tico = x => { const t = tipoDi(x); return TICO[t] ? `<svg class="tico t${Object.keys(TICO).indexOf(t)}" viewBox="0 0 24 24" role="img" aria-label="${t}">${TICO[t]}</svg>` : ''; };
const TUTTE = [...new Map([...Object.values(TIPI).flat().flatMap(f => Array.isArray(f[0]) ? f : [f]), ...EXTRA].map(f => [f[0], f])).values()];
const campi = r => { const f = r.giorno === 'prima' ? [TIT, ENTRO, INFO] : TIPI[tipoDi(r.tipo)] || (nz(r.titolo) ? [[ORA, TIT]] : []), ha = new Set(f.flatMap(x => Array.isArray(x[0]) ? x.map(y => y[0]) : [x[0]])); // una voce gia' scritta resta visibile anche cambiando tipo
  return [['tipo', 'Che tipo di attività è?', 'tipo'], ...f.slice(0, 1), ...(r.alternativaDi && f.length ? [[['tipoAlternativa', 'Quando vale', ['Maltempo', 'A scelta']], ['quando', 'In che caso']]] : []), ...f.slice(1), ...TUTTE.filter(x => !ha.has(x[0]) && nz(r[x[0]]))]; };
// Numeri di telefono: un tocco per chiamare, uno per WhatsApp. Con prefisso (+962 ...) o cellulari italiani.
const tel = s => s.replace(/(^|[^\d+])(\+\d[\d ().-]{6,18}\d|3\d{2}[ .]?\d{3}[ .]?\d{3,4})(?!\d)/g, (_, a, n) => { const d = (n[0] === '+' ? '' : '39') + n.replace(/\D/g, ''); return `${a}<span class="tel"><a href="tel:+${d}">${n}</a><a href="https://wa.me/${d}" target="_blank" rel="noopener">WhatsApp</a></span>`; });
const DOVE = { 'Attività': 'Ritrovo', Ristorante: 'Dove', Alloggio: 'Dove' };
// Durata: "1,5 ore", "1 ora"; se c'e' gia' scritta l'unita' resta com'e'.
const ore = v => { v = nz(v); return /^\d+([.,]\d+)?$/.test(v) ? v.replace('.', ',') + (v === '1' ? ' ora' : ' ore') : v; };
const minu = s => s && s[0].toLowerCase() + s.slice(1);
const mezzo = a => nz(a.mezzo) && nz(a.titolo).toLowerCase().includes(a.mezzo.toLowerCase()) ? '' : ore(a.transfer) ? minu(a.mezzo) : a.mezzo; // se e' gia' nel titolo non si ripete
const dett = a => [[ore(a.transfer), [mezzo(a), a.da && 'da ' + a.da, a.verso && 'a ' + a.verso].filter(Boolean).join(' ')].filter(Boolean).join(', '), a.luogo && (DOVE[tipoDi(a.tipo)] || 'Dove') + ': ' + a.luogo, a.portare && 'Da portare: ' + a.portare].filter(Boolean).map(x => `<p class="kv">${conLink(x[0].toUpperCase() + x.slice(1))}</p>`).join('');
// Nel cestino compare solo cio' che e' stato eliminato da se': il resto torna insieme al viaggio, al giorno o all'attivita'.
const cestino = () => { const via = id => id && DB.get(id)?.eliminato === '1'; return [...DB.rec.values()].filter(r => r.eliminato === '1' && r.cancellato !== '-' && (r.cancellato ? r.cancellato.endsWith('|' + r.id) : true) && !via(r.viaggio) && !(r.tab === 'attivita' && via(r.giorno)) && !via(r.alternativaDi) && !via(r.prenotazione)).sort((a, b) => (b.cancellato || '').localeCompare(a.cancellato || '')); };
let fisso = false; // tipo gia' deciso dal tasto usato, non si chiede
let bozza = null; // attivita' nuova: entra nel programma solo quando ha un titolo
let nuova = null, ed = null, open = new Set(), back = null;
const route = () => { const [t = '', v = 'programma', g = ''] = location.hash.slice(1).split('--'); return { t: DB.get(t)?.tab === 'viaggi' && DB.get(t).eliminato !== '1' ? t : '', v, g }; };
const ofT = (tab, t) => DB.list(tab, r => r.viaggio === t);
const ord = (a, b) => (a.ora || '99').localeCompare(b.ora || '99') || num(a.ordine) - num(b.ordine);
const alts = id => DB.list('attivita', a => a.alternativaDi === id).sort((a, b) => num(a.ordine) - num(b.ordine));
const eff = p => { const a = p.scelta && DB.get(p.scelta); return a && a.eliminato !== '1' ? a : p; };
const safe = u => { try { const x = new URL(u); return /^(https?|mailto|tel):$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
const links = s => nz(s).split('\n').map(l => { const i = l.lastIndexOf('|'), u = safe(nz(i < 0 ? l : l.slice(i + 1))); if (!u) return ''; const m = /mail\.google/.test(u); return `<a class="lk" target="_blank" rel="noopener" href="${esc(u)}">${ico(m ? 'mail' : /maps/.test(u) ? 'map' : 'link')}${esc(i > 0 ? l.slice(0, i).trim() : m ? 'Mail' : new URL(u).hostname.replace('www.', ''))}</a>`; }).join('');
// Prenotazioni che contano adesso: quelle di un piano non attivo restano a parte.
const active = b => { const a = b.attivita && DB.get(b.attivita); if (!a || a.eliminato === '1') return true; return a.alternativaDi ? DB.get(a.alternativaDi)?.scelta === a.id : eff(a) === a || eff(a).tipoAlternativa !== 'Maltempo'; };
const due = s => { const g = gap(s); return g < 0 ? `scaduta da ${-g} g` : g === 0 ? 'oggi' : g === 1 ? 'domani' : g < 15 ? `tra ${g} giorni` : fd(s, { day: 'numeric', month: 'short' }); };
const bpill = b => `<button class="tag ${cls(b.stato)}" data-a="see" data-id="${b.id}">${esc(b.stato || 'Da prenotare')}: ${esc(b.titolo)}${okD(b.entro) && b.stato !== 'Prenotata' ? ', entro ' + due(b.entro) : ''}</button>`;
const info = (id, s) => nz(s) ? `<p class="info">${conLink(s)}</p>` : '';
const editB = (id, l) => `<button class="ico" data-a="edit" data-id="${id}" aria-label="Modifica ${esc(l)}">${ico('edit')}</button>`;
const add = (l, tab, x = {}) => `<button class="btn small" data-a="add" data-tab="${tab}" data-x="${esc(JSON.stringify(x))}">+ ${l}</button>`;

function stateLine() {
  if (CONFIG.DEMO) return 'Anteprima';
  if (DB.fail) return 'Attenzione: questo browser non salva i dati';
  if (!Sync.on) return navigator.onLine ? 'Salvato su questo dispositivo' : 'Senza rete, salvato qui';
  const n = DB.dirty(), q = DB.meta.ultima ? 'aggiornato ' + new Date(DB.meta.ultima).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'mai sincronizzato';
  return Sync.busy ? 'Sincronizzo…' : Sync.error ? esc(Sync.error) + ', ' + q : (navigator.onLine ? '' : 'Senza rete, ') + q + (n ? `, ${n} da inviare` : '');
}
// Differenze che vale la pena chiedere: niente cose nel cestino, campi interni o valori gia' uguali.
const conf = () => (DB.meta.conflitti || []).map((x, i) => ({ ...x, i })).filter(x => { const o = DB.get(x.id), t = o && (o.tab === 'viaggi' ? o : DB.get(o.viaggio)); return o && t && o.eliminato !== '1' && t.eliminato !== '1' && !['ordine', 'eliminato', 'cancellato', 'viaggio', 'giorno', 'alternativaDi'].includes(x.campo) && nz(o[x.campo]) !== nz(x.altro); });
const voce = (tab, k) => ((tab === 'attivita' ? [['tipo', 'Tipo'], ...TUTTE, ...SEGNI.map(x => [x[0], x[1]])] : (FORM[tab]?.f || []).flatMap(f => Array.isArray(f[0]) ? f : [f])).find(f => f[0] === k) || [k, k])[1];
const TOPI = Object.fromEntries(Object.entries({ sync: `<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /> <path d="M21 3v5h-5" /> <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /> <path d="M8 16H3v5" />`, bin: `<path d="M10 11v6" /> <path d="M14 11v6" /> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /> <path d="M3 6h18" /> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />`, edit: `<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" />`, grip: `<circle cx="9" cy="12" r="1" /> <circle cx="9" cy="5" r="1" /> <circle cx="9" cy="19" r="1" /> <circle cx="15" cy="12" r="1" /> <circle cx="15" cy="5" r="1" /> <circle cx="15" cy="19" r="1" />` }).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`]));
const top_ = (home, up, mb = '') => `<header class="top"><div class="wrap">${home ? '<b>I miei viaggi</b>' : `<a class="btn small" href="#${up || ''}">‹ ${up ? 'Giorni' : 'Viaggi'}</a><b></b>`}<span class="state">${stateLine()}</span>${mb}${Sync.on ? `<button class="btn small ib ${Sync.busy ? 'gira' : ''}" data-a="sync" aria-label="Aggiorna" title="Aggiorna">${TOPI.sync}</button>` : ''}${home ? `<button class="btn small ib" data-a="bin" aria-label="Cestino" title="Cestino">${TOPI.bin}</button>` : ''}</div>${conf().length ? '<div class="wrap"><button class="btn small" style="margin-bottom:10px" data-a="menu">Modifiche diverse, tocca per scegliere</button></div>' : ''}${nuova ? '<div class="wrap"><button class="btn small" style="margin-bottom:10px;background:#F6C445;color:#0b121c" data-a="version">Nuova versione, tocca per aggiornare</button></div>' : ''}</header>`;

function home() {
  const T = DB.list('viaggi').sort((a, b) => (a.inizio || '9').localeCompare(b.inizio || '9')), fut = T.filter(t => !okD(t.fine) || t.fine >= today()), old = T.filter(t => !fut.includes(t)).reverse();
  const card = t => { const g = okD(t.inizio) ? gap(t.inizio) : null;
    return `<a class="trip" style="--trip:${esc(t.colore || COL[3])}" href="#${t.id}"><p class="big">${okD(t.inizio) ? fd(t.inizio) + (okD(t.fine) ? ' – ' + fd(t.fine) : '') : 'Date da decidere'}</p><h2>${esc(t.nome || 'Senza nome')}</h2><p>${g > 0 ? `Tra ${g} ${g === 1 ? 'giorno' : 'giorni'}` : g !== null && t.fine >= today() ? 'In corso' : ''}</p></a>`; };
  return top_(1) + `<div class="wrap"><div class="trips">${fut.map(card).join('')}</div><div class="row">${add('Nuovo viaggio', 'viaggi')}</div>${old.length ? `<div class="sh" style="margin-top:28px"><h2>Viaggi passati</h2></div><div class="trips">${old.map(card).join('')}</div>` : ''}</div>`;
}

// Le quattro icone sotto ogni attivita', nell'ordine: Done, Tell pax, costo personale, money pot. Disegni: Lucide (licenza ISC).
const SEGNI = [['fatto', 'Done', `<rect width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path d="m9 14 2 2 4-4" />`], ['dire', 'Tell pax', `<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" /> <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" /> <path d="M8 6v8" />`], ['costo', 'Costo personale', `<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /> <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />`], ['pot', 'Money pot', `<path d="M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z" /> <path d="M16 10h.01" /> <path d="M2 8v1a2 2 0 0 0 2 2h1" />`]];
let imp = null, impT, inR = false; // importo che si sta scrivendo dentro l'icona
const II = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
const segni = p => `<div class="ics">${SEGNI.slice(1).map(([k, l, d]) => { const v = nz(p[k]), money = k === 'costo' || k === 'pot', svg = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  if (imp?.id === p.id && imp.k === k) return `<span class="ic ${k} on">${svg}<input data-imp value="${esc(imp.v)}" size="5" enterkeyhint="done" aria-label="${l}, importo" placeholder="€"></span>`;
  return `<button class="ic ${k} ${v ? 'on' : ''}" data-a="segno" data-id="${p.id}" data-k2="${k}" aria-label="${l}${money && v ? ' ' + esc(v) : ''}" title="${l}" ${money ? '' : `aria-pressed="${!!v}"`}>${svg}${money && v ? `<b>${esc(v)}</b>` : ''}${!money && v ? `<em>${ico('ok')}</em>` : ''}</button>`; }).join('')}</div>`;
// Fatto e' un'azione, non un'informazione: sta in una casella a sinistra, lontano dalle etichette.
const casella = a => { const f = a.fatto === '1'; return `<button class="cbx" role="checkbox" aria-checked="${f}" aria-label="Fatto: ${esc(a.titolo)}" data-a="segno" data-id="${a.id}" data-k2="fatto">${f ? ico('ok') : ''}</button>`; };
// Etichette: solo le informazioni presenti.
const segno = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${SEGNI.find(x => x[0] === k)[2]}</svg>`;
// Sempre su una riga: se non ci stanno, prima si rimpiccioliscono, poi restano le sole icone (gli importi si leggono sempre).
const stringi = () => { for (const u of document.querySelectorAll('.pls')) { u.className = 'pls'; u.style.marginTop = ''; for (const c of ['s1', 's3', 's4', 's5']) { if (u.scrollWidth <= u.clientWidth) break; u.classList.add(c); } const m = u.closest('.act')?.querySelector(':scope > [data-a=edit]')?.getBoundingClientRect(), z = u.lastElementChild.getBoundingClientRect(); if (m && z.right > m.left && z.top < m.bottom - 6) u.style.marginTop = m.bottom - 6 - z.top + 8 + 'px'; else u.style.marginTop = ''; } };
addEventListener('resize', stringi); document.fonts?.ready.then(() => stringi());
const corta = s => nz(s) && nz(s).length <= 80 && !nz(s).includes('\n'), notaCorta = s => corta(s) ? `<p class="info nt">${conLink(nz(s))}</p>` : '';
const pillole = (p, txt = '') => { const o = (nz(p.dire) ? `<span class="pl dire" role="img" aria-label="Tell Pax" title="Tell Pax">${segno('dire')}<b>Tell Pax</b></span>` : '') + (nz(p.costo) ? `<span class="pl costo" title="Costo personale">${segno('costo')}${esc(p.costo)}</span>` : '') + (nz(p.pot) ? `<span class="pl pot" title="Money pot">${segno('pot')}${esc(p.pot)}</span>` : '') + (nz(txt) && !corta(txt) ? `<button class="pl note" data-a="open" data-id="i${p.id}" aria-expanded="${open.has('i' + p.id)}">Info</button>` : ''); return o ? `<div class="pls">${o}</div>` : ''; };
// Nel programma le note si aprono col tasto Info; in Da fare e Info sono in chiaro, accorciate a tre righe se lunghe.
const notaChiusa = (id, s) => nz(s) && !corta(s) && open.has('i' + id) ? `<p class="info nt">${conLink(s)}</p>` : '';
const nota = (id, s) => { if (!nz(s)) return ''; const l = s.length > 150 || s.split('\n').length > 3, o = open.has('i' + id); return `<p class="info nt ${l && !o ? 'corta' : ''}">${conLink(s)}</p>${l ? `<button class="more" data-a="open" data-id="i${id}" aria-expanded="${o}">${o ? 'Mostra meno' : 'Leggi tutto'}</button>` : ''}`; };
const salvaImp = () => { clearTimeout(impT); if (!imp) return; const { id, k, v } = imp, x = nz(v); imp = null; const n = /^\d+([.,]\d+)?$/.test(x) ? x + ' €' : x; if (bozza?.id === id) bozza[k] = n; else if (n !== nz(DB.get(id)?.[k])) DB.set([{ id, [k]: n }]); segniPan(); };
const segniPan = () => { const c = $('#panel .ics'), r = bozza || DB.get(ed); if (!c || !r) return; inR = true; c.outerHTML = segni(r); inR = false; const i = $('[data-imp]'); if (i) { i.focus({ preventScroll: true }); i.setSelectionRange(i.value.length, i.value.length); } };
document.addEventListener('input', e => { if (imp && e.target.dataset.imp !== undefined) imp.v = e.target.value; });
document.addEventListener('focusout', e => { if (!inR && imp && e.target.dataset?.imp !== undefined) { clearTimeout(impT); impT = setTimeout(salvaImp, 300); } });
document.addEventListener('keydown', e => { if (imp && e.key === 'Enter' && e.target.dataset.imp !== undefined) salvaImp(); });
// Prenotazione: una riga sotto il titolo, un tocco la cambia.
const CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>';
const tardi = a => okD(a.entro) && gap(a.entro) < 0;
const prenHTML = a => { const s = nz(a.prenota); if (!s) return ''; const ok = s === 'Prenotato'; return `<button class="pren ${ok ? 'si' : tardi(a) ? 'tardi' : ''}" data-a="prenota" data-id="${a.id}" aria-label="${ok ? 'Prenotato, tocca per rimettere da prenotare' : 'Da prenotare, tocca quando hai prenotato'}: ${esc(a.titolo)}">${ok ? ico('ok') + 'Prenotato' : 'Da prenotare' + (okD(a.entro) ? (tardi(a) ? ', scaduto ' : ' entro ') + fd(a.entro) : '')}</button>`; };
// Prima di partire: le scadenze scritte a mano e le attivita' da prenotare, per data. Una prenotazione spuntata qui risulta prenotata anche nel giorno.
const primaV = t => ofT('attivita', t).filter(a => !a.alternativaDi && (a.giorno === 'prima' || (nz(a.prenota) && DB.get(a.giorno)?.eliminato !== '1'))).sort((a, b) => (okD(a.entro) ? a.entro : '9').localeCompare(okD(b.entro) ? b.entro : '9') || (DB.get(a.giorno)?.data || '').localeCompare(DB.get(b.giorno)?.data || '') || ord(a, b));
const primaOk = a => a.giorno === 'prima' ? a.fatto === '1' : a.prenota === 'Prenotato';
const primaCard = t => {
  const P = primaV(t.id), L = P.filter(a => !primaOk(a)), n = L[0]; if (!P.length && okD(t.fine) && t.fine < today()) return '';
  return `<a class="gi pri ${P.length && !n ? 'tutto' : ''}" href="#${t.id}--prima"><span class="gd">${CAL}</span><span class="gt"><small class="${n && tardi(n) ? 'tardi' : ''}">${!P.length ? 'Nessuna scadenza' : !n ? 'Tutto fatto' : okD(n.entro) ? (tardi(n) ? 'Scaduta: ' : 'Prossima: ') + fd(n.entro) : 'Senza data'}</small><b>Prima di partire${L.length ? ` <em>${L.length}</em>` : ''}</b>${n ? `<span class="tags"><span class="tag">${esc(n.titolo)}</span></span>` : ''}</span><span aria-hidden="true">›</span></a>`;
};
const primaRiga = a => {
  const f = primaOk(a), g = a.giorno !== 'prima', G = g ? giorniDi(a.viaggio).findIndex(x => x.id === a.giorno) + 1 : 0, q = okD(a.entro) && !f ? gap(a.entro) : 99;
  return `<div class="act rem ${f ? 'fatta' : ''}"><button class="cbx" role="checkbox" aria-checked="${f}" aria-label="${g ? 'Prenotato' : 'Fatto'}: ${esc(a.titolo)}" data-a="${g ? 'prenota' : 'segno'}" data-id="${a.id}" data-k2="fatto">${f ? ico('ok') : ''}</button><div class="body"><h3>${esc(a.titolo || 'Senza titolo')}</h3><p class="sca">${f && !okD(a.entro) ? '' : `<span class="tag ${q < 0 ? 'red' : q < 8 ? 'amb' : ''}">${okD(a.entro) ? (q < 0 ? 'Scaduta ' : 'Entro ') + fd(a.entro) : 'Senza data'}</span>`}${g ? `<a href="#${a.viaggio}--giorno--${a.giorno}">${f ? 'Prenotato' : 'Prenotare'}, Giorno ${G}</a>` : ''}</p>${f ? '' : notaCorta(a.info) + pillole(a, a.info) + notaChiusa(a.id, a.info)}</div>${editB(a.id, a.titolo)}</div>`;
};
const primaPag = t => { const P = primaV(t.id), fa = P.filter(primaOk); return `<section class="day"><div class="dh"><div><h2>Prima di partire</h2></div></div>${P.filter(a => !primaOk(a)).map(primaRiga).join('') || `<p class="empty">${fa.length ? 'Tutto fatto.' : 'Nessuna scadenza. Qui compaiono anche le attività da prenotare.'}</p>`}<div class="row" style="padding-top:12px">${add('Scadenza', 'attivita', { giorno: 'prima', tipo: 'Promemoria' })}</div>${fa.length ? `<h3 class="ih">Fatte</h3>${fa.map(primaRiga).join('')}` : ''}</section>`; };
// Nel giorno in corso: l'attivita' iniziata per ultima e quella dopo. Contano solo quelle con un orario.
let ADS = {};
const adesso = (A, g) => { ADS = {}; if (g.data !== today()) return; const d = new Date(), m = d.getHours() * 60 + d.getMinutes(), M = o => { const x = String(o).split(':'); return x[0] * 60 + +x[1]; }, L = A.filter(a => nz(eff(a).ora || a.ora)), i = L.findLastIndex(a => M(eff(a).ora || a.ora) <= m), c = L[i], n = L[i + 1]; if (c && !(nz(eff(c).fine || c.fine) && M(eff(c).fine || c.fine) < m)) ADS[c.id] = 'Adesso'; if (n) ADS[n.id] = 'Prossima'; };
function actHTML(p, i) { // i: posizione nel programma; senza orario si legge "poi"
  const a = eff(p), A = alts(p.id), bs = DB.list('prenotazioni', b => b.attivita === a.id && b.stato !== 'Annullata'), isO = open.has('alt' + p.id), rain = a !== p && a.tipoAlternativa === 'Maltempo', nM = A.filter(x => x.tipoAlternativa === 'Maltempo').length, ora = a.ora || p.ora, hold = rain ? DB.list('prenotazioni', b => b.attivita === p.id && ['Prenotata', 'In attesa'].includes(b.stato)) : [];
  const prog = lingDi(p) === 'prog', txt = a === p || rain ? a.info : [a.info, p.info].filter(nz).join('\n\n');
  const opt = x => `<div class="alt"><div><b>${esc(x.titolo)}</b>${x === p ? '<span class="hint">Attività prevista</span>' : `<span class="hint">${esc(x.quando || x.tipoAlternativa)}</span>${info(x.id, x.info)}<div class="tags">${links(x.link)}${DB.list('prenotazioni', b => b.attivita === x.id).map(bpill).join('')}</div>`}</div><div class="row">${a === x ? '<span class="tag grn">In uso</span>' : `<button class="btn small" data-a="use" data-id="${p.id}" data-alt="${x === p ? '' : x.id}">Usa</button>`}${x === p ? '' : editB(x.id, x.titolo)}</div></div>`;
  return `<div class="act ${prog ? '' : 'sz'} ${ADS[p.id] === 'Adesso' ? 'ora' : ''}">${casella(p)}<div class="tm"><time>${nz(ora) ? esc(ora) : prog ? `<i>${i ? 'poi' : 'inizio'}</i>` : ''}${nz(a.fine || p.fine) ? `<small>– ${esc(a.fine || p.fine)}</small>` : ''}${p.fuso ? `<small>${esc(p.fuso)}</small>` : ''}</time>${tico(a.tipo || p.tipo)}</div><div class="body"><h3>${esc((a === p || a.tipoAlternativa === 'Maltempo' ? a.titolo : p.titolo + ': ' + a.titolo) || 'Senza titolo')} ${ADS[p.id] ? `<span class="quando ${ADS[p.id] === 'Adesso' ? 'si' : ''}">${ADS[p.id]}</span>` : ''}</h3>${rain ? `<span class="tag rain">Piano B: ${esc(a.quando || 'maltempo')}</span>` : ''}${hold.length ? `<p class="warn">Da spostare o disdire: ${hold.map(b => esc(b.titolo) + (okD(b.cancella) ? ' (gratis fino a ' + fd(b.cancella) + ')' : '')).join(', ')}</p>` : ''}${prenHTML(p)}${dett(a)}${prog ? notaCorta(txt) : nota(p.id, txt)}
<div class="tags">${bs.map(bpill).join('')}${links(a.link)}${(a.spesa || p.spesa) ? `<span class="tag">${esc(a.spesa || p.spesa)}${a !== p && a.costo ? ', ' + esc(a.costo) : ''}</span>` : ''}</div>
${A.length ? `<button class="more" data-a="open" data-id="alt${p.id}" aria-expanded="${isO}">${isO ? 'Chiudi alternative' : `${A.length} alternativ${A.length > 1 ? 'e' : 'a'}${nM ? ', ' + nM + ' per il maltempo' : ''}`}</button>` : ''}${isO ? `<div class="alts">${[p, ...A].map(opt).join('')}</div>` : ''}${prog ? pillole(p, txt) + notaChiusa(p.id, txt) : pillole(p)}</div>${editB(p.id, p.titolo)}</div>`;
}
function programma(t) {
  const G = giorniDi(t.id), P = ofT('attivita', t.id).filter(a => !a.alternativaDi), on = P.filter(p => eff(p) !== p && eff(p).tipoAlternativa === 'Maltempo');
  return `<div class="gl">${primaCard(t)}${G.map((g, i) => { const A = P.filter(a => a.giorno === g.id), r = A.some(p => on.includes(p)); return `<a class="gi ${g.data === today() ? 'now' : ''}" href="#${t.id}--giorno--${g.id}"><span class="gd">${okD(g.data) ? `<b>${D(g.data).getDate()}</b>${fd(g.data, { weekday: 'short' })}` : `<b>${i + 1}</b>`}</span><span class="gt"><small>Giorno ${i + 1}${g.data === today() ? ', oggi' : ''}</small><b>${esc(g.titolo || 'Senza titolo')}</b><span class="tags"><span class="tag">${A.length} attività</span>${r ? '<span class="tag rain">Piano B</span>' : ''}</span></span><span aria-hidden="true">›</span></a>`; }).join('')}</div><div class="row" style="padding-top:14px">${add('Giorno', 'giorni')}</div>`;
}
const giorniDi = t => ofT('giorni', t).sort((a, b) => (a.data || '9').localeCompare(b.data || '9'));
// Barra in alto della giornata: giorno prima, nome del viaggio, giorno dopo.
const barra = (t, id) => { const G = giorniDi(t.id), i = G.findIndex(g => g.id === id), go = (n, l, s) => G[n] ? `<a href="#${t.id}--giorno--${G[n].id}" aria-label="${l}: giorno ${n + 1}" title="Giorno ${n + 1}">${s(n + 1)}</a>` : '<span></span>'; return `<nav class="wrap gn" aria-label="Giorni">${go(i - 1, 'Giorno prima', n => '<b>‹</b>Giorno ' + n)}<p>${esc(t.nome)}</p>${go(i + 1, 'Giorno dopo', n => 'Giorno ' + n + '<b>›</b>')}</nav>`; };
// Chi non ha un'ora resta dove e' stato inserito: dopo l'attivita' che lo precede, non in fondo.
const inOrdine = A => { let h = '00'; const T = new Map([...A].sort((a, b) => num(a.ordine) - num(b.ordine)).map(a => { const o = eff(a).ora || a.ora; if (o) h = o; return [a.id, h]; })); return [...A].sort((a, b) => T.get(a.id).localeCompare(T.get(b.id)) || num(a.ordine) - num(b.ordine)); };
// La giornata ha tre linguette: programma, cose da fare (promemoria), info. L'alloggio senza ora chiude il programma.
const LING = { prog: ['Programma', 'Attività', {}, 'Ancora nessuna attività.'], fare: ['Da fare', 'Promemoria', { tipo: 'Promemoria' }, 'Niente da fare per questo giorno.'], info: ['Info', 'Info', { tipo: 'Info' }, 'Nessuna info per questo giorno.'] };
const lingDi = a => ({ Promemoria: 'fare', Info: 'info' })[tipoDi(a.tipo)] || 'prog', notte = a => tipoDi(a.tipo) === 'Alloggio' && !nz(eff(a).ora || a.ora);
let ling = 'prog';
const link_ = a => `<div class="tags">${links(a.link)}</div>`;
const fareHTML = a => { const f = a.fatto === '1'; return `<div class="act rem ${f ? 'fatta' : ''}">${casella(a)}<div class="body"><h3>${nz(a.ora) ? `<time>${esc(a.ora)}</time> ` : ''}${esc(a.titolo || 'Senza titolo')}</h3>${dett(a)}${nota(a.id, a.info)}${link_(a)}${pillole(a)}</div>${editB(a.id, a.titolo)}</div>`; };
const notteHTML = a => { const e = eff(a); return `<div class="act notte">${casella(a)}${tico('Alloggio')}<div class="body"><p class="kv">Dove si dorme</p><h3>${esc(e.titolo || 'Senza titolo')}</h3>${prenHTML(a)}${dett(e)}${notaCorta(e.info)}${link_(e)}${pillole(a, e.info)}${notaChiusa(a.id, e.info)}</div>${editB(a.id, a.titolo)}</div>`; };
function giorno(t, id) {
  const G = giorniDi(t.id), i = G.findIndex(g => g.id === id), g = G[i]; if (!g) return programma(t);
  const T = ofT('attivita', t.id).filter(a => !a.alternativaDi && a.giorno === id), A = inOrdine(T.filter(a => lingDi(a) === ling)), n = k => T.filter(a => lingDi(a) === k && (k !== 'fare' || a.fatto !== '1')).length, L = LING[ling];
  adesso(ling === 'prog' ? A.filter(a => !notte(a)) : [], g);
  const c = ling === 'prog' ? A.filter(a => !notte(a)).map(actHTML).join('') + A.filter(notte).map(notteHTML).join('') : A.map(ling === 'fare' ? fareHTML : actHTML).join('');
  return `<section class="day"><div class="dh"><div><p>Giorno ${i + 1}${okD(g.data) ? ', ' + fd(g.data, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}</p><h2>${esc(g.titolo || 'Senza titolo')}</h2></div></div><div class="lg" role="tablist">${Object.keys(LING).map(k => `<button role="tab" aria-selected="${k === ling}" data-a="ling" data-k2="${k}">${LING[k][0]}${n(k) ? `<em class="n${k}">${n(k)}</em>` : ''}</button>`).join('')}</div>${c || `<p class="empty">${L[3]}</p>`}<div class="row" style="padding-top:12px">${add(L[1], 'attivita', { giorno: g.id, ...L[2] })}</div></section>`;
}

// Info generali del viaggio: valgono per tutti i giorni. Sul foglio sono gli appunti "Da sapere" e "Da portare".
const conLink = s => esc(s).split(/(https?:\/\/[^\s<]+[^\s<.,;:)])/).map((x, i) => i % 2 ? `<a href="${x}" target="_blank" rel="noopener">${x.replace(/^https?:\/\/(www\.)?/, '')}</a>` : tel(x)).join('');
const infoV = t => inOrdine(ofT('attivita', t).filter(a => a.giorno === 'info' && !a.alternativaDi));
const infoPag = t => `<section class="day"><div class="dh"><div><h2>Info viaggio</h2></div></div>${infoV(t.id).map(actHTML).join('') || '<p class="empty">Ancora nessuna info.</p>'}<div class="row" style="padding-top:12px">${add('Info', 'attivita', { giorno: 'info', tipo: 'Info' })}</div></section>`;
// Le vecchie info erano appunti di solo testo: qui diventano voci come le attivita'. L'id fisso evita doppioni fra dispositivi.
function migra() {
  const n = []; for (const a of DB.rec.values()) if (a.tab === 'appunti' && (a.tipo === 'Da sapere' || a.tipo === 'Da portare') && !DB.get(a.id + '-n')) {
    const m = !nz(a.titolo) && /^([^:\n]{2,40}):\s+([\s\S]+)$/.exec(a.testo || ''), testo = m ? m[2][0].toUpperCase() + m[2].slice(1) : a.testo || '', h = a.titolo || m?.[1] || testo.split('\n')[0].slice(0, 60);
    n.push({ id: a.id + '-n', tab: 'attivita', viaggio: a.viaggio, giorno: 'info', tipo: 'Info', titolo: (a.tipo === 'Da portare' ? 'Da portare: ' : '') + h, info: testo === h ? '' : testo, dire: a.dire, fatto: a.fatto, ordine: num(a.ordine) + (a.tipo === 'Da portare' ? 5000 : 0), eliminato: a.eliminato, cancellato: a.cancellato ? a.cancellato.replace('|' + a.id, '|' + a.id + '-n') : '' });
  }
  if (n.length) DB.set(n, { undo: false, silent: true });
}
// Ordine a mano: si trascinano le voci senza orario, quelle con l'orario stanno al loro posto.
const listaOrd = (A, nome = 'Ordine') => { const l = inOrdine(A), or = a => eff(a).ora || a.ora; return l.length < 2 || l.every(or) ? '' : `<h3>${nome}</h3><p class="hint">Trascina dalla maniglia.${l.some(or) ? ' Chi ha un orario resta al suo posto.' : ''}</p><ul class="ol">${l.map(a => `<li data-id="${a.id}">${tico(a.tipo)}<span>${esc(a.titolo || 'Senza titolo')}</span>${or(a) ? `<time>${esc(or(a))}</time>` : `<button class="grip" aria-label="Sposta ${esc(a.titolo)}, frecce su e giù">${TOPI.grip}</button>`}</li>`).join('')}</ul>`; };
const salvaOrd = u => DB.set([...u.children].map((l, i) => ({ id: l.dataset.id, ordine: (i + 1) * 10 })));
let tr = null; // riga che si sta trascinando: si spostano le vicine, cosi' il dito non perde la presa
document.addEventListener('pointerdown', e => { const g = e.target.closest('.grip'); if (!g) return; e.preventDefault(); tr = g.closest('li'); tr.classList.add('tr'); tr.mosso = false; });
document.addEventListener('pointermove', e => {
  if (!tr) return; const y = e.clientY, P = $('#panel'), u = tr.parentNode; let k;
  while ((k = tr.previousElementSibling) && y < k.getBoundingClientRect().top + k.offsetHeight / 2) { u.insertBefore(k, tr.nextSibling); tr.mosso = true; }
  while ((k = tr.nextElementSibling) && y > k.getBoundingClientRect().top + k.offsetHeight / 2) { u.insertBefore(k, tr); tr.mosso = true; }
  if (y < 70) P.scrollTop -= 12; else if (y > innerHeight - 70) P.scrollTop += 12;
});
const lascia = () => { if (!tr) return; tr.classList.remove('tr'); const m = tr.mosso, u = tr.parentNode; tr = null; if (m) salvaOrd(u); };
document.addEventListener('pointerup', lascia); document.addEventListener('pointercancel', lascia);
document.addEventListener('keydown', e => { const g = e.target.closest?.('.grip'); if (!g || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); const l = g.closest('li'), k = e.key === 'ArrowUp' ? l.previousElementSibling : l.nextElementSibling; if (!k) return; l.parentNode.insertBefore(k, e.key === 'ArrowUp' ? l.nextSibling : l); salvaOrd(l.parentNode); });
function render() {
  const { t, v, g } = route(); let h;
  if (!t) h = home(); else {
    const T = DB.get(t), inG = v === 'giorno' && DB.get(g)?.eliminato !== '1' && DB.get(g)?.viaggio === t, inI = v === 'info', inP = v === 'prima';
    h = `<div style="--trip:${esc(T.colore || COL[3])}">${top_(0, (inG || inI || inP) && t, inP ? '' : inI ? `<button class="btn small ib" data-a="ordInfo" data-id="${t}" aria-label="Ordina info" title="Ordina info">${TOPI.edit}</button>` : `<button class="btn small ib" data-a="edit" data-id="${inG ? g : t}" aria-label="Modifica ${inG ? 'giorno' : 'viaggio'}" title="Modifica ${inG ? 'giorno' : 'viaggio'}">${TOPI.edit}</button>`)}${inG ? `<div class="hero mini">${barra(T, g)}</div>` : inI || inP ? `<div class="hero mini"><div class="wrap gn"><span></span><p>${esc(T.nome)}</p></div></div>` : `<div class="hero"><div class="wrap hv"><div><h1>${esc(T.nome)}</h1><p>${okD(T.inizio) ? fd(T.inizio) + (okD(T.fine) ? ' – ' + fd(T.fine) : '') : 'Date da decidere'}</p></div><a class="hi" href="#${t}--info">${II}Info</a></div></div>`}<main class="wrap">${inG ? giorno(T, g) : inI ? infoPag(T) : inP ? primaPag(T) : programma(T)}</main></div>`;
  }
  inR = true; $('#app').innerHTML = h; inR = false; stringi();
}

function editor(id) {
  if (bozza?.id !== id) bozza = null;
  const r = bozza || DB.get(id); if (!r) return; ed = id; back ||= document.activeElement;
  const k = r.tab === 'attivita' && r.alternativaDi ? 'alternativa' : r.tab, F = FORM[k], t = r.viaggio, voci = r.tab === 'attivita' ? campi(r).slice(r.giorno === 'info' || r.giorno === 'prima' || (bozza && fisso) ? 1 : 0) : F.f, vuota = r.tab === 'attivita' && r.giorno !== 'info' && voci.length === 1, tp = r.tab === 'attivita' ? tipoDi(r.tipo) : '', nome = r.giorno === 'prima' ? 'Scadenza' : tp === 'Info' || tp === 'Promemoria' ? tp : F.t;
  const one = ([key, l, ty]) => { const v = r[key] || ''; let c;
    if (Array.isArray(ty)) c = `<select data-k="${key}">${[...new Set([...ty, v])].map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o || '–')}</option>`).join('')}</select>`;
    else if (ty === 'area') c = `<textarea data-k="${key}">${esc(v)}</textarea>`;
    else if (ty === 'color') return `<fieldset class="f sw"><legend>${l}</legend><div>${COLN.map((n, i) => `<label style="--c:${COL[i]}" title="${n}"><input type="radio" name="colore" data-k="${key}" value="${COL[i]}" aria-label="${n}" ${COL[i] === v ? 'checked' : ''}><span>${ico('ok')}</span></label>`).join('')}</div></fieldset>`;
    else if (ty === 'tipo') return `<fieldset class="f ti"><legend>${l}</legend><div>${Object.keys(TIPI).map(n => `<label><input type="radio" name="tipo" data-k="tipo" value="${n}" ${n === tipoDi(v) ? 'checked' : ''}><span>${tico(n).replace(/role=.*?>/, 'aria-hidden="true">')}${n}</span></label>`).join('')}</div></fieldset>`;
    else if (ty === 'act') c = `<select data-k="${key}"><option value="">–</option>${ofT('attivita', t).sort((a, b) => (DB.get(a.giorno)?.data || '').localeCompare(DB.get(b.giorno)?.data || '') || ord(a, b)).map(a => `<option value="${a.id}" ${a.id === v ? 'selected' : ''}>${esc(fd(DB.get(a.giorno)?.data, { weekday: 'short', day: 'numeric' }) + ' ' + a.ora + ' ' + a.titolo + (a.alternativaDi ? ' (alternativa)' : ''))}</option>`).join('')}</select>`;
    else if (ty === 'con') c = `<select data-k="${key}"><option value="">–</option>${ofT('contatti', t).map(a => `<option value="${a.id}" ${a.id === v ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</select>`;
    else if (ty === 'ore') c = `<input data-k="${key}" inputmode="decimal" placeholder="es. 1,5" value="${esc(v)}">`;
    else c = `<input data-k="${key}" type="${ty || 'text'}" ${ty === 'number' ? 'min="0"' : ''} value="${esc(v)}">`;
    return `<label class="f">${l}${c}</label>`; };
  let x = '';
  if (k === 'prenotazioni') x = `<h3>Voucher e biglietti</h3><p class="hint">${Sync.on ? 'Il file si salva sul tuo Drive e su ogni dispositivo, così lo apri anche senza rete.' : 'Il file si salva su questo dispositivo, così lo apri anche senza rete.'}</p>${DB.list('allegati', a => a.prenotazione === id).map(a => `<div class="row"><button class="lk" data-a="file" data-id="${a.id}">${ico('file')}${esc(a.nome)}</button><button class="btn small del" data-a="del" data-id="${a.id}">Togli</button></div>`).join('')}<label class="f">Aggiungi file<input type="file" id="up"></label>`;
  if (r.tab === 'giorni') { const A = ofT('attivita', t).filter(a => a.giorno === id && !a.alternativaDi && !notte(a)); x = [['prog', 'Ordine del programma'], ['fare', 'Ordine delle cose da fare'], ['info', 'Ordine delle info']].map(([k, n]) => listaOrd(A.filter(a => lingDi(a) === k), n)).join(''); }
  if (vuota || bozza) x = '';
  $('#panel').innerHTML = `<div class="pn" role="dialog" aria-modal="true" aria-label="${F.t}"><div class="ph"><h2>${bozza ? r.giorno === 'prima' ? 'Nuova scadenza' : tp === 'Info' ? 'Nuova info' : tp === 'Promemoria' ? 'Nuovo promemoria' : 'Nuova attività' : nome}</h2>${bozza ? '<div class="row"><button class="btn" data-a="scarta">Annulla</button><button class="btn main" data-a="salva">Salva</button></div>' : '<button class="btn main" data-a="close">Fatto</button>'}</div>${voci.map(f => Array.isArray(f[0]) ? `<div class="two${f[0][0] === 'ora' && f[1][0] === 'titolo' ? ' ot' : f.length > 2 ? ' tre' : ''}">${f.map(one).join('')}</div>` : one(f)).join('')}${r.tab === 'attivita' && !vuota ? segni(r) : ''}${x}${bozza ? '' : `<button class="btn del" data-a="del" data-id="${id}">Elimina</button>`}</div>`;
  for (const c of $('#panel').querySelectorAll('textarea')) c.style.height = Math.min(c.scrollHeight + 3, 360) + 'px';
  $('#panel .btn.main').focus({ preventScroll: true });
}
const piena = b => !!(nz(b?.titolo) || (b?.tab === 'appunti' && nz(b.testo))); // niente voci vuote
const close = () => { salvaImp(); flush(); const e = bozza ? piena(bozza) && bozza : ed && DB.get(ed), l0 = ling; if (e && e.tab === 'attivita' && e.giorno !== 'info' && route().v === 'giorno' && e.eliminato !== '1' && !e.alternativaDi) ling = lingDi(e); // si resta dove la voce e' finita
  if (bozza) { const b = bozza; bozza = null; if (piena(b)) DB.set([b]); } $('#panel').innerHTML = ''; ed = null; if (ling !== l0) render(); back?.isConnected && back.focus(); back = null; };
let tt; const toast = (m, u) => { clearTimeout(tt); $('#toast').innerHTML = `<span>${esc(m)}</span>${u ? '<button data-a="undo">Annulla</button>' : ''}`; tt = setTimeout(() => $('#toast').innerHTML = '', 6000); };
let pend = null, pt; const flush = () => { clearTimeout(pt); if (pend) { const p = pend; pend = null; DB.set([p]); } };
const field = e => { const k = e.target.dataset?.k; if (!k || !ed) return;
  if (bozza) { bozza[k] = e.target.value; if (k === 'titolo' && nz(bozza.titolo)) $('#manca')?.remove(); if (k === 'tipo') { editor(ed); $('#panel .ti :checked')?.focus(); } return; }
  if (k === 'titolo' && !nz(e.target.value) && DB.get(ed).tab === 'attivita') { if (pend) delete pend.titolo; return; } // il titolo non si puo' svuotare
  if (pend && pend.id !== ed) flush(); pend = { ...(pend || {}), id: ed, [k]: e.target.value }; clearTimeout(pt); if (k === 'tipo' && e.target.name === 'tipo') { flush(); editor(ed); $('#panel .ti :checked')?.focus(); return; } pt = setTimeout(flush, e.type === 'change' ? 0 : 500); };
document.addEventListener('input', field);
document.addEventListener('change', async e => { field(e);
  if (e.target.id === 'up' && e.target.files[0]) { const f = e.target.files[0], id = DB.uid(), b = DB.get(ed); await DB.putBlob(id, f); DB.set([{ id, tab: 'allegati', viaggio: b.viaggio, prenotazione: ed, nome: f.name, mime: f.type }]); editor(ed); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#panel').innerHTML) close(); });
$('#panel').addEventListener('click', e => { if (e.target.id === 'panel') close(); });

const DO = {
  ling(d) { ling = d.k2; render(); $('.lg [aria-selected=true]')?.focus({ preventScroll: true }); },
  segno(d) {
    salvaImp(); const r = bozza?.id === d.id ? bozza : DB.get(d.id), k = d.k2;
    if (k === 'costo' || k === 'pot') imp = { id: r.id, k, v: nz(r[k]).replace(/ €$/, '') };
    else { const v = nz(r[k]) ? '' : k === 'fatto' ? '1' : 'Da dire'; if (r === bozza) r[k] = v; else DB.set([{ id: r.id, [k]: v }]); }
    segniPan(); if (!imp) $(`#panel .ic.${k}`)?.focus({ preventScroll: true });
  },
  prenota(d) { flush(); const v = DB.get(d.id).prenota === 'Prenotato' ? 'Da prenotare' : 'Prenotato'; DB.set([{ id: d.id, prenota: v }]); toast(v, true); },
  ordInfo(d) { back ||= document.activeElement; ed = null; $('#panel').innerHTML = `<div class="pn" role="dialog" aria-modal="true" aria-label="Info viaggio"><div class="ph"><h2>Info viaggio</h2><button class="btn main" data-a="close">Fatto</button></div>${listaOrd(infoV(d.id)) || '<p class="hint">Quando ci sono almeno due info, qui puoi metterle in ordine.</p>'}</div>`; $('#panel .btn.main').focus({ preventScroll: true }); },
  see(d) { // prenotazione in sola lettura
    salvaImp(); flush(); const r = DB.get(d.id); if (!r) return; ed = null; back ||= document.activeElement;
    const F = FORM[r.tab].f.flatMap(f => Array.isArray(f[0]) ? f : [f]).filter(f => !['titolo', 'info', 'link', 'note'].includes(f[0]) && nz(r[f[0]]) && !(f[0] === 'valuta' && !nz(r.importo)));
    const val = ([k, , ty]) => ty === 'date' ? fd(r[k]) : k === 'importo' ? r[k] + ' ' + (r.valuta || '€') : ['act', 'con'].includes(ty) ? DB.get(r[k])?.titolo || DB.get(r[k])?.nome : r[k], K = DB.list('allegati', x => x.prenotazione === r.id);
    $('#panel').innerHTML = `<div class="pn see" role="dialog" aria-modal="true" aria-label="${esc(r.titolo)}"><div class="ph"><h2>Prenotazione</h2><div class="row"><button class="btn" data-a="edit" data-id="${r.id}">Modifica</button><button class="btn main" data-a="close">Chiudi</button></div></div><h3 class="tt">${esc(r.titolo || 'Senza titolo')}</h3>${F.length ? `<dl>${F.filter(f => f[0] !== 'valuta').map(f => `<div><dt>${f[1].replace(/ \(es\..*|, se cambia.*/, '')}</dt><dd>${esc(val(f))}</dd></div>`).join('')}</dl>` : ''}${nz(r.info || r.note) ? `<p class="info">${esc(r.info || r.note)}</p>` : ''}${nz(r.link) || K.length ? `<div class="tags">${links(r.link)}${K.map(x => `<button class="lk" data-a="file" data-id="${x.id}">${ico('file')}${esc(x.nome)}</button>`).join('')}</div>` : ''}</div>`;
    $('#panel .btn.main').focus({ preventScroll: true });
  },
  scarta() { bozza = null; close(); },
  salva() { if (piena(bozza)) return close(); $('#manca')?.remove(); const c = $('#panel [data-k=titolo]'); (c?.closest('.f') || $('#panel .ti')).insertAdjacentHTML('afterend', `<p id="manca" class="warn" role="alert">${c ? 'Scrivi un titolo per salvare.' : 'Scegli il tipo e scrivi un titolo per salvare.'}</p>`); c?.focus(); },
  edit(d) { flush(); editor(d.id); },
  close,
  open(d) { open.has(d.id) ? open.delete(d.id) : open.add(d.id); render(); },
  add(d) { flush(); const x = JSON.parse(d.x), id = DB.uid(), t = route().t, r = { id, tab: d.tab, viaggio: t, ...x }; if (d.tab === 'viaggi') Object.assign(r, { viaggio: undefined, colore: COL[DB.list('viaggi').length % COL.length] }); if (d.tab === 'prenotazioni') Object.assign(r, { stato: STATI[0], valuta: '€', pagato: 'No' }); if (d.tab === 'giorni') { const l = ofT('giorni', t).map(g => g.data).filter(okD).sort().pop(); if (l) { const n = D(l); n.setDate(n.getDate() + 1); r.data = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; } else r.data = DB.get(t).inizio; } if (['attivita', 'appunti'].includes(d.tab)) r.ordine = Date.now(); if (['attivita', 'appunti'].includes(d.tab)) { bozza = r; fisso = !!x.tipo; editor(id); $('#panel [data-k]')?.focus(); return; } delete r[r.viaggio === undefined ? 'viaggio' : '']; DB.set([r]); editor(id); $('#panel [data-k]')?.focus(); },
  del(d, el) { flush(); const r = DB.get(d.id); if (!d.ok) { const n = r.tab === 'giorni' ? ofT('attivita', r.viaggio).filter(a => a.giorno === r.id && !a.alternativaDi).length : 0; (r.tab === 'allegati' ? el.closest('.row') : el).outerHTML = `<div class="ask" role="alertdialog" aria-label="Conferma eliminazione"><b>Eliminare "${esc(nz(r.nome || r.titolo || r.testo) || 'questa voce')}"?</b><p>${r.tab === 'viaggi' ? 'Spariscono anche tutte le giornate e le attività. ' : n ? `${n === 1 ? 'Sparisce anche la sua attività' : `Spariscono anche le sue ${n} attività`}. ` : ''}Puoi ripristinare dal cestino, nella home.</p><div class="row"><button class="btn" data-a="edit" data-id="${ed}">No, annulla</button><button class="btn no" data-a="del" data-id="${d.id}" data-ok="1">Sì, elimina</button></div></div>`; $('#toast').innerHTML = ''; const k = $('.ask'); k.scrollIntoView({ block: 'nearest' }); k.querySelector('.btn').focus(); return; } const kids = [...DB.rec.values()].filter(x => x.eliminato !== '1' && (r.tab === 'viaggi' ? x.viaggio === r.id : r.tab === 'giorni' ? x.giorno === r.id : r.tab === 'attivita' ? x.alternativaDi === r.id : x.prenotazione === r.id)); const via = new Date().toISOString() + '|' + r.id; DB.set([r, ...kids].map(x => ({ id: x.id, eliminato: '1', cancellato: via }))); r.tab === 'allegati' ? editor(ed) : close(); if (r.tab === 'viaggi') location.hash = ''; toast('Eliminato', true); },
  undo() { flush(); if (DB.undo()) toast('Modifica annullata'); if (ed) DB.get(ed)?.eliminato === '1' ? close() : editor(ed); },
  use(d) { DB.set([{ id: d.id, scelta: d.alt }]); toast(d.alt ? 'Alternativa in uso' : 'Attività prevista di nuovo in uso', true); },
  done(d) { flush(); DB.set([{ id: d.id, fatto: DB.get(d.id).fatto === '1' ? '' : '1' }]); },
  tell(d) { DB.set([{ id: d.id, dire: DB.get(d.id).dire === 'Detto' ? 'Da dire' : 'Detto' }]); },
  async file(d) { const b = await DB.getBlob(d.id); if (!b) return toast('File non ancora scaricato su questo dispositivo'); const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; if (/^(application\/pdf|image\/(png|jpeg|webp|gif))$/.test(b.type)) a.target = '_blank'; else a.download = DB.get(d.id).nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); },
  version() { flush(); nuova.postMessage('aggiorna'); },
  sync() { flush(); Sync.run(); },
  bin() {
    flush(); back ||= document.activeElement; ed = null;
    const C = cestino(), quando = c => { const d = new Date(c.split('|')[0]); return isNaN(d) ? 'eliminato in precedenza' : 'eliminato il ' + d.toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); };
    $('#panel').innerHTML = `<div class="pn" role="dialog" aria-modal="true" aria-label="Cestino"><div class="ph"><h2>Cestino</h2><button class="btn main" data-a="close">Fatto</button></div>${C.map(r => `<div class="bi"><div><b>${esc(nz(r.nome || r.titolo || r.testo) || 'Senza nome')}</b><p class="hint">${r.tab === 'attivita' && r.alternativaDi ? 'Alternativa' : FORM[r.tab]?.t || 'Allegato'}${r.viaggio ? ', ' + esc(DB.get(r.viaggio)?.nome) : ''}<br>${quando(r.cancellato || '')}</p></div><button class="btn small" data-a="back" data-id="${r.id}">Ripristina</button></div>`).join('') || '<p class="empty">Il cestino è vuoto.</p>'}</div>`;
    $('#panel .btn.main').focus({ preventScroll: true });
  },
  back(d) { const r = DB.get(d.id), c = r.cancellato, L = [...DB.rec.values()].filter(x => x.eliminato === '1' && (x.id === r.id || (c ? x.cancellato === c : !x.cancellato && r.tab === 'viaggi' && x.viaggio === r.id))); DB.set(L.map(x => ({ id: x.id, eliminato: '', cancellato: '' }))); DO.bin(); toast('Ripristinato'); },
  menu() {
    back ||= document.activeElement; const c = conf(); if (!c.length) return close();
    $('#panel').innerHTML = `<div class="pn" role="dialog" aria-modal="true" aria-label="Modifiche da scegliere"><div class="ph"><h2>Quale tieni?</h2><button class="btn" data-a="close">Chiudi</button></div><p class="hint">La stessa cosa è stata cambiata in modo diverso su due dispositivi.</p>${c.length > 1 ? '<button class="btn main" data-a="clashAll">Tieni tutto com\'è ora</button>' : ''}${c.map(x => { const o = DB.get(x.id); return `<div><p><b>${esc(o.titolo || o.nome || o.testo || 'Senza titolo')}</b>, ${esc(voce(o.tab, x.campo).toLowerCase())}</p><div class="row"><button class="btn small main" data-a="clash" data-i="${x.i}">${esc(o[x.campo] || '(vuoto)')} (ora)</button><button class="btn small" data-a="clash" data-i="${x.i}" data-u="1">${esc(x.altro || '(vuoto)')}</button></div></div>`; }).join('')}</div>`;
  },
  clash(d) { const c = [...DB.meta.conflitti], [x] = c.splice(d.i, 1); if (d.u && DB.get(x.id)) DB.set([{ id: x.id, [x.campo]: x.altro }]); DB.setMeta('conflitti', c); DO.menu(); DB.emit(); },
  clashAll() { DB.setMeta('conflitti', []); close(); DB.emit(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.tagName === 'A') e.preventDefault(); DO[b.dataset.a](b.dataset, b); });
let last = ''; addEventListener('hashchange', () => { salvaImp(); close(); if (location.hash !== last) ling = 'prog'; render(); if (location.hash !== last) scrollTo(0, 0); last = location.hash; });
addEventListener('online', () => { render(); Sync.ready && Sync.run(); }); addEventListener('offline', render); addEventListener('pagehide', () => { salvaImp(); flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { salvaImp(); flush(); } else if (Sync.ready) Sync.run(); });
// "Adesso" e "Prossima" seguono l'orologio: ogni minuto e quando si riapre l'app, anche senza rete.
const orologio = () => { const { v, g } = route(); if (!document.hidden && v === 'giorno' && DB.get(g)?.data === today() && !$('#panel').innerHTML) render(); };
setInterval(orologio, 6e4); document.addEventListener('visibilitychange', orologio);
let st; DB.subs.push(() => { migra(); render(); clearTimeout(st); if (Sync.ready && !Sync.busy && !Sync.error && DB.dirty()) st = setTimeout(() => Sync.run(), 4000); });
(async () => {
  await DB.open(); migra(); Sync.restore();
  if (CONFIG.DEMO && !DB.rec.size) try { DB.set((await (await fetch('viaggi.json')).json()).righe, { undo: false, silent: true }); } catch {}
  const { t, v } = route(), g = t && v === 'programma' && ofT('giorni', t).find(g => g.data === today()); if (g) history.replaceState(null, '', `#${t}`), location.hash = `${t}--giorno--${g.id}`; render(); // in viaggio si apre su oggi
  if (Sync.on && Sync.ready) Sync.run();
  if ('serviceWorker' in navigator && !CONFIG.DEMO) {
    const had = !!navigator.serviceWorker.controller; let done = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').then(r => {
      const see = () => { if (r.waiting && navigator.serviceWorker.controller) { nuova = r.waiting; render(); } };
      see(); r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', see));
      document.addEventListener('visibilitychange', () => document.hidden || r.update().catch(() => {}));
    }).catch(() => {});
  }
})();
