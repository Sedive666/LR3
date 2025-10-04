import { useEffect, useState } from "react";
import { apiFetch } from "../api/base";
import { useCart } from "../context/CartContext.jsx";

const ph = (name) =>
  'https://via.placeholder.com/640x360.png?text=${encodeURIComponent(name)}';

export default function Catalog() {
  const { cart = [], dispatch } = useCart();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const isAuthed = (() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem("user") || "null"));
    } catch {
      return false;
    }
  })();

  const qtyInCart = (id) => cart.find((x) => x.id === id)?.qty || 0;
  const addOne = (g) =>
    dispatch({
      type: "ADD",
      item: { id: g.id, name: g.name, price_cents: g.price_cents },
    });

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const data = await apiFetch("/services");
        if (!cancel) setItems(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancel) setErr(e?.message || "Не удалось загрузить каталог");
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  if (loading) return <p className="loading-text">Загрузка каталога…</p>;
  if (err) return <p className="error-text">Ошибка: {err}</p>;

  return (
    <section>
      <h2>Каталог игр</h2>

      <div className="catalog-list">
        {items.map((g) => {
          const raw = (g.image_url ?? g.imageUrl ?? "").toString().trim();
          const img = raw || ph(g.name);
          const price = (g.price_cents / 100).toLocaleString("ru-RU", {
            minimumFractionDigits: 2,
          });
          const qty = qtyInCart(g.id);

          return (
            <div key={g.id} className="game-card">
              <img
                className="game-thumb"
                src={img}
                alt={g.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={(e) => (e.currentTarget.src = ph(g.name))}
              />

              <div className="game-title">{g.name}</div>
              <p className="text-muted" style={{ minHeight: 36, margin: "4px 0 8px" }}>
                {g.description}
              </p>

              <div className="price">{price} ₽</div>

              <button
                className="btn"
                disabled={!isAuthed}
                title={!isAuthed ? "Войдите, чтобы добавить в корзину" : ""}
                onClick={() => isAuthed && addOne(g)}
              >
                В корзину
              </button>

              {qty > 0 && <div className="in-cart">В корзине: {qty} шт.</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}