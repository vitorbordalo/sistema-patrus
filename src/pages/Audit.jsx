import { useEffect, useState } from "react";
import { listAudit } from "../services/db.js";

export default function Audit() {
  const [rows, setRows] = useState([]);

  useEffect(()=>{
    (async ()=>{
      const data = await listAudit(500);
      setRows(data);
    })();
  },[]);

  return (
    <div className="page">
      <div className="page-header">
        <h2>Auditoria</h2>
      </div>
      <div className="table">
        <div className="table-row table-row--head">
          <div>Data/Hora</div><div>Usuário</div><div>Ação</div><div>Alvo</div>
        </div>
        {rows.map((r)=>(
          <div className="table-row" key={r.id}>
            <div>{new Date(r.ts).toLocaleString()}</div>
            <div>{r.user}</div>
            <div>{r.action}</div>
            <div>{r.target}</div>
          </div>
        ))}
      </div>
    </div>
  );
}