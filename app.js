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
  giorni: { t: 'Giorno', f: [['titolo', 'Titolo'], ['data', 'Data', 'date'], ['note', 'Note del giorno', 'area']] },
  attivita: { t: 'Attività' }, alternativa: { t: 'Alternativa' },
  prenotazioni: { t: 'Prenotazione', f: [['titolo', 'Cosa'], [['stato', 'Stato', STATI], ['persone', 'Per quante persone', 'number']], [['entro', 'Da fare entro', 'date'], ['cancella', 'Disdetta gratis fino al', 'date']], [['importo', 'Importo'], ['valuta', 'Valuta'], ['pagato', 'Pagata', ['No', 'Acconto', 'Sì']]], [['spesa', 'Chi paga', SPESA], ['carta', 'Carta usata']], ['riferimento', 'Numero di prenotazione'], [['attivita', 'Attività', 'act'], ['contatto', 'Contatto', 'con']], ['link', 'Link a mail o siti (uno per riga, anche "nome | link")', 'area'], ['note', 'Note', 'area']] },
  contatti: { t: 'Contatto', f: [[['nome', 'Nome'], ['ruolo', 'Per cosa']], [['telefono', 'Telefono', 'tel'], ['email', 'Email', 'email']], ['link', 'Link', 'area'], ['note', 'Note', 'area']] },
  appunti: { t: 'Appunto', f: [['testo', 'Testo', 'area'], [['tipo', 'Sezione', ['Da fare', 'Da sapere', 'Da portare']], ['scadenza', 'Entro', 'date']], ['dire', 'Da dire ai pax', ['', 'Da dire', 'Detto']]] },
};
// Ogni tipo di attivita' mostra solo le sue voci.
const TIT = ['titolo', 'Titolo'], ORA = ['ora', 'Ora', 'time'], INFO = ['info', 'Info', 'area'];
const TIPI = {
  Trasferimento: [[ORA, TIT], [['mezzo', 'Mezzo', ['', 'Volo', 'Treno', 'Bus', 'Traghetto', 'Auto', 'Van', 'Taxi', 'A piedi']], ['transfer', 'Durata (ore)', 'ore']], [['da', 'Da'], ['verso', 'A']]],
  Esperienza: [[ORA, TIT], INFO],
  Pasto: [[ORA, TIT], ['luogo', 'Ristorante o posto']],
  Alloggio: [[ORA, TIT], ['luogo', 'Nome e indirizzo']],
  'Tempo libero': [[ORA, TIT]],
  Altro: [[ORA, TIT], INFO],
};
// Voci non proposte: compaiono solo se contengono gia' qualcosa. Per rimetterne una basta aggiungerla al suo tipo.
const EXTRA = [['fuso', 'Fuso orario, se cambia (es. +1)'], ['portare', 'Cosa portare'], ['spesa', 'Chi paga', SPESA], ['link', 'Link (uno per riga, anche "nome | link")', 'area']];
// Un'icona per tipo (disegni Lucide, licenza ISC).
const TICO = { 'Trasferimento': `<path d="M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15" /> <circle cx="18" cy="19" r="3" /> <circle cx="6" cy="5" r="3" />`, 'Esperienza': `<circle cx="12" cy="12" r="10" /> <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />`, 'Pasto': `<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /> <path d="M7 2v20" /> <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7" />`, 'Alloggio': `<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" /> <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" /> <path d="M12 4v6" /> <path d="M2 18h20" />`, 'Tempo libero': `<circle cx="12" cy="12" r="4" /> <path d="M12 2v2" /> <path d="M12 20v2" /> <path d="m4.93 4.93 1.41 1.41" /> <path d="m17.66 17.66 1.41 1.41" /> <path d="M2 12h2" /> <path d="M20 12h2" /> <path d="m6.34 17.66-1.41 1.41" /> <path d="m19.07 4.93-1.41 1.41" />`, 'Altro': `<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z" /> <rect x="3" y="14" width="7" height="7" rx="1" /> <circle cx="17.5" cy="17.5" r="3.5" />` };
const tico = t => TICO[t] ? `<svg class="tico t${Object.keys(TICO).indexOf(t)}" viewBox="0 0 24 24" role="img" aria-label="${t}">${TICO[t]}</svg>` : '';
const TUTTE = [...new Map([...Object.values(TIPI).flat().flatMap(f => Array.isArray(f[0]) ? f : [f]), ...EXTRA].map(f => [f[0], f])).values()];
const campi = r => { const f = TIPI[r.tipo] || (nz(r.titolo) ? [[ORA, TIT]] : []), ha = new Set(f.flatMap(x => Array.isArray(x[0]) ? x.map(y => y[0]) : [x[0]])); // una voce gia' scritta resta visibile anche cambiando tipo
  return [['tipo', 'Che tipo di attività è?', 'tipo'], ...f.slice(0, 1), ...(r.alternativaDi && f.length ? [[['tipoAlternativa', 'Quando vale', ['Maltempo', 'A scelta']], ['quando', 'In che caso']]] : []), ...f.slice(1), ...TUTTE.filter(x => !ha.has(x[0]) && nz(r[x[0]]))]; };
