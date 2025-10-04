import { useEffect, useState } from "react";
import { NavLink, Routes, Route, useNavigate } from "react-router-dom";
import Catalog from "./pages/Catalog.jsx";
import Cart from "./pages/Cart.jsx";
import Login from "./pages/Login.jsx";
import { useCart } from "./context/CartContext.jsx";
import "./App.css";

export default function App() {
  // user из localStorage
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  });

  // тема: 'dark' | 'light'
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

  const { dispatch } = useCart();     // для очистки корзины при выходе
  const nav = useNavigate();

  // применяем тему к body (в CSS ожидается `body.light`)
  useEffect(() => {
    if (theme === "light") {
      document.body.classList.add("light");
    } else {
      document.body.classList.remove("light");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  function logout() {
    localStorage.removeItem("user");
    setUser(null);
    dispatch({ type: "CLEAR" });
    localStorage.removeItem("cart");
    nav("/");
  }

  return (
    <>
      <header className="topbar">
        <div className="brand">ZADROT</div>

        <nav className="menu">
          <NavLink to="/" end>Товары</NavLink>
          <NavLink to="/cart">Корзина</NavLink>
        </nav>

        <div className="authbox">
          <button
            className="btn small"
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          >
            {theme === "dark" ? "🌞" : "🌙"}
          </button>

          {user ? (
            <>
              <span className="user-email">{user.email}</span>
              <button className="btn small" onClick={logout}>Выйти</button>
            </>
          ) : (
            <NavLink to="/login" className="btn small">Войти</NavLink>
          )}
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/login"
            element={
              <Login
                onLogin={(u) => {
                  localStorage.setItem("user", JSON.stringify(u));
                  setUser(u);
                  nav("/");
                }}
              />
            }
          />
        </Routes>
      </main>
    </>
  );
}