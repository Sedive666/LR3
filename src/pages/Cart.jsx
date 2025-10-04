import { useCart } from "../context/CartContext.jsx";

export default function Cart() {
  const { cart, dispatch, totalCents } = useCart();
  return (
    <section>
      <h2>Корзина</h2>
      {!cart.length && <p>Корзина пуста</p>}
      {cart.map((item) => (
        <div key={item.id} className="cart-item">
          <div>
            <div><b>{item.name}</b></div>
            <div>{(item.price_cents/100).toLocaleString("ru-RU",{minimumFractionDigits:2})} ₽ × {item.qty}</div>
          </div>
          <div className="cart-buttons">
            <button onClick={() => dispatch({ type: "decrease", id: item.id })}>–</button>
            <button onClick={() => dispatch({ type: "add", item: { id:item.id, name:item.name, price_cents:item.price_cents } })}>+</button>
            <button onClick={() => dispatch({ type: "delete", id: item.id })}>Удалить</button>
          </div>
        </div>
      ))}
      {cart.length>0 && <div className="cart-total">Итого: {(totalCents/100).toLocaleString("ru-RU",{minimumFractionDigits:2})} ₽</div>}
    </section>
  );
}