import { NavLink } from "react-router-dom";

export default function NavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        "nav-item" + (isActive ? " nav-item--active" : "")
      }
    >
      <span className="nav-item__icon">{icon}</span>
      <span className="nav-item__label">{label}</span>
    </NavLink>
  );
}