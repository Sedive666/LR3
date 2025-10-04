import { createContext, useContext, useEffect, useReducer } from "react";

const CartContext = createContext();

const initial = (() => {
  try { return JSON.parse(localStorage.getItem("cart") || "[]"); }
  catch { return []; }
})();

function reducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const i = state.findIndex(x => x.id === action.item.id);
      if (i >= 0) return state.map((x, idx) => idx === i ? { ...x, qty: x.qty + 1 } : x);
      return [...state, { ...action.item, qty: 1 }];
    }
    case "DECR":
      return state.map(x => x.id === action.id ? { ...x, qty: Math.max(1, x.qty - 1) } : x);
    case "REMOVE":
      return state.filter(x => x.id !== action.id);
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(reducer, initial);

  // сохраняем корзину в localStorage
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // защитный механизм: если пользователя нет — чистим корзину
  useEffect(() => {
    const hasUser = (() => {
      try { return !!JSON.parse(localStorage.getItem("user") || "null"); }
      catch { return false; }
    })();
    if (!hasUser && cart.length) {
      dispatch({ type: "CLEAR" });
      localStorage.removeItem("cart");
    }

    // если разлогинились в другой вкладке — тоже очищаем
    const onStorage = (e) => {
      if (e.key === "user" && e.newValue === null) {
        dispatch({ type: "CLEAR" });
        localStorage.removeItem("cart");
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // однократно

  const totalCents = cart.reduce((s, i) => s + i.price_cents * i.qty, 0);

  return (
    <CartContext.Provider value={{ cart, dispatch, totalCents }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() { return useContext(CartContext); }