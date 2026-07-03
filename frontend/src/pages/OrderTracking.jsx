import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios.js";

const STAGES = ["Processing", "Shipped", "Out for Delivery", "Delivered"];

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then((res) => setOrder(res.data));
  }, [id]);

  if (!order) return <p className="center-text">Loading order...</p>;

  const currentStageIndex = STAGES.indexOf(order.orderStatus);

  return (
    <div className="order-tracking">
      <h2>Order #{order._id.slice(-8).toUpperCase()}</h2>
      <p>Status: <strong>{order.orderStatus}</strong></p>

      {order.orderStatus !== "Cancelled" && (
        <div className="tracker">
          {STAGES.map((stage, i) => (
            <div key={stage} className={`tracker-step ${i <= currentStageIndex ? "done" : ""}`}>
              <div className="dot" />
              <span>{stage}</span>
            </div>
          ))}
        </div>
      )}

      <h3>Items</h3>
      {order.orderItems.map((item) => (
        <div key={item.product} className="cart-item">
          <img src={item.image} alt={item.name} />
          <div className="cart-item-info">
            <h4>{item.name}</h4>
            <p>Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
          </div>
        </div>
      ))}

      <h3>Shipping Address</h3>
      <p>
        {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
        {order.shippingAddress.state} {order.shippingAddress.zip}, {order.shippingAddress.country}
      </p>

      <h3>Total: ${order.totalPrice.toFixed(2)}</h3>
    </div>
  );
};

export default OrderTracking;
