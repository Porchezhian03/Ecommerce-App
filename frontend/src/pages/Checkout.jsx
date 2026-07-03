import React, { useState, useMemo } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useCart } from "../context/CartContext.jsx";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ shippingAddress, cart, cartTotal }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError("");

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
      return;
    }

    if (paymentIntent && paymentIntent.status === "succeeded") {
      const orderItems = cart.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        image: item.product.images?.[0]?.url,
        price: item.product.price,
        quantity: item.quantity,
      }));

      const { data: order } = await api.post("/orders", {
        orderItems,
        shippingAddress,
        paymentInfo: { id: paymentIntent.id, status: paymentIntent.status },
        itemsPrice: cartTotal,
        shippingPrice: 0,
        totalPrice: cartTotal,
      });

      navigate(`/orders/${order._id}`);
    }
    setProcessing(false);
  };

  return (
    <form onSubmit={handlePay} className="checkout-form">
      <PaymentElement />
      {error && <p className="error">{error}</p>}
      <button disabled={!stripe || processing} type="submit">
        {processing ? "Processing..." : `Pay $${cartTotal.toFixed(2)}`}
      </button>
    </form>
  );
};

const Checkout = () => {
  const { cart, cartTotal } = useCart();
  const [address, setAddress] = useState({ street: "", city: "", state: "", zip: "", country: "" });
  const [clientSecret, setClientSecret] = useState(null);

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/payment/create-payment-intent", { amount: cartTotal });
    setClientSecret(data.clientSecret);
  };

  const options = useMemo(() => (clientSecret ? { clientSecret } : null), [clientSecret]);

  if (cart.length === 0) return <p className="center-text">Your cart is empty.</p>;

  return (
    <div className="checkout-page">
      <h2>Checkout</h2>

      {!clientSecret ? (
        <form onSubmit={handleAddressSubmit} className="auth-form">
          <input placeholder="Street" required value={address.street}
            onChange={(e) => setAddress({ ...address, street: e.target.value })} />
          <input placeholder="City" required value={address.city}
            onChange={(e) => setAddress({ ...address, city: e.target.value })} />
          <input placeholder="State" required value={address.state}
            onChange={(e) => setAddress({ ...address, state: e.target.value })} />
          <input placeholder="ZIP code" required value={address.zip}
            onChange={(e) => setAddress({ ...address, zip: e.target.value })} />
          <input placeholder="Country" required value={address.country}
            onChange={(e) => setAddress({ ...address, country: e.target.value })} />
          <button type="submit">Continue to payment</button>
        </form>
      ) : (
        <Elements stripe={stripePromise} options={options}>
          <CheckoutForm shippingAddress={address} cart={cart} cartTotal={cartTotal} />
        </Elements>
      )}
    </div>
  );
};

export default Checkout;
