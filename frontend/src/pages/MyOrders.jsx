import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders/myorders").then((res) => setOrders(res.data));
  }, []);

  if (orders.length === 0) return <p className="center-text">You have no orders yet.</p>;

  return (
    <div className="orders-list">
      <h2>My Orders</h2>
      {orders.map((o) => (
        <Link key={o._id} to={`/orders/${o._id}`} className="order-row">
          <span>#{o._id.slice(-8).toUpperCase()}</span>
          <span>{new Date(o.createdAt).toLocaleDateString()}</span>
          <span>${o.totalPrice.toFixed(2)}</span>
          <span className={`status-badge status-${o.orderStatus.replace(/\s/g, "")}`}>
            {o.orderStatus}
          </span>
        </Link>
      ))}
    </div>
  );
};

export default MyOrders;
