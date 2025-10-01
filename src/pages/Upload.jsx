import { useState } from "react";
import { addDocument } from "../services/db.js";

const DEFAULT_FOLDERS = ["Financeiro","RH","Contratos","Projetos","Jurídico"];

export default function Upload() {
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  // metadados
  const [folder, setFolder] = useState("");
  const [orgType, setOrgType] = useState("Prefeitura");
  const [orgName, setOrgName] = useState("");
  const [tags, setTags] = useState("");

  function onPick(e) { setFiles([...e.target.files]); }

  async function doUpload() {
    if (!files.length) return;
    setBusy(true);
    let ok = 0;
    for (const f of files) {
      await addDocument(f, {
        status: "Rascunho",
        tags: tags.split(",").map(s=>s.trim()).filter(Boolean),
        folder: folder || null,
        orgType, orgName
      });
      ok++;
    }
    setBusy(false);
    setFiles([]); setMsg(`${ok} arquivo(s) enviados.`);
    setTimeout(()=>setMsg(""), 2500);
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>Upload</h2>
        <div className="page-actions">
          <button className="btn" disabled={busy || !files.length} onClick={doUpload}>
            {busy ? "Enviando..." : "Enviar selecionados"}
          </button>
        </div>
      </div>

      <div className="grid grid--2">
        <div className="card">
          <div className="card-title">Metadados</div>
          <label className="field">
            <span>Pasta</span>
            <input list="dl-pastas" value={folder} onChange={(e)=>setFolder(e.target.value)} placeholder="Digite ou escolha…" />
            <datalist id="dl-pastas">
              {DEFAULT_FOLDERS.map(f=> <option key={f} value={f}/>)}
            </datalist>
          </label>

          <div className="grid grid--2">
            <label className="field">
              <span>Tipo de Órgão</span>
              <select value={orgType} onChange={(e)=>setOrgType(e.target.value)}>
                <option>Prefeitura</option>
                <option>Secretaria</option>
              </select>
            </label>
            <label className="field">
              <span>Nome do Órgão</span>
              <input value={orgName} onChange={(e)=>setOrgName(e.target.value)} placeholder="Ex.: Secretaria de Obras" />
            </label>
          </div>

          <label className="field">
            <span>Tags (vírgula)</span>
            <input value={tags} onChange={(e)=>setTags(e.target.value)} placeholder="contrato, 2025, urgência" />
          </label>
        </div>

        <div className="card">
          <div className="uploader">
            <input type="file" multiple onChange={onPick} />
            <p>Arraste e solte arquivos aqui ou clique para selecionar.</p>
            {msg && <p className="muted">{msg}</p>}
          </div>

          {files.length > 0 && (
            <div className="list">
              {files.map((f) => (
                <div className="list-row" key={f.name}>
                  <div>{f.name}</div>
                  <div className="muted">{(f.size/1024/1024).toFixed(2)} MB</div>
                  <div className="muted">{f.type || "arquivo"}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}