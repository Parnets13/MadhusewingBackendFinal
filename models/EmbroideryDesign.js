const mongoose = require('mongoose');

const embroideryDesignSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designCode: { type: String, required: true, unique: true },
  price: { type: Number }, // Optional - calculated from machines
  originalPrice: { type: Number },
  discount: { type: String },
  images: [{
    url: { type: String, required: true }
  }],
  designFile: {
    filename: { type: String },
    originalName: { type: String },
    path: { type: String }
  },
  dimensions: {
    height: { type: String },
    width: { type: String }
  },
  stitchDetails: {
    count: { type: Number },
    speed: { type: String }
  },
  description: { type: String },
  tags: [{ type: String }],
  compatibleMachines: [{
    name: { type: String },
    format: { type: String },
    price: { type: Number }
  }],
  category: { type: String },
  isFeatured: { type: Boolean, default: false },
  isNewDesign: { type: Boolean, default: false } // Renamed from isNew to avoid mongoose reserved keyword
}, { timestamps: true });

module.exports = mongoose.model('EmbroideryDesign', embroideryDesignSchema);
