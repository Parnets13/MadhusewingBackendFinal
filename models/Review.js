const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  review: { type: String, required: true },
  rating: { type: Number, required: true },
  image: { type: String, required: false },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: false },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: false },
  verified: { type: Boolean, default: false } // Verified purchase
}, { timestamps: true });

module.exports = mongoose.model("Testimonial", testimonialSchema);
