import { useState } from "react";
import { apiFetch } from "../api/base";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem("user", JSON.stringify(res.user));
      onLogin?.(res.user);
    } catch (e) {
      setErr(e.message || "Ошибка входа");
    }
  }

  return (
    <section>
      <h2>Войти</h2>
      <form onSubmit={submit} className="auth-form">
        <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required/>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Пароль" required/>
        <button className="btn" type="submit">Войти</button>
        {err && <p className="error-text">{err}</p>}
      </form>
    </section>
  );
}