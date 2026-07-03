import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios.js";
import ProductCard from "../components/ProductCard.jsx";

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const keyword = searchParams.get("keyword") || "";
  const category = searchParams.get("category") || "";

  useEffect(() => {
    api.get("/products/categories/list").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get("/products", { params: { keyword, category, page, limit: 12 } })
      .then((res) => {
        setProducts(res.data.products);
        setTotalPages(res.data.totalPages);
      })
      .finally(() => setLoading(false));
  }, [keyword, category, page]);

  const handleCategory = (cat) => {
    setPage(1);
    const params = {};
    if (keyword) params.keyword = keyword;
    if (cat) params.category = cat;
    setSearchParams(params);
  };

  return (
    <div className="home">
      <div className="category-bar">
        <button className={!category ? "active" : ""} onClick={() => handleCategory("")}>All</button>
        {categories.map((c) => (
          <button key={c} className={category === c ? "active" : ""} onClick={() => handleCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="center-text">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="center-text">No products found.</p>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}

      <div className="pagination">
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>
    </div>
  );
};

export default Home;
