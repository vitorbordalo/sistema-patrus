import { NavLink } from "react-router-dom";
import NavItem from "./NavItem.jsx";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">📄</div>
        <div className="brand-name">GED</div>
      </div>

      <nav className="nav">
        <NavItem to="/app/documents" icon="📚" label="Documentos" />
        <NavItem to="/app/folders"   icon="🗂️" label="Pastas" />
        <NavItem to="/app/upload"    icon="⬆️" label="Upload" />
        <NavItem to="/app/workflows" icon="✅" label="Workflows" />
        <NavItem to="/app/audit"     icon="🕓" label="Auditoria" />
        <NavItem to="/app/users"     icon="👥" label="Usuários" />
        <NavItem to="/app/settings"  icon="⚙️" label="Configurações" />
      </nav>

      <div className="sidebar-footer">
        <a href="https://example.com" target="_blank" rel="noreferrer" className="sidebar-link">
          Ajuda & Docs
        </a>
      </div>
    </aside>
  );
}