const DOVE = { Esperienza: 'Ritrovo', Pasto: 'Dove', Alloggio: 'Dove' };
const dett = a => [[a.mezzo, [a.da && 'da ' + a.da, a.verso && 'a ' + a.verso].filter(Boolean).join(' ')].filter(Boolean).join(' '), a.luogo && (DOVE[a.tipo] || 'Dove') + ': ' + a.luogo, a.portare && 'Da portare: ' + a.portare].filter(Boolean).map(x => `<p class="kv">${esc(x[0].toUpperCase() + x.slice(1))}</p>`).join('');
// Nel cestino compare solo cio' che e' stato eliminato da se': il resto torna insieme al viaggio, al giorno o all'attivita'.
const cestino = () => { const via = id => id && DB.get(id)?.eliminato === '1'; return [...DB.rec.values()].filter(r => r.eliminato === '1' && r.cancellato !== '-' && (r.cancellato ? r.cancellato.endsWith('|' + r.id) : true) && !via(r.viaggio) && !(r.tab === 'attivita' && via(r.giorno)) && !via(r.alternativaDi) && !via(r.prenotazione)).sort((a, b) => (b.cancellato || '').localeCompare(a.cancellato || '')); };
let bozza = null; // attivita' nuova: entra nel programma solo quando ha un titolo
let mod = ''; // giorno aperto in modifica: di base e' in sola lettura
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
const info = (id, s) => { if (!nz(s)) return ''; const long = s.length > 130 || s.split('\n').length > 2, o = open.has(id); return `<p class="info ${long && !o ? 'cut' : ''}">${esc(s)}</p>${long ? `<button class="more" data-a="open" data-id="${id}">${o ? 'Mostra meno' : 'Leggi tutto'}</button>` : ''}`; };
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
const top_ = (home, up) => `<header class="top"><div class="wrap">${home ? '<b>I miei viaggi</b>' : `<a class="btn small" href="#${up || ''}">‹ ${up ? 'Giorni' : 'Viaggi'}</a><b></b>`}<span class="state">${stateLine()}</span>${Sync.on ? '<button class="btn small" data-a="sync">Aggiorna</button>' : ''}<button class="btn small" data-a="bin" aria-label="Cestino" title="Cestino">${ico('bin')}</button></div>${conf().length ? '<div class="wrap"><button class="btn small" style="margin-bottom:10px" data-a="menu">Modifiche diverse, tocca per scegliere</button></div>' : ''}${nuova ? '<div class="wrap"><button class="btn small" style="margin-bottom:10px;background:#F6C445;color:#0b121c" data-a="version">Nuova versione, tocca per aggiornare</button></div>' : ''}</header>`;

function home() {
  const T = DB.list('viaggi').sort((a, b) => (a.inizio || '9').localeCompare(b.inizio || '9')), fut = T.filter(t => !okD(t.fine) || t.fine >= today()), old = T.filter(t => !fut.includes(t)).reverse();
  const card = t => { const bs = ofT('prenotazioni', t.id).filter(active), k = s => bs.filter(b => (b.stato || 'Da prenotare') === s).length, n = ofT('appunti', t.id).filter(a => a.tipo === 'Da fare' && a.fatto !== '1').length, g = okD(t.inizio) ? gap(t.inizio) : null;
    return `<a class="trip" style="--trip:${esc(t.colore || COL[3])}" href="#${t.id}"><p class="big">${okD(t.inizio) ? fd(t.inizio) + (okD(t.fine) ? ' – ' + fd(t.fine) : '') : 'Date da decidere'}</p><h2>${esc(t.nome || 'Senza nome')}</h2><p>${g > 0 ? `Tra ${g} ${g === 1 ? 'giorno' : 'giorni'}` : g !== null && t.fine >= today() ? 'In corso' : ''}</p><p class="cnt">${k('Da prenotare') ? `<span>${k('Da prenotare')} da prenotare</span>` : ''}${k('In attesa') ? `<span>${k('In attesa')} in attesa</span>` : ''}${k('Prenotata') ? `<span>${k('Prenotata')} prenotate</span>` : ''}${n ? `<span>${n} da fare</span>` : ''}</p></a>`; };
  return top_(1) + `<div class="wrap"><div class="trips">${fut.map(card).join('')}</div><div class="row">${add('Nuovo viaggio', 'viaggi')}</div>${old.length ? `<div class="sh" style="margin-top:28px"><h2>Viaggi passati</h2></div><div class="trips">${old.map(card).join('')}</div>` : ''}</div>`;
}

