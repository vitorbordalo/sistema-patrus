// src/services/db.js
// IndexedDB para documentos, versões e auditoria

const DB_NAME = 'ged_db';
const DB_VERSION = 3;
const DOC_STORE = 'documents';
const VER_STORE = 'versions';
const AUDIT_STORE = 'audits';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      // documentos
      if (!db.objectStoreNames.contains(DOC_STORE)) {
        const docs = db.createObjectStore(DOC_STORE, { keyPath: 'id', autoIncrement: true });
        docs.createIndex('by_name', 'name', { unique: false });
        docs.createIndex('by_status', 'status', { unique: false });
        docs.createIndex('by_folder', 'folder', { unique: false });
        docs.createIndex('by_orgType', 'orgType', { unique: false });
        docs.createIndex('by_orgName', 'orgName', { unique: false });
        docs.createIndex('by_createdAt', 'createdAt', { unique: false });
      }
      // versões
      if (!db.objectStoreNames.contains(VER_STORE)) {
        const ver = db.createObjectStore(VER_STORE, { keyPath: 'id', autoIncrement: true });
        ver.createIndex('by_doc', 'docId', { unique: false });
        ver.createIndex('by_createdAt', 'createdAt', { unique: false });
      }
      // auditoria
      if (!db.objectStoreNames.contains(AUDIT_STORE)) {
        db.createObjectStore(AUDIT_STORE, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(storeNames, mode, fn) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeNames, mode);
    const stores = Array.isArray(storeNames)
      ? storeNames.map(n => t.objectStore(n))
      : [t.objectStore(storeNames)];
    const res = fn(...stores);
    t.oncomplete = () => resolve(res);
    t.onerror = () => reject(t.error);
  });
}

// ===== Auditoria =====
export async function logAudit({ user='vitor', action, target }) {
  const row = { ts: new Date().toISOString(), user, action, target };
  await tx(AUDIT_STORE, 'readwrite', (store) => store.add(row));
  return row;
}
export async function listAudit(limit = 500) {
  return tx(AUDIT_STORE, 'readonly', (store) => new Promise((resolve) => {
    const out = [];
    store.openCursor(null, 'prev').onsuccess = (e) => {
      const c = e.target.result;
      if (c && out.length < limit) { out.push(c.value); c.continue(); }
      else resolve(out);
    };
  }));
}

// ===== Documentos / Versões =====
const STATUS_ORDER = ["Rascunho","Em revisão","Aprovado","Publicado"];

export async function addDocument(fileOrBlob, {
  name = null,
  status='Rascunho',
  tags=[],
  folder=null,
  owner='vitor',
  orgType='Prefeitura', // Prefeitura | Secretaria
  orgName=''
} = {}) {
  const isFile = fileOrBlob && typeof fileOrBlob.name === 'string';
  const fileName = name ?? (isFile ? fileOrBlob.name : `documento-${Date.now()}.txt`);
  const type = isFile ? fileOrBlob.type : (fileOrBlob.type || 'text/plain');
  const size = isFile ? fileOrBlob.size : (fileOrBlob.size ?? new Blob([fileOrBlob]).size);
  const blob = isFile ? fileOrBlob.slice(0, size, type) : new Blob([fileOrBlob], { type });

  const doc = {
    name: fileName, type, size,
    createdAt: Date.now(),
    status, tags, folder, owner,
    orgType, orgName,
    currentVersion: null
  };

  const id = await tx(DOC_STORE, 'readwrite', (store) => store.add(doc));
  const v = {
    docId: id,
    number: 1,
    name: fileName,
    type, size,
    createdAt: Date.now(),
    blob
  };
  const verId = await tx(VER_STORE, 'readwrite', (store) => store.add(v));
  await tx(DOC_STORE, 'readwrite', (store) => new Promise(async (resolve) => {
    const rec = await getDocument(id);
    rec.currentVersion = verId;
    store.put(rec);
    resolve();
  }));
  await logAudit({ user: owner, action: 'UPLOAD', target: fileName });
  return { id, ...doc, currentVersion: verId };
}

export async function listDocuments({ query='', status='ALL', folder='ALL', orgType='ALL', orgName='ALL' } = {}) {
  return tx(DOC_STORE, 'readonly', (store) => new Promise((resolve) => {
    const out = [];
    store.openCursor().onsuccess = (e) => {
      const c = e.target.result;
      if (c) {
        const v = c.value;
        const matchStatus = status === 'ALL' || v.status === status;
        const matchFolder = folder === 'ALL' || (v.folder ?? '') === folder;
        const matchOrgT = orgType === 'ALL' || (v.orgType ?? '') === orgType;
        const matchOrgN = orgName === 'ALL' || (v.orgName ?? '') === orgName;
        const matchQuery =
          !query?.trim() ||
          v.name.toLowerCase().includes(query.toLowerCase()) ||
          (Array.isArray(v.tags) && v.tags.join(' ').toLowerCase().includes(query.toLowerCase()));
        if (matchStatus && matchFolder && matchOrgT && matchOrgN && matchQuery) out.push({ id: v.id, ...v });
        c.continue();
      } else {
        out.sort((a,b)=> b.createdAt - a.createdAt);
        resolve(out);
      }
    };
  }));
}

