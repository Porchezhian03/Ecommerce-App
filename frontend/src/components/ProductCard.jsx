import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const ProductCard = ({ product }) => {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const { user } = useAuth();
  const isWishlisted = wishlist.some((p) => p._id === product._id);

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`}>
        <img
          src={product.images?.[0]?.url || "https://via.placeholder.com/300"}
          alt={product.name}
        />
        <h3>{product.name}</h3>
      </Link>
      <p className="price">${product.price.toFixed(2)}</p>
      <p className="rating">⭐ {product.ratings.toFixed(1)} ({product.numReviews})</p>
      <div className="card-actions">
        <button
          disabled={!user || product.stock === 0}
          onClick={() => addToCart(product._id, 1)}
        >
          {product.stock === 0 ? "Out of stock" : "Add to cart"}
        </button>
        <button
          disabled={!user}
          className={isWishlisted ? "wishlisted" : ""}
          onClick={() => toggleWishlist(product._id)}
        >
          {isWishlisted ? "♥" : "♡"}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
