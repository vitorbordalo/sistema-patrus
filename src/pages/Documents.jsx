import { useEffect, useState } from "react";
import { listDocuments, getPreviewURL, deleteDocument, updateStatus, logAudit } from "../services/db.js";
import DetailsPanel from "../components/DetailsPanel.jsx";

const statuses = ["ALL","Rascunho","Em revisão","Aprovado","Publicado"];
const folders = ["ALL","Financeiro","RH","Contratos","Projetos","Jurídico"];
const orgTypes = ["ALL","Prefeitura","Secretaria"];

export default function Documents() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [folder, setFolder] = useState("ALL");
  const [orgType, setOrgType] = useState("ALL");
  const [orgName, setOrgName] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  async function refresh() {
    setLoading(true);
    const data = await listDocuments({ query, status, folder, orgType, orgName });
    setRows(data);
    setLoading(false);
  }

  useEffect(()=>{ refresh(); /* eslint-disable-next-line */ }, [query, status, folder, orgType, orgName]);

  async function quickOpen(id, name) {
    const url = await getPreviewURL(id);
    if (url) {
      window.open(url, "_blank");
      await logAudit({ user: "vitor", action: "OPEN", target: name });
    }
  }
  async function doDelete(id) {
    if (!confirm("Excluir este documento?")) return;
    const { deleteDocument } = await import("../services/db.js");
    await deleteDocument(id, { user: "vitor" });
    await refresh();
    setOpenId(null);
  }
  async function cycleStatus(r) {
    const order = ["Rascunho","Em revisão","Aprovado","Publicado"];
    const next = order[(order.indexOf(r.status)+1)%order.length];
    await updateStatus(r.id, next, { user: "vitor" });
    await refresh();
  }

  return (
    <div className="page" style={{gridTemplateColumns: openId ? '1fr 360px' : '1fr'}}>
      <div>
        <div className="page-header">
          <h2>Documentos</h2>
          <div className="page-actions">
            <button className="btn" onClick={refresh}>Atualizar</button>
          </div>
        </div>

        <div className="toolbar" style={{flexWrap:'wrap', gap:8}}>
          <select className="select" value={status} onChange={(e)=>setStatus(e.target.value)}>
            {statuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="select" value={folder} onChange={(e)=>setFolder(e.target.value)}>
            {folders.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="select" value={orgType} onChange={(e)=>{ setOrgType(e.target.value); setOrgName("ALL"); }}>
            {orgTypes.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input className="input" placeholder="Nome do órgão (ou ALL)" value={orgName==='ALL'?'':orgName} onChange={(e)=>setOrgName(e.target.value||'ALL')} />
          <input className="input" placeholder="Buscar por nome ou tag" value={query} onChange={(e)=>setQuery(e.target.value)} />
        </div>

        {loading ? (
          <div className="card">Carregando…</div>
        ) : rows.length === 0 ? (
          <div className="card">Nenhum documento encontrado.</div>
        ) : (
          <div className="table">
            <div className="table-row table-row--head">
              <div>Nome</div><div>Status</div><div>Pasta</div><div>Órgão</div>
            </div>
            {rows.map((r)=>(
              <div className="table-row" key={r.id} onClick={()=>setOpenId(r.id)} style={{cursor:'pointer'}}>
                <div>{r.name}</div>
                <div>
                  {r.status}
                  <button className="btn btn--ghost" style={{marginLeft:8}} onClick={(e)=>{e.stopPropagation(); cycleStatus(r);}}>+</button>
                </div>
                <div>{r.folder ?? '-'}</div>
                <div>{(r.orgType||'-') + (r.orgName ? ` • ${r.orgName}` : '')}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {openId && (
        <DetailsPanel
          docId={openId}
          onClose={()=>setOpenId(null)}
          onChanged={refresh}
        />
      )}
    </div>
  );
}