// Le quattro icone sotto ogni attivita', nell'ordine: Done, Tell pax, costo personale, money pot. Disegni: Lucide (licenza ISC).
const SEGNI = [['fatto', 'Done', `<rect width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path d="m9 14 2 2 4-4" />`], ['dire', 'Tell pax', `<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" /> <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" /> <path d="M8 6v8" />`], ['costo', 'Costo personale', `<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /> <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />`], ['pot', 'Money pot', `<path d="M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z" /> <path d="M16 10h.01" /> <path d="M2 8v1a2 2 0 0 0 2 2h1" />`]];
let imp = null, impT, inR = false; // importo che si sta scrivendo dentro l'icona
// Nella giornata si tocca solo Done, le altre si vedono soltanto; dentro l'attivita' (mod) si cambiano tutte.
const segni = (p, mod) => `<div class="ics">${SEGNI.map(([k, l, d]) => { const v = nz(p[k]), money = k === 'costo' || k === 'pot', svg = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  if (!mod && k !== 'fatto') return `<span class="ic ${k} ${v ? 'on' : ''}" role="img" aria-label="${l}: ${v ? money ? esc(v) : 'sì' : 'no'}" title="${l}">${svg}${!v ? '' : money ? `<b>${esc(v)}</b>` : `<em>${ico('ok')}</em>`}</span>`;
  if (mod && imp?.id === p.id && imp.k === k) return `<span class="ic ${k} on">${svg}<input data-imp value="${esc(imp.v)}" size="5" enterkeyhint="done" aria-label="${l}, importo" placeholder="€"></span>`;
  return `<button class="ic ${k} ${v ? 'on' : ''}" data-a="segno" data-id="${p.id}" data-k2="${k}" aria-label="${l}${money && v ? ' ' + esc(v) : ''}" title="${l}" ${money ? '' : `aria-pressed="${!!v}"`}>${svg}${money && v ? `<b>${esc(v)}</b>` : ''}${!money && v ? `<em>${ico('ok')}</em>` : ''}</button>`; }).join('')}</div>`;
