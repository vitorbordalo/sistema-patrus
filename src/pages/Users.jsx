export default function Users() {
  const users = [
    {name:"Vitor", email:"vitor@empresa.com", role:"Admin"},
    {name:"Laura", email:"laura@empresa.com", role:"Revisor"},
  ];
  return (
    <div className="page">
      <div className="page-header">
        <h2>Usuários & Grupos</h2>
        <div className="page-actions">
          <button className="btn btn--primary">Novo usuário</button>
          <button className="btn">Novo grupo</button>
        </div>
      </div>

      <div className="table">
        <div className="table-row table-row--head">
          <div>Nome</div><div>E-mail</div><div>Papel</div><div>Ações</div>
        </div>
        {users.map((u)=>(
          <div className="table-row" key={u.email}>
            <div>{u.name}</div><div>{u.email}</div><div>{u.role}</div>
            <div><button className="btn btn--ghost">Editar</button></div>
          </div>
        ))}
      </div>
    </div>
  );
}