const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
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

  // Service Details
  serviceTitle: { type: String, required: true },
  description: { type: String, trim: true },
  aiSuggestedCategory: { type: String, default: '' },

  // Schedule
  preferredDate: { type: Date, required: true },
  preferredTime: { type: String, required: true },

  // Location
  address: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String },
  coordinates: {
    type: { type: String, enum: ['Point'] },
    coordinates: [Number],
  },

  // Status & Pricing
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled', 'disputed'],
    default: 'pending',
  },
  estimatedCost: { type: Number },
  finalCost: { type: Number },
  laborCost: { type: Number, default: 0 },
  sparePartsCost: { type: Number, default: 0 },
  serviceFee: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  itemizedItems: [{
    description: { type: String },
    amount: { type: Number },
  }],
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid'],
    default: 'unpaid',
  },
  paymentMethod: { type: String, enum: ['upi', 'card', 'cash', 'netbanking'], default: 'upi' },
  transactionId: { type: String, default: '' },
  paidAt: { type: Date },

  // Chat / Messages
  messages: [{
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    senderName: { type: String },
    senderRole: { type: String },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],

  // Review
  review: {
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String, trim: true },
    reviewSentiment: { type: String, enum: ['positive', 'neutral', 'negative'] },
    isFlagged: { type: Boolean, default: false },
    createdAt: { type: Date },
  },

  // Dispute
  dispute: {
    reason: { type: String },
    status: { type: String, enum: ['open', 'resolved', 'closed'], default: 'open' },
    resolution: { type: String },
    resolvedAt: { type: Date },
  },

  statusHistory: [{
    status: { type: String },
    timestamp: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  }],
}, { timestamps: true });

// Index for efficient queries
bookingSchema.index({ customerId: 1, createdAt: -1 });
bookingSchema.index({ providerId: 1, status: 1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);