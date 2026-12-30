const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Category = require('../models/Category');
const Provider = require('../models/Provider');
const { createNotification } = require('./notificationController');

// @desc    Search providers with filters
exports.searchProviders = async (req, res, next) => {
  try {
    const {
      category, city, area, minRating, minPrice, maxPrice,
      sortBy, page = 1, limit = 12, search
    } = req.query;

    const query = {
      role: 'provider',
      verificationStatus: 'approved',
      isActive: true,
      isAvailable: true,
    };

    if (category) query.serviceCategories = category;
    if (city) query.city = { $regex: city, $options: 'i' };
    if (area) query.area = { $regex: area, $options: 'i' };
    if (minRating) query.averageRating = { $gte: Number(minRating) };
    if (minPrice || maxPrice) {
      query.hourlyRate = {};
      if (minPrice) query.hourlyRate.$gte = Number(minPrice);
      if (maxPrice) query.hourlyRate.$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { businessName: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } },
      ];
    }

    let sort = {};
    switch (sortBy) {
      case 'rating': sort = { averageRating: -1 }; break;
      case 'price_low': sort = { hourlyRate: 1 }; break;
      case 'price_high': sort = { hourlyRate: -1 }; break;
      case 'experience': sort = { experience: -1 }; break;
      default: sort = { createdAt: -1 };
    }

    const total = await User.countDocuments(query);
    const providers = await User.find(query)
      .select('-password')
      .populate('serviceCategories', 'name slug icon')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: providers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single provider profile
exports.getProviderProfile = async (req, res, next) => {
  try {
    const provider = await User.findOne({
      _id: req.params.id,
      role: 'provider',
      verificationStatus: 'approved',
    })
      .select('-password')
      .populate('serviceCategories', 'name slug icon')
      .populate('serviceCharges');

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    // Get recent reviews
    const reviews = await Booking.find({
      providerId: provider._id,
      'review.rating': { $exists: true },
    })
      .populate('customerId', 'name avatar')
      .select('review rating comment createdAt customerId serviceTitle')
      .sort({ 'review.createdAt': -1 })
      .limit(10);

    res.json({ success: true, data: { provider, reviews } });
  } catch (err) {
    next(err);
  }
};

