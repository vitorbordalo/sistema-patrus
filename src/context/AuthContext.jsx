import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Hidrata do localStorage
  useEffect(() => {
    const raw = localStorage.getItem("ged_user");
    if (raw) setUser(JSON.parse(raw));
  }, []);

  const login = async (email, password) => {
    // TODO: trocar por chamada real de API.
    // Aqui aceitamos qualquer email/senha só para destravar o fluxo.
    const fakeUser = { email, name: email.split("@")[0] || "Usuário" };
    setUser(fakeUser);
    localStorage.setItem("ged_user", JSON.stringify(fakeUser));
    navigate("/app/documents");
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("ged_user");
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}