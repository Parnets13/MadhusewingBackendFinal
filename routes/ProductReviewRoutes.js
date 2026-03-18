const express = require("express");
const router = express.Router();
const {
  getProductReviews,
  addProductReview,
  updateProductReview,
  deleteProductReview,
} = require("../controllers/ProductReviewController");

// Routes
router.get("/product/:productId", getProductReviews); // Get reviews for a specific product
router.post("/", addProductReview); // Add a new product review
router.put("/:id", updateProductReview); // Update a review
router.delete("/:id", deleteProductReview); // Delete a review

module.exports = router;
