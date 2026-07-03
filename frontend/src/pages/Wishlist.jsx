import React from "react";
import { useCart } from "../context/CartContext.jsx";
import ProductCard from "../components/ProductCard.jsx";

const Wishlist = () => {
  const { wishlist } = useCart();

  if (wishlist.length === 0) return <p className="center-text">Your wishlist is empty.</p>;

  return (
    <div className="home">
      <h2>Your Wishlist</h2>
      <div className="product-grid">
        {wishlist.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
