const mongoose = require('mongoose');

const serviceChargeSchema = new mongoose.Schema({
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  serviceName: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  basePrice: { type: Number, required: true, min: 0 },
  unit: { type: String, enum: ['hour', 'visit', 'sqft', 'fixed'], default: 'visit' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('ServiceCharge', serviceChargeSchema);