const salvaImp = () => { clearTimeout(impT); if (!imp) return; const { id, k, v } = imp, x = nz(v); imp = null; const n = /^\d+([.,]\d+)?$/.test(x) ? x + ' €' : x; if (bozza?.id === id) bozza[k] = n; else if (n !== nz(DB.get(id)?.[k])) DB.set([{ id, [k]: n }]); segniPan(); };
const segniPan = () => { const c = $('#panel .ics'), r = bozza || DB.get(ed); if (!c || !r) return; inR = true; c.outerHTML = segni(r, true); inR = false; const i = $('[data-imp]'); if (i) { i.focus({ preventScroll: true }); i.setSelectionRange(i.value.length, i.value.length); } };
document.addEventListener('input', e => { if (imp && e.target.dataset.imp !== undefined) imp.v = e.target.value; });
document.addEventListener('focusout', e => { if (!inR && imp && e.target.dataset?.imp !== undefined) { clearTimeout(impT); impT = setTimeout(salvaImp, 300); } });
document.addEventListener('keydown', e => { if (imp && e.key === 'Enter' && e.target.dataset.imp !== undefined) salvaImp(); });
function actHTML(p) {
  const M = mod === p.giorno, a = eff(p), A = alts(p.id), bs = DB.list('prenotazioni', b => b.attivita === a.id && b.stato !== 'Annullata'), isO = open.has('alt' + p.id), rain = a !== p && a.tipoAlternativa === 'Maltempo', nM = A.filter(x => x.tipoAlternativa === 'Maltempo').length, ora = a.ora || p.ora, hold = rain ? DB.list('prenotazioni', b => b.attivita === p.id && ['Prenotata', 'In attesa'].includes(b.stato)) : [];
  const opt = x => `<div class="alt"><div><b>${esc(x.titolo)}</b>${x === p ? '<span class="hint">Attività prevista</span>' : `<span class="hint">${esc(x.quando || x.tipoAlternativa)}</span>${info(x.id, x.info)}<div class="tags">${links(x.link)}${DB.list('prenotazioni', b => b.attivita === x.id).map(bpill).join('')}</div>`}</div><div class="row">${a === x ? '<span class="tag grn">In uso</span>' : !M ? '' : `<button class="btn small" data-a="use" data-id="${p.id}" data-alt="${x === p ? '' : x.id}">Usa</button>`}${x === p || !M ? '' : editB(x.id, x.titolo)}</div></div>`;
  return `<div class="act" data-see="${p.id}"><div class="tm"><time>${esc(ora)}${p.fuso ? `<small>${esc(p.fuso)}</small>` : ''}</time>${tico(a.tipo || p.tipo)}</div><div class="body"><h3><button data-a="${M ? 'edit' : 'see'}" data-id="${p.id}">${esc((a === p || a.tipoAlternativa === 'Maltempo' ? a.titolo : p.titolo + ': ' + a.titolo) || 'Senza titolo')}</button></h3>${rain ? `<span class="tag rain">Piano B: ${esc(a.quando || 'maltempo')}</span>` : ''}${hold.length ? `<p class="warn">Da spostare o disdire: ${hold.map(b => esc(b.titolo) + (okD(b.cancella) ? ' (gratis fino a ' + fd(b.cancella) + ')' : '')).join(', ')}</p>` : ''}${dett(a)}${info(a.id, a === p || rain ? a.info : [a.info, p.info].filter(nz).join('\n\n'))}
<div class="tags">${bs.map(bpill).join('')}${links(a.link)}${(a.spesa || p.spesa) ? `<span class="tag">${esc(a.spesa || p.spesa)}${a !== p && a.costo ? ', ' + esc(a.costo) : ''}</span>` : ''}${p.transfer ? `<span class="tag">${esc(p.transfer)} h${!p.tipo || p.tipo === 'Trasferimento' ? ' di viaggio' : ''}</span>` : ''}</div>
${A.length ? `<button class="more" data-a="open" data-id="alt${p.id}" aria-expanded="${isO}">${isO ? 'Chiudi alternative' : `${A.length} alternativ${A.length > 1 ? 'e' : 'a'}${nM ? ', ' + nM + ' per il maltempo' : ''}`}</button>` : ''}${isO ? `<div class="alts">${[p, ...A].map(opt).join('')}</div>` : ''}</div>${M ? editB(p.id, p.titolo) : '<span class="go" aria-hidden="true">›</span>'}${segni(p)}</div>`;
}
function programma(t) {
  const G = giorniDi(t.id), P = ofT('attivita', t.id).filter(a => !a.alternativaDi), on = P.filter(p => eff(p) !== p && eff(p).tipoAlternativa === 'Maltempo');
  return `<div class="gl">${G.map((g, i) => { const A = P.filter(a => a.giorno === g.id), bs = A.flatMap(p => DB.list('prenotazioni', b => b.attivita === eff(p).id)), n = bs.filter(b => (b.stato || STATI[0]) === STATI[0]).length, w = bs.filter(b => b.stato === 'In attesa').length, r = A.some(p => on.includes(p)); return `<a class="gi ${g.data === today() ? 'now' : ''}" href="#${t.id}--giorno--${g.id}"><span class="gd">${okD(g.data) ? `<b>${D(g.data).getDate()}</b>${fd(g.data, { weekday: 'short' })}` : `<b>${i + 1}</b>`}</span><span class="gt"><small>Giorno ${i + 1}${g.data === today() ? ', oggi' : ''}</small><b>${esc(g.titolo || 'Senza titolo')}</b><span class="tags"><span class="tag">${A.length} attività</span>${n ? `<span class="tag red">${n} da prenotare</span>` : ''}${w ? `<span class="tag amb">${w} in attesa</span>` : ''}${r ? '<span class="tag rain">Piano B</span>' : ''}</span></span><span aria-hidden="true">›</span></a>`; }).join('')}</div><div class="row" style="padding-top:14px">${add('Giorno', 'giorni')}</div>`;
}
const giorniDi = t => ofT('giorni', t).sort((a, b) => (a.data || '9').localeCompare(b.data || '9'));
function giorno(t, id) {
  const G = giorniDi(t.id), i = G.findIndex(g => g.id === id), g = G[i]; if (!g) return programma(t);
  const go = (x, l) => x ? `<a class="btn small" href="#${t.id}--giorno--${x.id}">${l}</a>` : '<span></span>', A = ofT('attivita', t.id).filter(a => !a.alternativaDi && a.giorno === id);
  const M = mod === id;
  return `<nav class="gn" aria-label="Altri giorni">${go(G[i - 1], '‹ Giorno ' + i)}${go(G[i + 1], 'Giorno ' + (i + 2) + ' ›')}</nav>${M ? `<div class="mb" role="status">${ico('edit')}<b>Stai modificando</b><button class="btn small" data-a="mod" data-id="${g.id}">Fatto</button></div>` : ''}<section class="day ${M ? 'mod' : ''}"><div class="dh"><div><p>Giorno ${i + 1}${okD(g.data) ? ', ' + fd(g.data, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}</p><h2>${esc(g.titolo || 'Senza titolo')}</h2></div>${M ? editB(g.id, 'giorno') : ''}${M ? '' : `<button class="btn small" data-a="mod" data-id="${g.id}">Modifica</button>`}</div>${nz(g.note) ? `<div class="dn">${info(g.id, g.note)}</div>` : ''}${A.sort((a, b) => ord({ ...a, ora: eff(a).ora || a.ora }, { ...b, ora: eff(b).ora || b.ora })).map(actHTML).join('') || '<p class="empty">Ancora nessuna attività.</p>'}${M ? `<div class="row" style="padding-top:12px">${add('Attività', 'attivita', { giorno: g.id })}</div>` : ''}</section>`;
}
function prenotazioni(t) {
  const all = ofT('prenotazioni', t.id), O = b => STATI.indexOf(b.stato || STATI[0]), so = (a, b) => O(a) - O(b) || (a.entro || '9').localeCompare(b.entro || '9'), on = all.filter(active).sort(so), off = all.filter(b => !active(b)).sort(so), sum = {};
  on.filter(b => b.stato !== 'Annullata' && num(b.importo)).forEach(b => { const k = b.spesa || 'Da assegnare', v = b.valuta || '€'; (sum[k] ||= {})[v] = (sum[k][v] || 0) + num(b.importo); });
  const card = b => { const c = b.contatto && DB.get(b.contatto), a = b.attivita && DB.get(b.attivita), kv = (l, v) => v ? `<span>${l} <b>${v}</b></span>` : ''; return `<article class="card"><div class="body"><div class="tags"><button class="tag ${cls(b.stato || STATI[0])}" data-a="next" data-id="${b.id}" title="Tocca per cambiare stato">${esc(b.stato || STATI[0])}</button>${okD(b.entro) && !['Prenotata', 'Annullata'].includes(b.stato) ? `<span class="tag ${gap(b.entro) < 8 ? 'red' : ''}">entro ${due(b.entro)}</span>` : ''}</div><h3>${esc(b.titolo)}</h3><p class="kv row">${[kv('Per', b.persone && esc(b.persone) + (b.persone === '1' ? ' persona' : ' persone')), kv('Totale', b.importo && esc(b.importo) + ' ' + esc(b.valuta || '€')), kv('Pagata:', b.importo || b.pagato ? esc(b.pagato || 'No') : ''), kv('', esc(b.spesa)), kv('Carta', esc(b.carta)), kv('N.', esc(b.riferimento)), kv('Gratis fino a', okD(b.cancella) && fd(b.cancella)), kv('Contatto', c && c.eliminato !== '1' && esc(c.nome)), kv('Nel programma:', a && a.eliminato !== '1' && esc((a.ora ? a.ora + ' ' : '') + a.titolo))].join('')}</p>${info(b.id, b.note)}<div class="tags">${links(b.link)}${DB.list('allegati', x => x.prenotazione === b.id).map(x => `<button class="lk" data-a="file" data-id="${x.id}">${ico('file')}${esc(x.nome)}</button>`).join('')}</div></div>${editB(b.id, b.titolo)}</article>`; };
  return `<div class="sh"><h2>Prenotazioni</h2>${add('Prenotazione', 'prenotazioni')}</div>${Object.keys(sum).length ? `<p class="tot">Totali inseriti: ${Object.entries(sum).map(([k, v]) => `${esc(k)} <b>${Object.entries(v).map(([c, n]) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + esc(c)).join(' + ')}</b>`).join(', ')}</p>` : ''}<div class="cards">${on.map(card).join('') || '<p class="empty">Ancora nessuna prenotazione.</p>'}</div>${off.length ? `<div class="sh" style="margin-top:28px"><h2>Di un piano non in uso</h2></div><div class="cards">${off.map(card).join('')}</div>` : ''}`;
}
const chk = (r, on, act, txt, sub) => `<div class="chk ${on ? 'done' : ''}"><button class="ico" role="checkbox" aria-checked="${on}" aria-label="${esc(txt)}" data-a="${act}" data-id="${r.id}"><span class="box">${on ? ico('ok') : ''}</span></button><p>${esc(txt)}${sub ? `<small>${sub}</small>` : ''}</p>${editB(r.id, 'voce')}</div>`;
const tells = t => [...ofT('appunti', t).filter(a => a.dire), ...ofT('attivita', t).filter(a => a.dire && !a.alternativaDi).sort((a, b) => (DB.get(a.giorno)?.data || '').localeCompare(DB.get(b.giorno)?.data || '') || ord(a, b))];
const tellT = r => r.tab === 'appunti' ? r.testo : eff(r).titolo;
function dafare(t) {
  const A = ofT('appunti', t.id).sort((a, b) => (a.fatto === '1') - (b.fatto === '1') || (a.scadenza || '9').localeCompare(b.scadenza || '9') || num(a.ordine) - num(b.ordine)), T = tells(t.id).sort((a, b) => (a.dire === 'Detto') - (b.dire === 'Detto'));
  const sec = (k, h) => `<section class="sec"><div class="sh"><h2>${h}</h2>${add('Aggiungi', 'appunti', { tipo: k })}</div>${A.filter(a => a.tipo === k).map(a => chk(a, a.fatto === '1', 'done', a.testo, okD(a.scadenza) ? 'entro ' + due(a.scadenza) : '')).join('') || '<p class="empty">Niente qui.</p>'}</section>`;
  return `<div class="cols"><div>${sec('Da fare', 'Da fare')}<section class="sec"><div class="sh"><h2>Da dire ai pax</h2>${T.some(r => r.dire !== 'Detto') ? '<button class="btn small" data-a="copy">Copia per WhatsApp</button>' : ''}</div>${T.map(r => chk(r, r.dire === 'Detto', 'tell', tellT(r), r.tab === 'attivita' ? esc(fd(DB.get(r.giorno)?.data) + ' ' + (r.ora || '')) : '')).join('') || '<p class="empty">Accendi il megafono dentro un\'attività, o segna "Da dire" su un appunto, e lo ritrovi qui.</p>'}</section></div><div>${sec('Da portare', 'Da portare')}${sec('Da sapere', 'Da sapere')}</div></div>`;
}
const contatti = t => `<div class="sh"><h2>Contatti</h2>${add('Contatto', 'contatti')}</div><div class="cards">${ofT('contatti', t.id).sort((a, b) => a.nome.localeCompare(b.nome)).map(c => `<article class="card"><div class="body"><h3>${esc(c.nome)}</h3>${c.ruolo ? `<p class="kv">${esc(c.ruolo)}</p>` : ''}<div class="tags">${nz(c.telefono) ? `<a class="lk" href="tel:${esc(c.telefono.replace(/[^+\d]/g, ''))}">${ico('tel')}${esc(c.telefono)}</a>` : ''}${nz(c.email) ? `<a class="lk" href="mailto:${esc(c.email)}">${ico('mail')}${esc(c.email)}</a>` : ''}${links(c.link)}</div>${info(c.id, c.note)}</div>${editB(c.id, c.nome)}</article>`).join('') || '<p class="empty">Ancora nessun contatto.</p>'}</div>`;

