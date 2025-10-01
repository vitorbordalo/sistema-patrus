export default function Workflows() {
  return (
    <div className="page">
      <div className="page-header">
        <h2>Workflows</h2>
        <div className="page-actions">
          <button className="btn btn--primary">Novo fluxo</button>
        </div>
      </div>

      <div className="table">
        <div className="table-row table-row--head">
          <div>Nome</div><div>Etapas</div><div>SLA</div><div>Ações</div>
        </div>
        {[
          {name:"Revisão Contratos", steps:3, sla:"48h"},
          {name:"Publicação Políticas", steps:2, sla:"24h"},
        ].map((w)=>(
          <div className="table-row" key={w.name}>
            <div>{w.name}</div>
            <div>{w.steps}</div>
            <div>{w.sla}</div>
            <div><button className="btn btn--ghost">Editar</button></div>
          </div>
        ))}
      </div>
    </div>
  );
}