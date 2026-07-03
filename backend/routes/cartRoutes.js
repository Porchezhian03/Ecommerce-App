import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  getWishlist,
  toggleWishlist,
} from "../controllers/cartController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, getCart);
router.post("/", protect, addToCart);
router.put("/:productId", protect, updateCartItem);
router.delete("/:productId", protect, removeFromCart);

export const wishlistRouter = express.Router();
wishlistRouter.get("/", protect, getWishlist);
wishlistRouter.post("/:productId", protect, toggleWishlist);

export default router;
