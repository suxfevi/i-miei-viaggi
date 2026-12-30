// Dati sul dispositivo. Ogni riga e' un record piatto di testi: {id, tab, ...campi}.
const TABS = {
  viaggi: ['nome', 'tipo', 'inizio', 'fine', 'luogo', 'persone', 'codice', 'colore', 'note', 'link', 'scenario'],
  giorni: ['viaggio', 'data', 'titolo', 'note'],
  attivita: ['viaggio', 'giorno', 'ora', 'fuso', 'titolo', 'info', 'link', 'transfer', 'spesa', 'costo', 'dire', 'fatto', 'alternativaDi', 'tipoAlternativa', 'quando', 'scelta', 'ordine', 'tipo', 'mezzo', 'da', 'verso', 'luogo', 'portare', 'pot', 'fine', 'prenota', 'entro'],
  prenotazioni: ['viaggio', 'attivita', 'titolo', 'stato', 'persone', 'entro', 'cancella', 'importo', 'valuta', 'pagato', 'spesa', 'carta', 'riferimento', 'contatto', 'link', 'note'],
  contatti: ['viaggio', 'nome', 'ruolo', 'telefono', 'email', 'link', 'note'],
  appunti: ['viaggio', 'tipo', 'testo', 'scadenza', 'dire', 'fatto', 'ordine', 'titolo'],
  allegati: ['viaggio', 'prenotazione', 'nome', 'mime', 'driveId'],
};
for (const t in TABS) TABS[t] = ['id', ...TABS[t], 'eliminato', 'cancellato']; // cancellato: quando|cosa e' stato eliminato, per il cestino

const DB = {
  rec: new Map(), base: new Map(), meta: {}, blobs: new Map(), idb: null, subs: [],
  async open() {
    try {
      this.idb = await new Promise((ok, no) => {
        const r = indexedDB.open('imieiviaggi', 1);
        r.onupgradeneeded = () => ['rec', 'base', 'meta', 'files'].forEach(s => r.result.createObjectStore(s));
        r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
      });
      const all = s => new Promise((ok, no) => { const m = new Map(), q = this.idb.transaction(s).objectStore(s).openCursor(); q.onsuccess = () => { const c = q.result; if (c) { m.set(c.key, c.value); c.continue(); } else ok(m); }; q.onerror = () => no(q.error); });
      this.rec = await all('rec'); this.base = await all('base'); this.meta = Object.fromEntries(await all('meta'));
      const keys = await new Promise((ok, no) => { const q = this.idb.transaction('files').objectStore('files').getAllKeys(); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
      keys.forEach(k => this.blobs.set(k, null));
      navigator.storage?.persist?.().catch(() => {});
    } catch (e) { this.idb = null; this.fail = true; }
  },
  write(store, entries) { // entries: [key, value|undefined]
    if (!this.idb || !entries.length) return Promise.resolve();
    return new Promise((ok, no) => { const t = this.idb.transaction(store, 'readwrite'), s = t.objectStore(store); entries.forEach(([k, v]) => v === undefined ? s.delete(k) : s.put(v, k)); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); })
      .catch(e => { this.fail = true; this.emit(); throw e; });
  },
  setMeta(k, v) { this.meta[k] = v; return this.write('meta', [[k, v]]); },
  async putBlob(id, blob) { this.blobs.set(id, blob); await this.write('files', [[id, blob]]); },
  async getBlob(id) { const b = this.blobs.get(id); if (b || !this.idb) return b; return new Promise(ok => { const q = this.idb.transaction('files').objectStore('files').get(id); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); },
  emit() { this.subs.forEach(f => f()); },
  get(id) { return this.rec.get(id); },
  list(tab, f = () => true) { const o = []; for (const r of this.rec.values()) if (r.tab === tab && r.eliminato !== '1' && f(r)) o.push(r); return o; },
  // patches: [{id, tab?, ...campi}]. Ogni gruppo di modifiche si annulla insieme.
  undoStack: [],
  set(patches, { undo = true, silent = false } = {}) {
    const before = [], out = [];
    for (const p of patches) {
      const old = this.rec.get(p.id), next = { ...(old || {}), ...p };
      for (const k in next) next[k] = next[k] == null ? '' : String(next[k]);
      before.push([p.id, old ? { ...old } : null, next]); this.rec.set(p.id, next); out.push([p.id, next]);
    }
    if (undo) { this.undoStack.push(before); if (this.undoStack.length > 60) this.undoStack.shift(); }
    this.write('rec', out).catch(() => {}); if (!silent) this.emit();
  },
  undo() {
    const b = this.undoStack.pop(); if (!b) return false;
    this.set(b.map(([id, old, next]) => {
      if (!old) return { ...this.rec.get(id), eliminato: '1', cancellato: '-' };
      const back = { id }; for (const k of new Set([...Object.keys(next), ...Object.keys(old)])) if ((old[k] || '') !== (next[k] || '')) back[k] = old[k] || ''; return back; // solo i campi cambiati
    }), { undo: false }); return true;
  },
  dirty() { let n = 0; for (const r of this.rec.values()) { const b = this.base.get(r.id); if (!b ? r.eliminato !== '1' : TABS[r.tab].some(k => (r[k] || '') !== (b[k] || ''))) n++; } return n; },
  uid: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
};
