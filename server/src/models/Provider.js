const mongoose = require('mongoose');
const User = require('./User');

const providerSchema = new mongoose.Schema({
  // Business Info
  businessName: { type: String, trim: true },
  serviceCategories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  }],
  experience: { type: Number, default: 0 }, // years
  skills: [{ type: String }],
  description: { type: String, trim: true },

  // Location
  city: { type: String, required: true },
  area: { type: String, default: 'General' },
  pincode: { type: String },
  coordinates: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
  },

  // Pricing
  hourlyRate: { type: Number, required: true, min: 0 },
  serviceCharges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ServiceCharge' }],

  // Verification
  verificationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'suspended'],
    default: 'pending',
  },
  verificationDocuments: [{
    name: { type: String },
    url: { type: String },
    uploadedAt: { type: Date, default: Date.now },
  }],
  rejectionReason: { type: String, default: '' },

  // Availability
  isAvailable: { type: Boolean, default: true },
  workingHours: {
    start: { type: String, default: '09:00' },
    end: { type: String, default: '18:00' },
    workingDays: [{ type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }],
  },

  // Stats
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },
  totalJobsCompleted: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
}, {});

module.exports = User.discriminator('provider', providerSchema);