function render() {
  const { t, v, g } = route(); let h;
  if (!t) h = home(); else {
    const T = DB.get(t), nb = ofT('prenotazioni', t).filter(b => active(b) && (b.stato || STATI[0]) === STATI[0]).length, nf = ofT('appunti', t).filter(a => a.tipo === 'Da fare' && a.fatto !== '1').length, V = { programma, prenotazioni, dafare, contatti }, inG = v === 'giorno' && DB.get(g)?.eliminato !== '1' && DB.get(g)?.viaggio === t;
    h = `<div style="--trip:${esc(T.colore || COL[3])}">${top_(0, inG && t)}${inG ? `<div class="hero mini"><div class="wrap"><p>${esc(T.nome)}</p></div></div>` : `<div class="hero"><div class="wrap"><h1>${esc(T.nome)}</h1><p>${okD(T.inizio) ? fd(T.inizio) + (okD(T.fine) ? ' – ' + fd(T.fine) : '') : 'Date da decidere'}</p><div class="row"><button class="btn small ghost" data-a="edit" data-id="${t}">Modifica viaggio</button></div></div></div>`}<nav class="tabs"><div class="wrap">${[['programma', 'Programma'], ['prenotazioni', 'Prenotazioni', nb], ['dafare', 'Da fare', nf], ['contatti', 'Contatti']].map(([k, l, n]) => `<a href="#${t}--${k}" class="${(v === k || (k === 'programma' && v === 'giorno')) ? 'on' : ''}" ${(v === k || (k === 'programma' && v === 'giorno')) ? 'aria-current="page"' : ''}>${l}${n ? ` <span class="n">${n}</span>` : ''}</a>`).join('')}</div></nav><main class="wrap">${inG ? giorno(T, g) : (V[v] || programma)(T)}</main></div>`;
  }
  inR = true; $('#app').innerHTML = h; inR = false;
}

