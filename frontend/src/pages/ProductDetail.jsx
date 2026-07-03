import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const { addToCart } = useCart();
  const { user } = useAuth();

  const loadProduct = () => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data));
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    await api.post(`/products/${id}/reviews`, { rating: reviewRating, comment: reviewComment });
    setReviewComment("");
    loadProduct();
  };

  if (!product) return <p className="center-text">Loading...</p>;

  return (
    <div className="product-detail">
      <div className="detail-images">
        {product.images.map((img) => (
          <img key={img.public_id} src={img.url} alt={product.name} />
        ))}
      </div>
      <div className="detail-info">
        <h2>{product.name}</h2>
        <p className="rating">⭐ {product.ratings.toFixed(1)} ({product.numReviews} reviews)</p>
        <p className="price">${product.price.toFixed(2)}</p>
        <p>{product.description}</p>
        <p>Category: {product.category} | Brand: {product.brand}</p>
        <p>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p>

        <div className="qty-selector">
          <input type="number" min="1" max={product.stock} value={qty}
            onChange={(e) => setQty(Number(e.target.value))} />
          <button disabled={!user || product.stock === 0}
            onClick={() => addToCart(product._id, qty)}>Add to cart</button>
        </div>

        <h3>Reviews</h3>
        {product.reviews.length === 0 && <p>No reviews yet.</p>}
        {product.reviews.map((r, i) => (
          <div key={i} className="review">
            <strong>{r.name}</strong> - ⭐ {r.rating}
            <p>{r.comment}</p>
          </div>
        ))}

        {user && (
          <form onSubmit={submitReview} className="review-form">
            <select value={reviewRating} onChange={(e) => setReviewRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
            </select>
            <textarea placeholder="Write a review..." value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)} required />
            <button type="submit">Submit review</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
