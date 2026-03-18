const mongoose = require("mongoose");

const serviceRequestSchema = new mongoose.Schema({
    firstName: { type: String },
    lastName: { type: String },
    address: { type: String, required: true },
    city: { type: String },
    phoneNumber: { type: String, required: true },
    brand: { type: String, required: true },
    model: { type: String, required: true },
    image: { type: String, required: false },
    video: { type: String, required: false }, // Added video field
    user: { type: String },
    createdAt: { type: Date, default: Date.now },   

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  technician: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Technician'
  },
  status: {
    type: String,
    enum: ['Pending', 'Assigned', 'In Progress', 'Completed', 'Rejected'],
    default: 'Pending'
  },
  completionOTP: {
    type: String,
    default: null
  },
  otpGeneratedAt: {
    type: Date,
    default: null
  },
  otpExpiresAt: {
    type: Date,
    default: null
  },
  // ... other fields
}, { timestamps: true });

module.exports = mongoose.model("ServiceRequest", serviceRequestSchema);