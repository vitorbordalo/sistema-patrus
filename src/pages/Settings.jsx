export default function Settings() {
  return (
    <div className="page">
      <div className="page-header">
        <h2>Configurações</h2>
        <div className="page-actions">
          <button className="btn btn--primary">Salvar</button>
        </div>
      </div>

      <div className="grid grid--2">
        <div className="card">
          <div className="card-title">Armazenamento</div>
          <label className="field">
            <span>Endpoint S3</span>
            <input placeholder="https://s3.seudominio" />
          </label>
          <label className="field">
            <span>Bucket</span>
            <input placeholder="ged-bucket" />
          </label>
        </div>

        <div className="card">
          <div className="card-title">Busca & OCR</div>
          <label className="field">
            <span>Idioma OCR</span>
            <select>
              <option>pt-BR</option>
              <option>en</option>
              <option>es</option>
            </select>
          </label>
          <label className="field">
            <span>Indexação automática</span>
            <input type="checkbox" defaultChecked /> Habilitar
          </label>
        </div>
      </div>
    </div>
  );
}