export async function getDocument(id) {
  return tx(DOC_STORE, 'readonly', (store) => new Promise((resolve) => {
    const req = store.get(Number(id));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  }));
}

export async function updateDocumentMeta(id, patch = {}, user='vitor') {
  await tx(DOC_STORE, 'readwrite', (store) => new Promise(async (resolve) => {
    const rec = await getDocument(id);
    if (!rec) return resolve();
    Object.assign(rec, patch);
    // manter coerência de size/type no título só se trocar current blob via versão
    store.put(rec);
    resolve();
  }));
  await logAudit({ user, action: 'EDIT', target: `id:${id}` });
}

export async function deleteDocument(id, { user='vitor' } = {}) {
  const doc = await getDocument(id);
  await tx([DOC_STORE, VER_STORE], 'readwrite', (docs, vers) => {
    // apaga versões do doc
    return new Promise((resolve) => {
      vers.index('by_doc').openCursor(IDBKeyRange.only(Number(id))).onsuccess = (e) => {
        const c = e.target.result;
        if (c) { vers.delete(c.primaryKey); c.continue(); }
        else resolve();
      };
    }).then(()=> docs.delete(Number(id)));
  });
  await logAudit({ user, action: 'DELETE', target: doc?.name ?? `id:${id}` });
}

export async function addVersion(id, fileOrBlob, user='vitor') {
  const rec = await getDocument(id);
  if (!rec) return;
  const isFile = fileOrBlob && typeof fileOrBlob.name === 'string';
  const type = isFile ? fileOrBlob.type : (fileOrBlob.type || rec.type);
  const size = isFile ? fileOrBlob.size : (fileOrBlob.size ?? new Blob([fileOrBlob]).size);
  const blob = isFile ? fileOrBlob.slice(0, size, type) : new Blob([fileOrBlob], { type });

  const last = await listVersions(id);
  const nextNum = (last[0]?.number ?? 0) + 1;

  const v = { docId: Number(id), number: nextNum, name: rec.name, type, size, createdAt: Date.now(), blob };
  const verId = await tx(VER_STORE, 'readwrite', (store) => store.add(v));
  rec.currentVersion = verId;
  rec.type = type; rec.size = size;
  await tx(DOC_STORE, 'readwrite', (store) => store.put(rec));
  await logAudit({ user, action: 'VERSION_ADD', target: rec.name });
  return verId;
}

export async function listVersions(docId) {
  return tx(VER_STORE, 'readonly', (store) => new Promise((resolve) => {
    const out = [];
    store.index('by_doc').openCursor(IDBKeyRange.only(Number(docId)), 'prev').onsuccess = (e) => {
      const c = e.target.result;
      if (c) { out.push(c.value); c.continue(); }
      else resolve(out);
    };
  }));
}

export async function restoreVersion(docId, verId, user='vitor') {
  const rec = await getDocument(docId);
  if (!rec) return;
  const ver = await tx(VER_STORE, 'readonly', (store) => new Promise((resolve)=> {
    const r = store.get(Number(verId)); r.onsuccess = () => resolve(r.result);
  }));
  if (!ver) return;
  rec.currentVersion = verId;
  rec.type = ver.type; rec.size = ver.size;
  await tx(DOC_STORE, 'readwrite', (store)=> store.put(rec));
  await logAudit({ user, action: 'VERSION_RESTORE', target: rec.name });
}

export async function updateStatus(id, nextStatus, { user='vitor' } = {}) {
  await updateDocumentMeta(id, { status: nextStatus }, user);
  const doc = await getDocument(id);
  await logAudit({ user, action: `STATUS_${nextStatus}`, target: doc?.name ?? `id:${id}` });
}

export async function getPreviewURLByVersion(verId) {
  const ver = await tx(VER_STORE, 'readonly', (store)=> new Promise((resolve)=>{
    const r = store.get(Number(verId)); r.onsuccess = ()=> resolve(r.result);
  }));
  if (!ver?.blob) return null;
  return URL.createObjectURL(ver.blob);
}
export async function getPreviewURL(docId) {
  const rec = await getDocument(docId);
  if (!rec?.currentVersion) return null;
  return getPreviewURLByVersion(rec.currentVersion);
}