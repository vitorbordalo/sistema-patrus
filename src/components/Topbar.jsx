import { useAuth } from "../context/AuthContext.jsx";

export default function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <input
        className="search"
        placeholder="Buscar por título, tags ou conteúdo…"
      />
      <div className="topbar-right">
        <span className="user-chip">{user?.name ?? "Usuário"}</span>
        <button className="btn btn--ghost" onClick={logout}>Sair</button>
      </div>
    </header>
  );
}