// @desc    Create booking
exports.createBooking = async (req, res, next) => {
  try {
    const { providerId, categoryId, serviceTitle, description, preferredDate,
      preferredTime, address, city, pincode, estimatedCost, aiSuggestedCategory } = req.body;

    // Verify provider exists and is approved
    const provider = await User.findOne({
      _id: providerId, role: 'provider', verificationStatus: 'approved',
    });
    if (!provider) {
      return res.status(400).json({ message: 'Provider not available' });
    }

    const booking = await Booking.create({
      customerId: req.user._id,
      providerId,
      categoryId,
      serviceTitle,
      description,
      aiSuggestedCategory: aiSuggestedCategory || '',
      preferredDate,
      preferredTime,
      address,
      city,
      pincode,
      estimatedCost,
      statusHistory: [{ status: 'pending', updatedBy: req.user._id }],
    });

    // Notify Provider
    await createNotification({
      recipientId: providerId,
      title: 'New Service Request',
      message: `You have a new booking request: "${serviceTitle}" from ${req.user.name}`,
      type: 'booking_created',
      bookingId: booking._id,
    });

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Get customer's bookings
exports.getMyBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { customerId: req.user._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('providerId', 'name businessName phone avatar averageRating city')
      .populate('categoryId', 'name icon')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      data: bookings,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add review to completed booking
exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const booking = await Booking.findOne({
      _id: req.params.id,
      customerId: req.user._id,
      status: 'completed',
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or not completed' });
    }

    if (booking.review && booking.review.rating) {
      return res.status(400).json({ message: 'Review already submitted' });
    }

    // AI sentiment analysis
    const sentiment = analyzeSentiment(comment);

    booking.review = {
      rating,
      comment,
      reviewSentiment: sentiment,
      isFlagged: sentiment === 'negative',
      createdAt: new Date(),
    };
    await booking.save();

    // Recalculate provider's average rating
    await recalculateProviderRating(booking.providerId);

    // Notify Provider
    await createNotification({
      recipientId: booking.providerId,
      title: 'New Rating & Review',
      message: `${req.user.name} rated your service (${rating}/5 stars): "${comment || 'No comment'}"`,
      type: 'review',
      bookingId: booking._id,
    });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// Simple keyword-based sentiment analysis
function analyzeSentiment(text) {
  if (!text) return 'neutral';
  const negativeWords = ['bad', 'worst', 'terrible', 'rude', 'unprofessional',
    'late', 'dirty', 'overcharged', 'scam', 'fraud', 'poor', 'delayed'];
  const positiveWords = ['good', 'great', 'excellent', 'amazing', 'professional',
    'punctual', 'clean', 'polite', 'fast', 'efficient', 'recommended', 'best'];

  const lower = text.toLowerCase();
  const negCount = negativeWords.filter(w => lower.includes(w)).length;
  const posCount = positiveWords.filter(w => lower.includes(w)).length;

  if (negCount > posCount) return 'negative';
  if (posCount > negCount) return 'positive';
  return 'neutral';
}

async function recalculateProviderRating(providerId) {
  const pId = typeof providerId === 'string' ? new mongoose.Types.ObjectId(providerId) : providerId;
  const result = await Booking.aggregate([
    { $match: { providerId: pId, 'review.rating': { $exists: true } } },
    { $group: { _id: null, avgRating: { $avg: '$review.rating' }, total: { $sum: 1 } } },
  ]);

  if (result.length > 0) {
    await Provider.findByIdAndUpdate(providerId, {
      averageRating: Math.round(result[0].avgRating * 10) / 10,
      totalReviews: result[0].total,
    });
  }
}

// @desc    Process simulated payment for completed booking
exports.processPayment = async (req, res, next) => {
  try {
    const { paymentMethod = 'upi' } = req.body;
    const booking = await Booking.findOne({
      _id: req.params.id,
      customerId: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.paymentStatus = 'paid';
    booking.paymentMethod = paymentMethod;
    booking.transactionId = 'TXN_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    booking.paidAt = new Date();

    await booking.save();

    // Notify Provider
    await createNotification({
      recipientId: booking.providerId,
      title: 'Payment Received',
      message: `${req.user.name} processed payment via ${paymentMethod.toUpperCase()} for "${booking.serviceTitle}".`,
      type: 'booking_status',
      bookingId: booking._id,
    });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Add message to booking chat
exports.addBookingMessage = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Message text required' });

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Verify user is either customer or provider of this booking
    if (booking.customerId.toString() !== req.user._id.toString() &&
        booking.providerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized for this booking chat' });
    }

    const newMessage = {
      senderId: req.user._id,
      senderName: req.user.name,
      senderRole: req.user.role,
      text,
      createdAt: new Date(),
    };

    booking.messages.push(newMessage);
    await booking.save();

    // Send notification to other party
    const recipientId = req.user._id.toString() === booking.customerId.toString() 
      ? booking.providerId 
      : booking.customerId;

    await createNotification({
      recipientId,
      title: `New message from ${req.user.name}`,
      message: text.length > 50 ? text.substring(0, 50) + '...' : text,
      type: 'message',
      bookingId: booking._id,
    });

    res.json({ success: true, data: booking.messages });
  } catch (err) {
    next(err);
  }
};

// @desc    Get booking messages
exports.getBookingMessages = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .select('messages customerId providerId serviceTitle status');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.customerId.toString() !== req.user._id.toString() &&
        booking.providerId.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, data: booking.messages, bookingInfo: { serviceTitle: booking.serviceTitle, status: booking.status } });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel booking
exports.cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.customerId.toString() !== req.user._id.toString() &&
        booking.providerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot cancel a ${booking.status} booking` });
    }

    booking.status = 'cancelled';
    booking.statusHistory.push({ status: 'cancelled', updatedBy: req.user._id });
    await booking.save();

    const recipientId = req.user._id.toString() === booking.customerId.toString()
      ? booking.providerId
      : booking.customerId;

    await createNotification({
      recipientId,
      title: 'Booking Cancelled',
      message: `${req.user.name} cancelled booking "${booking.serviceTitle}". Reason: ${reason || 'Not specified'}`,
      type: 'booking_status',
      bookingId: booking._id,
    });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Reschedule booking
exports.rescheduleBooking = async (req, res, next) => {
  try {
    const { preferredDate, preferredTime } = req.body;
    const booking = await Booking.findOne({
      _id: req.params.id,
      customerId: req.user._id,
    });

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot reschedule a ${booking.status} booking` });
    }

    if (preferredDate) booking.preferredDate = preferredDate;
    if (preferredTime) booking.preferredTime = preferredTime;
    booking.statusHistory.push({ status: 'rescheduled', updatedBy: req.user._id });

    await booking.save();

    await createNotification({
      recipientId: booking.providerId,
      title: 'Booking Rescheduled',
      message: `${req.user.name} rescheduled "${booking.serviceTitle}" to ${new Date(preferredDate).toLocaleDateString()} at ${preferredTime}.`,
      type: 'booking_status',
      bookingId: booking._id,
    });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};