export default function Folders() {
  return (
    <div className="page">
      <div className="page-header">
        <h2>Pastas</h2>
        <div className="page-actions">
          <button className="btn btn--primary">Nova pasta</button>
        </div>
      </div>

      <div className="grid">
        {["Financeiro","RH","Contratos","Projetos","Jurídico"].map((n) => (
          <div className="card" key={n}>
            <div className="card-title">🗂️ {n}</div>
            <div className="card-sub">42 documentos</div>
            <div className="card-footer">
              <button className="btn btn--ghost">Abrir</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}