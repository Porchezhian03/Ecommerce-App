import React, { useState, useEffect } from "react";
import api from "../api/axios.js";

const emptyForm = { name: "", description: "", price: "", category: "", brand: "", stock: "" };

const AdminDashboard = () => {
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const loadStats = () => api.get("/admin/stats").then((res) => setStats(res.data));
  const loadProducts = () => api.get("/products", { params: { limit: 100 } }).then((res) => setProducts(res.data.products));
  const loadOrders = () => api.get("/orders").then((res) => setOrders(res.data));

  useEffect(() => {
    if (tab === "stats") loadStats();
    if (tab === "products") loadProducts();
    if (tab === "orders") loadOrders();
  }, [tab]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    files.forEach((f) => fd.append("images", f));

    if (editingId) {
      await api.put(`/products/${editingId}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
    } else {
      await api.post("/products", fd, { headers: { "Content-Type": "multipart/form-data" } });
    }
    setForm(emptyForm);
    setFiles([]);
    setEditingId(null);
    loadProducts();
  };

  const editProduct = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name, description: p.description, price: p.price,
      category: p.category, brand: p.brand, stock: p.stock,
    });
  };

  const deleteProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    loadProducts();
  };

  const changeOrderStatus = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status });
    loadOrders();
  };

  return (
    <div className="admin-dashboard">
      <h2>Admin Dashboard</h2>
      <div className="admin-tabs">
        <button className={tab === "stats" ? "active" : ""} onClick={() => setTab("stats")}>Stats</button>
        <button className={tab === "products" ? "active" : ""} onClick={() => setTab("products")}>Products</button>
        <button className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}>Orders</button>
      </div>

      {tab === "stats" && stats && (
        <div className="stats-grid">
          <div className="stat-card"><h3>{stats.totalOrders}</h3><p>Orders</p></div>
          <div className="stat-card"><h3>{stats.totalUsers}</h3><p>Users</p></div>
          <div className="stat-card"><h3>{stats.totalProducts}</h3><p>Products</p></div>
          <div className="stat-card"><h3>${stats.totalRevenue.toFixed(2)}</h3><p>Revenue</p></div>
        </div>
      )}

      {tab === "products" && (
        <div>
          <form onSubmit={handleFormSubmit} className="product-form">
            <input placeholder="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <input placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            <input type="number" placeholder="Price" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <input type="number" placeholder="Stock" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            <textarea placeholder="Description" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input type="file" multiple accept="image/*" onChange={(e) => setFiles([...e.target.files])} />
            <button type="submit">{editingId ? "Update product" : "Create product"}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
          </form>

          <table className="admin-table">
            <thead><tr><th>Image</th><th>Name</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td><img src={p.images?.[0]?.url} alt={p.name} width="40" /></td>
                  <td>{p.name}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>{p.stock}</td>
                  <td>
                    <button onClick={() => editProduct(p)}>Edit</button>
                    <button onClick={() => deleteProduct(p._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <table className="admin-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-8).toUpperCase()}</td>
                <td>{o.user?.name}</td>
                <td>${o.totalPrice.toFixed(2)}</td>
                <td>
                  <select value={o.orderStatus} onChange={(e) => changeOrderStatus(o._id, e.target.value)}>
                    {["Processing", "Shipped", "Out for Delivery", "Delivered", "Cancelled"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminDashboard;
