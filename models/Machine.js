const mongoose = require('mongoose');

const machineSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true 
  },
  format: { 
    type: String, 
    required: true 
  },
  price: { 
    type: Number, 
    required: true,
    default: 30
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  description: { 
    type: String 
  }
}, { timestamps: true });

module.exports = mongoose.model('Machine', machineSchema);
