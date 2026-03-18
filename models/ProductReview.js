const mongoose = require("mongoose");

const productReviewSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  review: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: false },
  verified: { type: Boolean, default: false },
  helpful: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model("ProductReview", productReviewSchema);
