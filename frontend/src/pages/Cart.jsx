import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return <p className="center-text">Your cart is empty. <Link to="/">Continue shopping</Link></p>;
  }

  return (
    <div className="cart-page">
      <h2>Your Cart</h2>
      {cart.map((item) => (
        <div key={item.product._id} className="cart-item">
          <img src={item.product.images?.[0]?.url} alt={item.product.name} />
          <div className="cart-item-info">
            <h4>{item.product.name}</h4>
            <p>${item.product.price.toFixed(2)}</p>
          </div>
          <input
            type="number"
            min="1"
            max={item.product.stock}
            value={item.quantity}
            onChange={(e) => updateQuantity(item.product._id, Number(e.target.value))}
          />
          <p>${(item.product.price * item.quantity).toFixed(2)}</p>
          <button onClick={() => removeFromCart(item.product._id)}>Remove</button>
        </div>
      ))}
      <div className="cart-summary">
        <h3>Total: ${cartTotal.toFixed(2)}</h3>
        <button onClick={() => navigate("/checkout")}>Proceed to Checkout</button>
      </div>
    </div>
  );
};

export default Cart;
