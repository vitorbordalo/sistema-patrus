// src/components/DetailsPanel.jsx
import { useEffect, useState } from "react";
import {
  getDocument, getPreviewURL, listVersions, addVersion, restoreVersion,
  updateDocumentMeta, deleteDocument, updateStatus
} from "../services/db.js";

const canInlineEdit = (type) =>
  type?.startsWith("text/") || type === "application/json" || type === "text/markdown";

function readBlobText(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.readAsText(blob);
  });
}

export default function DetailsPanel({ docId, onClose, onChanged }) {
  const [doc, setDoc] = useState(null);
  const [versions, setVersions] = useState([]);
  const [previewURL, setPreviewURL] = useState(null);
  const [editText, setEditText] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    if (!docId) return;
    const d = await getDocument(docId);
    setDoc(d);
    const v = await listVersions(docId);
    setVersions(v);
    const url = await getPreviewURL(docId);
    setPreviewURL(url);

    // carrega texto para edições inline
    if (canInlineEdit(d?.type)) {
      const curr = v.find(x => x.id === d.currentVersion) || v[0];
      if (curr?.blob) setEditText(await readBlobText(curr.blob));
    } else {
      setEditText("");
    }
  }

  useEffect(()=>{ load(); /* eslint-disable-next-line */ }, [docId]);

  if (!doc) return null;

  async function saveMeta(patch) {
    await updateDocumentMeta(doc.id, patch, "vitor");
    await load();
    onChanged?.();
  }

  async function saveInline() {
    setBusy(true);
    const blob = new Blob([editText], { type: doc.type || "text/plain" });
    await addVersion(doc.id, blob, "vitor");
    setBusy(false);
    await load();
    onChanged?.();
  }

  async function uploadNewVersion(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    await addVersion(doc.id, f, "vitor");
    setBusy(false);
    await load();
    onChanged?.();
  }

  async function doRestore(verId) {
    setBusy(true);
    await restoreVersion(doc.id, verId, "vitor");
    setBusy(false);
    await load();
    onChanged?.();
  }

  async function doDelete() {
    if (!confirm("Excluir documento e todas as versões?")) return;
    await deleteDocument(doc.id, { user: "vitor" });
    onClose?.();
    onChanged?.();
  }

  async function cycleStatus() {
    const order = ["Rascunho","Em revisão","Aprovado","Publicado"];
    const next = order[(order.indexOf(doc.status)+1)%order.length];
    await updateStatus(doc.id, next, { user: "vitor" });
    await load();
    onChanged?.();
  }

  return (
    <aside className="details">
      <div className="details-header">
        <strong>Detalhes</strong>
        <button className="btn btn--ghost" onClick={onClose}>Fechar</button>
      </div>

      <div className="details-block">
        <label className="field">
          <span>Título</span>
          <input value={doc.name} onChange={(e)=>saveMeta({ name: e.target.value })} />
        </label>

        <div className="grid grid--2">
          <label className="field">
            <span>Status</span>
            <div style={{display:'flex', gap:8}}>
              <input value={doc.status} readOnly />
              <button className="btn" onClick={cycleStatus}>Próximo</button>
            </div>
          </label>
          <label className="field">
            <span>Pasta</span>
            <input value={doc.folder ?? ''} onChange={(e)=>saveMeta({ folder: e.target.value || null })} placeholder="Ex.: Financeiro" />
          </label>
        </div>

        <div className="grid grid--2">
          <label className="field">
            <span>Tipo de Órgão</span>
            <select value={doc.orgType ?? 'Prefeitura'} onChange={(e)=>saveMeta({ orgType: e.target.value })}>
              <option>Prefeitura</option>
              <option>Secretaria</option>
            </select>
          </label>
          <label className="field">
            <span>Nome do Órgão</span>
            <input value={doc.orgName ?? ''} onChange={(e)=>saveMeta({ orgName: e.target.value })} placeholder="Ex.: Secretaria de Saúde" />
          </label>
        </div>

        <label className="field">
          <span>Tags (separe por vírgula)</span>
          <input
            value={(doc.tags||[]).join(", ")}
            onChange={(e)=>saveMeta({ tags: e.target.value.split(",").map(s=>s.trim()).filter(Boolean) })}
            placeholder="contrato, 2025, urgência"
          />
        </label>
      </div>

      <div className="details-block">
        <div className="card-title">Preview</div>
        {previewURL && doc.type?.startsWith("image/") && (
          <img src={previewURL} alt="" style={{width:'100%', borderRadius:12}} />
        )}
        {previewURL && doc.type === "application/pdf" && (
          <iframe src={previewURL} title="pdf" style={{width:'100%', height:300, border:'1px solid var(--stroke)', borderRadius:12}}/>
        )}
        {canInlineEdit(doc.type) && (
          <div className="field">
            <span>Editor do documento</span>
            <textarea
              style={{minHeight:200}}
              value={editText}
              onChange={(e)=>setEditText(e.target.value)}
            />
            <div style={{display:'flex', gap:8}}>
              <button className="btn btn--primary" disabled={busy} onClick={saveInline}>{busy?'Salvando…':'Salvar nova versão'}</button>
              <label className="btn">
                Enviar nova versão
                <input type="file" hidden onChange={uploadNewVersion} />
              </label>
              <button className="btn btn--ghost" onClick={()=>window.open(previewURL, "_blank")}>Abrir em nova aba</button>
            </div>
          </div>
        )}
        {!canInlineEdit(doc.type) && (
          <div style={{display:'flex', gap:8}}>
            <label className="btn">
              Enviar nova versão
              <input type="file" hidden onChange={uploadNewVersion} />
            </label>
            <button className="btn btn--ghost" onClick={()=>window.open(previewURL, "_blank")}>Abrir em nova aba</button>
          </div>
        )}
      </div>

      <div className="details-block">
        <div className="card-title">Versões</div>
        <div className="list">
          {versions.map(v=>(
            <div className="list-row" key={v.id} style={{gridTemplateColumns:'1fr 110px 160px'}}>
              <div>v{v.number} • {new Date(v.createdAt).toLocaleString()}</div>
              <div className="muted">{(v.size/1024/1024).toFixed(2)} MB</div>
              <div style={{display:'flex', gap:8}}>
                <button className="btn btn--ghost" onClick={()=>doRestore(v.id)}>Restaurar</button>
                <button className="btn btn--ghost" onClick={async()=>{
                  const url = await getPreviewURLByVersion(v.id);
                  window.open(url, "_blank");
                }}>Abrir</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="details-block">
        <button className="btn" style={{background:'#a11', borderColor:'#822'}} onClick={doDelete}>
          Excluir documento
        </button>
      </div>
    </aside>
  );
}