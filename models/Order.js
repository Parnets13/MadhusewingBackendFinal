const mongoose = require("mongoose"); 
const orderSchema = mongoose.Schema({
  orderNumber: { type: Number, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zip: { type: String, required: true }, // Changed from pincode
  country: { type: String, required: true, default: 'India' }, // Added
  cartItems: [{
    productId: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    images: [{ type: String }], // Changed from single image to array
    type: { type: String, enum: ['product', 'embroidery-design'], default: 'product' }, // Added to distinguish item types
    selectedMachines: [{ // For embroidery designs
      name: { type: String },
      format: { type: String },
      price: { type: Number }
    }]
  }],
  subtotal: { type: Number, required: true },
  total: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  paymentStatus: { type: String, default: 'Pending', index: true },
  transactionId: { type: String, index: true },
  status: { type: String, default: 'Pending', index: true },
  createdAt: { type: Date, default: Date.now, index: true }
});

// Compound indexes for common queries
orderSchema.index({ userId: 1, createdAt: -1 }); // For user's orders sorted by date
orderSchema.index({ status: 1, createdAt: -1 }); // For admin filtering by status
orderSchema.index({ paymentStatus: 1, createdAt: -1 }); // For payment status queries

module.exports = mongoose.model('Order', orderSchema);