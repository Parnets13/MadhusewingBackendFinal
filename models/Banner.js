const mongoose = require("mongoose");

const bannerSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    image: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    textColor: { type: String, default: '#000000' } // Default black
}, { timestamps: true });

module.exports = mongoose.model("Banner", bannerSchema);