function editor(id) {
  if (bozza?.id !== id) bozza = null;
  const r = bozza || DB.get(id); if (!r) return; ed = id; back ||= document.activeElement;
  const k = r.tab === 'attivita' && r.alternativaDi ? 'alternativa' : r.tab, F = FORM[k], t = r.viaggio, voci = r.tab === 'attivita' ? campi(r) : F.f, vuota = r.tab === 'attivita' && voci.length === 1;
  const one = ([key, l, ty]) => { const v = r[key] || ''; let c;
    if (Array.isArray(ty)) c = `<select data-k="${key}">${[...new Set([...ty, v])].map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o || '–')}</option>`).join('')}</select>`;
    else if (ty === 'area') c = `<textarea data-k="${key}">${esc(v)}</textarea>`;
    else if (ty === 'color') return `<fieldset class="f sw"><legend>${l}</legend><div>${COLN.map((n, i) => `<label style="--c:${COL[i]}" title="${n}"><input type="radio" name="colore" data-k="${key}" value="${COL[i]}" aria-label="${n}" ${COL[i] === v ? 'checked' : ''}><span>${ico('ok')}</span></label>`).join('')}</div></fieldset>`;
    else if (ty === 'tipo') return `<fieldset class="f ti"><legend>${l}</legend><div>${Object.keys(TIPI).map(n => `<label><input type="radio" name="tipo" data-k="tipo" value="${n}" ${n === v ? 'checked' : ''}><span>${tico(n).replace(/role=.*?>/, 'aria-hidden="true">')}${n}</span></label>`).join('')}</div></fieldset>`;
    else if (ty === 'act') c = `<select data-k="${key}"><option value="">–</option>${ofT('attivita', t).sort((a, b) => (DB.get(a.giorno)?.data || '').localeCompare(DB.get(b.giorno)?.data || '') || ord(a, b)).map(a => `<option value="${a.id}" ${a.id === v ? 'selected' : ''}>${esc(fd(DB.get(a.giorno)?.data, { weekday: 'short', day: 'numeric' }) + ' ' + a.ora + ' ' + a.titolo + (a.alternativaDi ? ' (alternativa)' : ''))}</option>`).join('')}</select>`;
    else if (ty === 'con') c = `<select data-k="${key}"><option value="">–</option>${ofT('contatti', t).map(a => `<option value="${a.id}" ${a.id === v ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</select>`;
    else if (ty === 'ore') c = `<input data-k="${key}" inputmode="decimal" placeholder="es. 1,5" value="${esc(v)}">`;
    else c = `<input data-k="${key}" type="${ty || 'text'}" ${ty === 'number' ? 'min="0"' : ''} value="${esc(v)}">`;
    return `<label class="f">${l}${c}</label>`; };
  let x = '';
  if (k === 'prenotazioni') x = `<h3>Voucher e biglietti</h3><p class="hint">${Sync.on ? 'Il file si salva sul tuo Drive e su ogni dispositivo, così lo apri anche senza rete.' : 'Il file si salva su questo dispositivo, così lo apri anche senza rete.'}</p>${DB.list('allegati', a => a.prenotazione === id).map(a => `<div class="row"><button class="lk" data-a="file" data-id="${a.id}">${ico('file')}${esc(a.nome)}</button><button class="btn small del" data-a="del" data-id="${a.id}">Togli</button></div>`).join('')}<label class="f">Aggiungi file<input type="file" id="up"></label>`;
  if (vuota || bozza) x = '';
  $('#panel').innerHTML = `<div class="pn" role="dialog" aria-modal="true" aria-label="${F.t}"><div class="ph"><h2>${bozza ? 'Nuova attività' : F.t}</h2>${bozza ? '<div class="row"><button class="btn" data-a="scarta">Annulla</button><button class="btn main" data-a="salva">Salva</button></div>' : '<button class="btn main" data-a="close">Fatto</button>'}</div>${voci.map(f => Array.isArray(f[0]) ? `<div class="two${f[0][0] === 'ora' ? ' ot' : f.length > 2 ? ' tre' : ''}">${f.map(one).join('')}</div>` : one(f)).join('')}${r.tab === 'attivita' && !vuota ? segni(r, true) : ''}${x}${bozza ? '' : `<button class="btn del" data-a="del" data-id="${id}">Elimina</button>`}</div>`;
  $('#panel .btn.main').focus({ preventScroll: true });
}
const close = () => { salvaImp(); flush(); if (bozza) { const b = bozza; bozza = null; if (nz(b.titolo)) DB.set([b]); } $('#panel').innerHTML = ''; ed = null; back?.isConnected && back.focus(); back = null; };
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
  segno(d) {
    salvaImp(); const r = bozza?.id === d.id ? bozza : DB.get(d.id), k = d.k2;
    if (k === 'costo' || k === 'pot') imp = { id: r.id, k, v: nz(r[k]).replace(/ €$/, '') };
    else { const v = nz(r[k]) ? '' : k === 'fatto' ? '1' : 'Da dire'; if (r === bozza) r[k] = v; else DB.set([{ id: r.id, [k]: v }]); }
    segniPan(); if (!imp) $(`#panel .ic.${k}`)?.focus({ preventScroll: true });
  },
  mod(d) { mod = mod === d.id ? '' : d.id; render(); $('[data-a=mod]')?.focus({ preventScroll: true }); },
  see(d) { // scheda in sola lettura
    flush(); const r = DB.get(d.id); if (!r) return; ed = null; back ||= document.activeElement;
    const act = r.tab === 'attivita', F = (act ? campi(r).slice(1) : FORM[r.tab].f).flatMap(f => Array.isArray(f[0]) ? f : [f]).filter(f => !['titolo', 'info', 'link', 'note'].includes(f[0]) && nz(r[f[0]]) && !(f[0] === 'valuta' && !nz(r.importo)));
    if (act) F.push(...[['fatto', 'Done'], ['dire', 'Tell pax'], ['costo', 'Costo personale'], ['pot', 'Money pot']].filter(f => nz(r[f[0]])));
    const val = ([k, , ty]) => ty === 'date' ? fd(r[k]) : k === 'fatto' ? 'Sì' : k === 'importo' ? r[k] + ' ' + (r.valuta || '€') : ['act', 'con'].includes(ty) ? DB.get(r[k])?.titolo || DB.get(r[k])?.nome : r[k], A = act ? alts(r.id) : [], p = act && r.alternativaDi ? DB.get(r.alternativaDi) : r, B = act ? DB.list('prenotazioni', b => b.attivita === r.id) : [], K = DB.list('allegati', x => x.prenotazione === r.id);
    $('#panel').innerHTML = `<div class="pn see" role="dialog" aria-modal="true" aria-label="${esc(r.titolo)}"><div class="ph"><h2>${act ? tico(r.tipo).replace(/role=.*?>/, 'aria-hidden="true">') + esc(r.alternativaDi ? 'Alternativa' : r.tipo || 'Attività') : 'Prenotazione'}</h2><div class="row"><button class="btn" data-a="edit" data-id="${r.id}">Modifica</button><button class="btn main" data-a="close">Chiudi</button></div></div><h3 class="tt">${esc(r.titolo || 'Senza titolo')}</h3>${act && r.alternativaDi && p?.scelta === r.id ? '<div class="tags"><span class="tag grn">In uso</span></div>' : ''}${F.length ? `<dl>${F.filter(f => f[0] !== 'valuta').map(f => `<div><dt>${f[1].replace(/ \(es\..*|, se cambia.*/, '')}</dt><dd>${esc(val(f))}</dd></div>`).join('')}</dl>` : ''}${nz(r.info || r.note) ? `<p class="info">${esc(r.info || r.note)}</p>` : ''}${nz(r.link) || K.length ? `<div class="tags">${links(r.link)}${K.map(x => `<button class="lk" data-a="file" data-id="${x.id}">${ico('file')}${esc(x.nome)}</button>`).join('')}</div>` : ''}${B.length ? `<h3>Prenotazioni</h3><div class="tags">${B.map(bpill).join('')}</div>` : ''}${A.length ? `<h3>Alternative</h3>${A.map(a => `<button class="btn" data-a="see" data-id="${a.id}">${esc(a.titolo || 'Senza titolo')} (${esc(r.scelta === a.id ? 'in uso' : a.quando || a.tipoAlternativa)})</button>`).join('')}` : ''}</div>`;
    $('#panel .btn.main').focus({ preventScroll: true });
  },
  scarta() { bozza = null; close(); },
  salva() { if (nz(bozza?.titolo)) return close(); $('#manca')?.remove(); const c = $('#panel [data-k=titolo]'); (c?.closest('.f') || $('#panel .ti')).insertAdjacentHTML('afterend', `<p id="manca" class="warn" role="alert">${c ? 'Scrivi un titolo per salvare.' : 'Scegli il tipo e scrivi un titolo per salvare.'}</p>`); c?.focus(); },
  edit(d) { flush(); editor(d.id); },
  close,
  open(d) { open.has(d.id) ? open.delete(d.id) : open.add(d.id); render(); },
  add(d) { flush(); const x = JSON.parse(d.x), id = DB.uid(), t = route().t, r = { id, tab: d.tab, viaggio: t, ...x }; if (d.tab === 'viaggi') Object.assign(r, { viaggio: undefined, colore: COL[DB.list('viaggi').length % COL.length] }); if (d.tab === 'prenotazioni') Object.assign(r, { stato: STATI[0], valuta: '€', pagato: 'No' }); if (d.tab === 'giorni') { const l = ofT('giorni', t).map(g => g.data).filter(okD).sort().pop(); if (l) { const n = D(l); n.setDate(n.getDate() + 1); r.data = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; } else r.data = DB.get(t).inizio; } if (['attivita', 'appunti'].includes(d.tab)) r.ordine = Date.now(); if (d.tab === 'attivita') { bozza = r; editor(id); $('#panel [data-k]')?.focus(); return; } delete r[r.viaggio === undefined ? 'viaggio' : '']; DB.set([r]); editor(id); $('#panel [data-k]')?.focus(); },
  del(d, el) { flush(); if (DB.get(d.id).tab === 'viaggi' && !d.ok) { el.outerHTML = `<div class="ask" role="alertdialog" aria-label="Conferma eliminazione"><b>Eliminare "${esc(DB.get(d.id).nome || 'questo viaggio')}"?</b><p>Spariscono anche il programma, le prenotazioni, le cose da fare e i contatti.</p><div class="row"><button class="btn" data-a="edit" data-id="${d.id}">No, tienilo</button><button class="btn no" data-a="del" data-id="${d.id}" data-ok="1">Sì, elimina</button></div></div>`; const k = $('.ask'); k.scrollIntoView({ block: 'nearest' }); k.querySelector('.btn').focus(); return; } const r = DB.get(d.id), kids = [...DB.rec.values()].filter(x => x.eliminato !== '1' && (r.tab === 'viaggi' ? x.viaggio === r.id : r.tab === 'giorni' ? x.giorno === r.id : r.tab === 'attivita' ? x.alternativaDi === r.id : x.prenotazione === r.id)); const via = new Date().toISOString() + '|' + r.id; DB.set([r, ...kids].map(x => ({ id: x.id, eliminato: '1', cancellato: via }))); r.tab === 'allegati' ? editor(ed) : close(); if (r.tab === 'viaggi') location.hash = ''; toast('Eliminato', true); },
  undo() { flush(); if (DB.undo()) toast('Modifica annullata'); if (ed) DB.get(ed)?.eliminato === '1' ? close() : editor(ed); },
  use(d) { DB.set([{ id: d.id, scelta: d.alt }]); toast(d.alt ? 'Alternativa in uso' : 'Attività prevista di nuovo in uso', true); },
  next(d) { const b = DB.get(d.id), i = STATI.indexOf(b.stato || STATI[0]); DB.set([{ id: b.id, stato: STATI[(i + 1) % 3] }]); toast(DB.get(b.id).stato, true); },
  done(d) { flush(); DB.set([{ id: d.id, fatto: DB.get(d.id).fatto === '1' ? '' : '1' }]); },
  tell(d) { DB.set([{ id: d.id, dire: DB.get(d.id).dire === 'Detto' ? 'Da dire' : 'Detto' }]); },
  async copy() { const s = tells(route().t).filter(r => r.dire !== 'Detto').map(r => '• ' + (r.tab === 'attivita' ? fd(DB.get(r.giorno)?.data) + ' ' + (r.ora || '') + ': ' : '') + tellT(r)).join('\n'); try { await navigator.clipboard.writeText(s); toast('Testo copiato'); } catch { toast('Copia non riuscita'); } },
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
document.addEventListener('click', e => { const c = e.target.closest('[data-see]'); if (c && !e.target.closest('a,button,.ics') && !String(getSelection())) DO[mod ? 'edit' : 'see']({ id: c.dataset.see }); });
let last = ''; addEventListener('hashchange', () => { salvaImp(); if (location.hash !== last) mod = ''; close(); render(); if (location.hash !== last) scrollTo(0, 0); last = location.hash; });
addEventListener('online', () => { render(); Sync.ready && Sync.run(); }); addEventListener('offline', render); addEventListener('pagehide', () => { salvaImp(); flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { salvaImp(); flush(); } else if (Sync.ready) Sync.run(); });
let st; DB.subs.push(() => { render(); clearTimeout(st); if (Sync.ready && !Sync.busy && !Sync.error && DB.dirty()) st = setTimeout(() => Sync.run(), 4000); });
(async () => {
  await DB.open(); Sync.restore();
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
