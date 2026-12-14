// Browser-local journal. Nothing in this module is sent over the network.
(() => {
  'use strict';

  const MB = 1024 ** 2;
  const limits = Object.freeze({ image: 20 * MB, audio: 50 * MB, title: 160, text: 100000 });
  const images = 'image/jpeg,image/png,image/gif,image/webp,image/avif';
  const audio =
    'audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/ogg,audio/mp4,audio/x-m4a,audio/aac,audio/flac,audio/x-flac,audio/webm';
  const messages = {
    storage: '无法使用本机存储，请检查浏览器设置。 / Local storage unavailable.',
    quota: '本机存储空间不足。 / Insufficient storage space.',
    missing: '找不到这条记录。 / Entry not found.',
    empty: '请填写标题、正文或添加照片。 / Add a title, text or photo.',
    length: '标题最多 160 字，正文最多 100000 字。 / Title or text too long.',
    size: '图片上限 20 MB，音乐上限 50 MB。 / Maximum 20 MB per photo or 50 MB per song.',
    media: '请选择支持的图片或音乐文件。 / Choose a supported image or audio file.',
    backup: '备份格式错误或文件不完整。 / Invalid or incomplete backup.',
    read: '无法读取文件，请重新选择。 / File could not be read. Please select it again.',
  };
  const error = (code) => Object.assign(new Error(messages[code]), { code });
  const storageError = (reason) =>
    reason?.code && typeof reason.code === 'string'
      ? reason
      : error(reason?.name === 'QuotaExceededError' ? 'quota' : 'storage');

  // Close each connection on completion. Never report success before commit.
  async function transaction(mode, work) {
    try {
      const db = await new Promise((resolve, reject) => {
        const open = indexedDB.open('stillfolio-journal', 1);
        open.onupgradeneeded = () => open.result.createObjectStore('entries', { keyPath: 'id' });
        open.onerror = () => reject(open.error);
        open.onsuccess = () => resolve(open.result);
      });
      try {
        return await new Promise((resolve, reject) => {
          const tx = db.transaction('entries', mode);
          let result, failure;
          tx.oncomplete = () => resolve(result);
          tx.onabort = () => reject(failure || tx.error);
          // Keep all asynchronous file I/O outside the transaction.
          function run(step) {
            try {
              step();
            } catch (e) {
              failure = e;
              tx.abort();
            }
          }
          run(() =>
            work(
              tx.objectStore('entries'),
              (v) => {
                result = v;
              },
              run,
            ),
          );
        });
      } finally {
        db.close();
      }
    } catch (e) {
      throw storageError(e);
    }
  }

  function access(id, mode, action) {
    return transaction(mode, (store, done, run) => {
      const request = store.get(id);
      request.onsuccess = () => run(() => done(action(request.result, store)));
    });
  }
  const get = (id) => access(id, 'readonly', (entry) => entry || null);
  const remove = (id) =>
    access(id, 'readwrite', (entry, store) => {
      if (entry) store.delete(id);
      return !!entry;
    });
  function list() {
    return transaction('readonly', (store, done) => {
      const request = store.getAll();
      request.onsuccess = () => done(request.result.sort((a, b) => b.updated - a.updated));
    });
  }

  // Detect common signatures too. A renamed HTML/SVG file must not become a preview.
  function detect(a) {
    const str = String.fromCharCode(...a);
    const starts = (s) => str.startsWith(s);
    if (starts('\xff\xd8\xff')) return 'image/jpeg';
    if (starts('\x89PNG\r\n\x1a\n')) return 'image/png';
    if (starts('GIF87a') || starts('GIF89a')) return 'image/gif';
    if (starts('RIFF') && str.slice(8, 12) === 'WEBP') return 'image/webp';
    if (starts('RIFF') && str.slice(8, 12) === 'WAVE') return 'audio/wav';
    if (str.slice(4, 8) === 'ftyp') {
      if (/avif|avis/.test(str.slice(8))) return 'image/avif';
      if (/M4A |mp4[12]|isom/.test(str.slice(8))) return 'audio/mp4';
    }
    if (starts('fLaC')) return 'audio/flac';
    if (starts('OggS')) return 'audio/ogg';
    if (starts('\x1a\x45\xdf\xa3')) return 'audio/webm';
    if (a[0] === 255 && (a[1] & 246) === 240) return 'audio/aac';
    if (starts('ID3') || (a[0] === 255 && (a[1] & 224) === 224)) return 'audio/mpeg';
    throw error('media');
  }

  async function media(blob) {
    if (blob == null) return null;
    if (!(blob instanceof Blob) || blob.size < 12) throw error('media');
    if (blob.size > limits.audio) throw error('size');
    let head;
    try {
      head = await blob.slice(0, 64).arrayBuffer();
    } catch {
      throw error('read');
    }
    const type = detect(new Uint8Array(head));
    const declared = blob.type.split(';')[0];
    const family = type.split('/')[0];
    const allowed = family === 'image' ? images : audio;
    if (declared && !allowed.split(',').includes(declared)) throw error('media');
    if (blob.size > limits[family]) throw error('size');
    // A plain Blob drops the original filename and last-modified time.
    return blob.slice(0, blob.size, type);
  }

  function checked({ id, kind, title, text, blob, favorite, created, updated }) {
    const time = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 8640000000000000;
    if (
      typeof id !== 'string' ||
      !/^[a-f0-9-]{32,36}$/.test(id) ||
      !['note', 'photo', 'music'].includes(kind) ||
      typeof title !== 'string' ||
      typeof text !== 'string' ||
      typeof favorite !== 'boolean' ||
      !time(created) ||
      !time(updated) ||
      updated < created
    )
      throw error('backup');
    if (title.length > limits.title || text.length > limits.text) throw error('length');
    if (!blob && kind !== 'note') throw error('media');
    if (blob && !blob.type.startsWith(kind === 'music' ? 'audio/' : 'image/')) throw error('media');
    if (!title.trim() && !text.trim() && !blob) throw error('empty');
    return { id, kind, title, text, blob, favorite, created, updated };
  }

  async function create({ kind, title = '', text = '', blob = null, favorite = false }) {
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) =>
      v.toString(16).padStart(2, '0'),
    ).join('');
    const created = Date.now();
    const entry = checked({
      id,
      kind,
      title,
      text,
      blob: await media(blob),
      favorite,
      created,
      updated: created,
    });
    return transaction('readwrite', (store, done) => {
      store.add(entry);
      done(entry);
    });
  }

  async function update(id, patch) {
    const blob = patch.blob === undefined ? undefined : await media(patch.blob);
    return access(id, 'readwrite', (old, store) => {
      if (!old) throw error('missing');
      // Merge partial edits against the latest stored value, including other tabs.
      const entry = checked({
        ...old,
        title: patch.title ?? old.title,
        text: patch.text ?? old.text,
        favorite: patch.favorite ?? old.favorite,
        blob: blob === undefined ? old.blob : blob,
        updated: Math.max(old.updated, Date.now()),
      });
      store.put(entry);
      return entry;
    });
  }

  async function estimate() {
    const entries = await list();
    let storage;
    try {
      storage = await navigator.storage.estimate();
    } catch {
      /* optional */
    }
    const bytes = entries.reduce(
      (n, { blob, ...fields }) => n + (blob?.size || 0) + new Blob([JSON.stringify(fields)]).size,
      0,
    );
    return {
      bytes,
      count: entries.length,
      quota: storage?.quota ?? null,
      usage: storage?.usage ?? null,
    };
  }

  // Version 1 is JSON. Keep one entry header or base64 chunk on each line to
  // restore large music collections without making one giant in-memory string.
  const header = '{"format":"stillfolio-journal","version":1,"entries":[';
  const chunk = 3 * 256 * 1024;
  function encode(part) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(error('read'));
      reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
      reader.readAsDataURL(part);
    });
  }
  async function backup() {
    const parts = [header, '\n'];
    for (const { blob, ...entry } of await list()) {
      if (parts.length > 2) parts.push(',\n');
      const metadata = JSON.stringify({
        ...entry,
        blob: blob ? { type: blob.type, size: blob.size } : null,
      });
      parts.push(metadata.slice(0, -1), ',"chunks":[\n');
      for (let i = 0; i < (blob?.size || 0); i += chunk) {
        const data = await encode(blob.slice(i, i + chunk));
        parts.push(new Blob([i ? ',' : '', '"', data, '"\n']));
      }
      parts.push(']}');
    }
    parts.push('\n]}\n');
    return new Blob(parts, { type: 'application/json' });
  }

  async function* lines(file) {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let carry = '';
    for (let i = 0; i < file.size; i += MB) {
      const bytes = await file.slice(i, i + MB).arrayBuffer();
      const rows = (carry + decoder.decode(bytes, { stream: true })).split('\n');
      carry = rows.pop();
      if (carry.length > 2 * MB) throw error('backup');
      for (const row of rows) yield row.trim();
    }
    carry += decoder.decode();
    if (carry.trim()) yield carry.trim();
  }
  async function unpack(file) {
    const rows = lines(file);
    const next = async () => (await rows.next()).value;
    if ((await next()) !== header) throw error('backup');
    const entries = [],
      ids = new Set();
    let row = await next();
    while (row?.endsWith(',"chunks":[')) {
      const entry = JSON.parse(row + ']}');
      if (ids.has(entry.id)) throw error('backup');
      ids.add(entry.id);
      const meta = entry.blob;
      const parts = [];
      if (meta !== null) {
        const maxSize = entry.kind === 'music' ? limits.audio : limits.image;
        if (
          !Number.isInteger(meta.size) ||
          meta.size < 12 ||
          meta.size > maxSize ||
          typeof meta.type !== 'string'
        )
          throw error('backup');
        for (let i = 0; i < meta.size; i += chunk) {
          const line = await next();
          if (i && !line.startsWith(',')) throw error('backup');
          const data = JSON.parse(i ? line.slice(1) : line);
          if (typeof data !== 'string') throw error('backup');
          const raw = atob(data);
          if (raw.length !== Math.min(chunk, meta.size - i)) throw error('backup');
          const bytes = new Uint8Array(raw.length);
          for (let j = 0; j < raw.length; j++) bytes[j] = raw.charCodeAt(j);
          parts.push(new Blob([bytes]));
        }
        entry.blob = await media(new Blob(parts, { type: meta.type }));
        if (entry.blob.type !== meta.type) throw error('backup');
      }
      entries.push(checked(entry));
      const end = await next();
      if (end === ']}') {
        row = await next();
        break;
      }
      if (end !== ']},') throw error('backup');
      row = await next();
      if (!row?.endsWith(',"chunks":[')) throw error('backup');
    }
    if (!entries.length && row === '') row = await next();
    if (row !== ']}' || (await next()) !== undefined) throw error('backup');
    return entries;
  }
  async function restore(file) {
    let entries;
    try {
      entries = await unpack(file);
    } catch {
      throw error('backup');
    }
    // Parse first, then merge in one transaction. Existing IDs always win.
    return transaction('readwrite', (store, done, run) => {
      const result = { added: 0, skipped: 0 };
      done(result);
      for (const entry of entries) {
        const request = store.getKey(entry.id);
        request.onsuccess = () =>
          run(() => {
            if (request.result === undefined) {
              store.add(entry);
              result.added++;
            } else result.skipped++;
          });
      }
    });
  }
  window.Vault = Object.freeze({
    images,
    audio,
    limits,
    create,
    update,
    remove,
    get,
    list,
    backup,
    restore,
    estimate,
  });
})();
