// Sincronizzazione con un Google Sheet privato creato dal sito stesso (permesso drive.file: vede solo i propri file).
const Sync = {
  token: null, exp: 0, busy: false, error: '', need: false,
  get on() { return !!CONFIG.CLIENT_ID; },
  loadGis() { return this.gis ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => { this.gis = null; no(new Error('Accesso Google non raggiungibile')); }; document.head.append(s); }); },
  // L'accesso di Google dura circa un'ora: si tiene sul dispositivo, cosi' riaprendo il sito non lo richiede.
  restore() { const t = DB.meta.accesso; if (t && Date.now() < t.exp) { this.token = t.token; this.exp = t.exp; } },
  get ready() { return !!this.token && Date.now() < this.exp; },
  async auth() {
    if (this.ready) return;
    await this.loadGis();
    await new Promise((ok, no) => google.accounts.oauth2.initTokenClient({
      client_id: CONFIG.CLIENT_ID, scope: 'https://www.googleapis.com/auth/drive.file', prompt: '', login_hint: DB.meta.email || undefined,
      callback: r => { if (r.error) return no(new Error('Accesso non riuscito')); this.token = r.access_token; this.exp = Date.now() + (r.expires_in - 120) * 1000; DB.setMeta('accesso', { token: this.token, exp: this.exp }).catch(() => {}); ok(); },
      error_callback: () => no(new Error('Accesso Google chiuso o bloccato')),
    }).requestAccessToken());
  },
  async api(url, opt = {}) {
    const r = await fetch(url, { ...opt, headers: { Authorization: 'Bearer ' + this.token, ...(opt.headers || {}) } });
    if (r.status === 401) { this.token = null; DB.setMeta('accesso', null).catch(() => {}); }
    if (!r.ok) throw new Error('Google ha risposto ' + r.status);
    return r;
  },
  json(url, method, body) { return this.api(url, body ? { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } } : {}).then(r => r.json()); },
  S: 'https://sheets.googleapis.com/v4/spreadsheets', D: 'https://www.googleapis.com/drive/v3/files',
  async sheet() {
    const q = encodeURIComponent("appProperties has { key='app' and value='imieiviaggi' } and trashed=false and mimeType='application/vnd.google-apps.spreadsheet'");
    const f = (await this.json(this.D + '?q=' + q + '&orderBy=createdTime&fields=files(id,name)')).files;
    if (f.length) return f[0].id;
    const id = (await this.json(this.D + '?fields=id', 'POST', { name: 'I miei viaggi - dati', mimeType: 'application/vnd.google-apps.spreadsheet', appProperties: { app: 'imieiviaggi' } })).id;
    return id;
  },
  // Cartelle su Drive: "I miei viaggi" con il foglio, e dentro una per viaggio con i voucher. Si riconoscono dall'etichetta, quindi si possono spostare o rinominare.
  async folder(tag, name, parent) {
    const q = encodeURIComponent(`appProperties has { key='cartella' and value='${tag}' } and trashed=false and mimeType='application/vnd.google-apps.folder'`);
    const f = (await this.json(this.D + '?q=' + q + '&orderBy=createdTime&fields=files(id)')).files;
    if (f.length) return f[0].id;
    return (await this.json(this.D + '?fields=id', 'POST', { name, mimeType: 'application/vnd.google-apps.folder', appProperties: { cartella: tag }, ...(parent ? { parents: [parent] } : {}) })).id;
  },
  async tidy(id) {
    if (DB.meta.ordinato === id) return;
    const dir = await this.folder('principale', 'I miei viaggi'), old = (await this.json(`${this.D}/${id}?fields=parents`)).parents || [];
    if (!old.includes(dir)) await this.json(`${this.D}/${id}?addParents=${dir}${old.length ? '&removeParents=' + old.join(',') : ''}&fields=id`, 'PATCH', {});
    await DB.setMeta('ordinato', id);
  },
  async ensureTabs(id) {
    const have = (await this.json(`${this.S}/${id}?fields=sheets.properties(title)`)).sheets.map(s => s.properties.title), miss = Object.keys(TABS).filter(t => !have.includes(t));
    if (miss.length) await this.json(`${this.S}/${id}:batchUpdate`, 'POST', { requests: miss.map(title => ({ addSheet: { properties: { title, gridProperties: { frozenRowCount: 1 } } } })) });
  },
  // Unione campo per campo: b = ultima versione comune, l = qui, r = sul foglio.
  merge(tab, b, l, r, clash) {
    const m = { id: (l || r).id, tab };
    for (const k of TABS[tab]) {
      const lv = l?.[k] || '', rv = r?.[k] || '', bv = b?.[k] || '';
      if (lv === rv || !l) m[k] = rv; else if (!r) m[k] = lv;
      else if (!b && !lv) m[k] = rv; // prima unione: vale il foglio
      else if (b && lv === bv) m[k] = rv; else if (b && rv === bv) m[k] = lv;
      else { m[k] = b ? lv : rv; if (b) clash.push({ id: m.id, campo: k, tenuto: lv, altro: rv, quando: new Date().toISOString() }); } // senza base e' la prima unione di questo dispositivo: vale il foglio e non c'e' nulla da scegliere
    }
    return m;
  },
  async run() {
    if (!this.on || this.busy) return;
    if (!navigator.onLine) { this.error = ''; DB.emit(); return; }
    this.busy = true; this.error = ''; DB.emit();
    try {
      await this.auth();
      if (!DB.meta.email) await this.json('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)').then(r => DB.setMeta('email', r.user?.emailAddress || '')).catch(() => {}); // evita la scelta dell'account
      const id = DB.meta.sheet || await this.sheet(); if (!DB.meta.sheet) { await this.ensureTabs(id); await DB.setMeta('sheet', id); }
      await this.tidy(id).catch(() => {}); // se la cartella non riesce, i dati passano lo stesso
      await this.uploads();
      const names = Object.keys(TABS), snap = new Map([...DB.rec].map(([k, v]) => [k, { ...v }])), clash = [];
      const got = (await this.json(`${this.S}/${id}/values:batchGet?majorDimension=ROWS&` + names.map(n => 'ranges=' + encodeURIComponent(n + '!A1:AZ')).join('&'))).valueRanges;
      const merged = new Map(), data = [], gone = new Set();
      names.forEach((tab, i) => {
        const rows = got[i].values || [], head = [...(rows[0] || [])], n0 = head.length; TABS[tab].forEach(c => head.includes(c) || head.push(c));
        if (head.length !== n0) data.push({ range: tab + '!A1', values: [head] });
        const remote = new Map(); rows.slice(1).forEach((row, j) => { const o = {}; head.forEach((c, x) => o[c] = String(row[x] ?? '')); if (o.id) remote.set(o.id, { o, at: j + 2, row }); });
        let last = Math.max(rows.length, 1);
        for (const k of new Set([...remote.keys(), ...[...snap.values()].filter(x => x.tab === tab).map(x => x.id)])) {
          const l = snap.get(k), rr = remote.get(k), b = DB.base.get(k);
          if (!rr && b && TABS[tab].every(c => (l[c] || '') === (b[c] || ''))) { gone.add(k); continue; } // riga tolta dal foglio
          const m = this.merge(tab, b, l, rr?.o, clash); merged.set(k, m);
          if (!rr || TABS[tab].some(c => (m[c] || '') !== (rr.o[c] || ''))) data.push({ range: `${tab}!A${rr ? rr.at : ++last}`, values: [head.map((c, x) => TABS[tab].includes(c) ? m[c] || '' : rr?.row[x] ?? '')] });
        }
      });
      if (data.length) await this.json(`${this.S}/${id}/values:batchUpdate`, 'POST', { valueInputOption: 'RAW', data });
      const w = [], wb = [];
      for (const [k, m] of merged) { // tiene quello che e' stato scritto mentre la rete lavorava
        const now = DB.rec.get(k), s = snap.get(k), keep = { ...m }; if (now && s) for (const c of TABS[m.tab]) if ((now[c] || '') !== (s[c] || '')) keep[c] = now[c] || '';
        DB.rec.set(k, keep); DB.base.set(k, m); w.push([k, keep]); wb.push([k, m]);
      }
      gone.forEach(k => { DB.rec.delete(k); DB.base.delete(k); w.push([k]); wb.push([k]); });
      await DB.write('rec', w); await DB.write('base', wb);
      if (clash.length) await DB.setMeta('conflitti', [...clash, ...(DB.meta.conflitti || [])].slice(0, 50));
      await this.downloads(); await DB.setMeta('ultima', new Date().toISOString()); this.need = false;
    } catch (e) { this.error = e.message || 'Errore'; if (/404/.test(this.error)) DB.setMeta('sheet', ''); }
    this.busy = false; DB.emit();
  },
  async uploads() {
    for (const a of DB.list('allegati', a => !a.driveId)) {
      const blob = await DB.getBlob(a.id); if (!blob) continue;
      const t = DB.get(a.viaggio), dir = await this.folder(a.viaggio, t?.nome || 'Viaggio', await this.folder('principale', 'I miei viaggi'));
      const f = new FormData(); f.append('metadata', new Blob([JSON.stringify({ name: a.nome, parents: [dir], appProperties: { app: 'imieiviaggi-allegato' } })], { type: 'application/json' })); f.append('file', blob);
      const r = await (await this.api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', body: f })).json();
      DB.set([{ id: a.id, driveId: r.id }], { undo: false, silent: true });
    }
  },
  async downloads() { for (const a of DB.list('allegati', a => a.driveId && !DB.blobs.has(a.id))) await DB.putBlob(a.id, await (await this.api(this.D + '/' + a.driveId + '?alt=media')).blob()); },
};
