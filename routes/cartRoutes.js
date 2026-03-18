const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  clearCartAfterOrder
} = require("../controllers/cartController");

// Get user's cart
router.get("/", protect, getCart);

// Add item to cart
router.post("/add", protect, addToCart);

// Update cart item quantity
router.put("/update", protect, updateCartItem);

// Remove item from cart
router.post("/remove", protect, removeFromCart);

// Clear entire cart
router.post("/clear", protect, clearCart);

// Clear cart after order completion
router.post("/clear-after-order", protect, clearCartAfterOrder);

module.exports = router;