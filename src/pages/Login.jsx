import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-left">
          <h1>Bem-vindo ao Sistema Patrus</h1>
          <p>Gerencie documentos, fluxos de aprovação e auditoria Desenvolvido por PlaysTech</p>
        </div>

        <form className="login-form" onSubmit={submit}>
          <h2>Entrar</h2>
          <label className="field">
            <span>E-mail</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
            />
          </label>

          <label className="field">
            <span>Senha</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          <button className="btn btn--primary" type="submit">Acessar</button>

          <div className="login-meta">
            <a href="#" onClick={(e)=>e.preventDefault()}>Esqueci minha senha</a>
          </div>
        </form>
      </div>
    </div>
  );
}