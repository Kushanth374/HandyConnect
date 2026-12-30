const Booking = require('../models/Booking');
const User = require('../models/User');
const Provider = require('../models/Provider');
const ServiceCharge = require('../models/ServiceCharge');
const { createNotification } = require('./notificationController');

// @desc    Get provider dashboard stats & analytics
exports.getDashboardStats = async (req, res, next) => {
  try {
    const providerId = req.user._id;

    const [provider, totalBookings, pendingBookings, activeBookings,
      completedBookings, earnings, monthlyData] = await Promise.all([
        Provider.findById(providerId),
        Booking.countDocuments({ providerId }),
        Booking.countDocuments({ providerId, status: 'pending' }),
        Booking.countDocuments({ providerId, status: { $in: ['accepted', 'in_progress'] } }),
        Booking.countDocuments({ providerId, status: 'completed' }),
        Booking.aggregate([
          { $match: { providerId, status: 'completed', finalCost: { $exists: true, $ne: null } } },
          { $group: { _id: null, total: { $sum: '$finalCost' } } },
        ]),
        Booking.aggregate([
          { $match: { providerId, status: 'completed' } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
              earnings: { $sum: '$finalCost' },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $limit: 6 },
        ]),
      ]);

    res.json({
      success: true,
      data: {
        totalBookings,
        pendingBookings,
        activeBookings,
        completedBookings,
        totalEarnings: earnings[0]?.total || provider?.totalEarnings || 0,
        averageRating: provider?.averageRating || 0,
        totalReviews: provider?.totalReviews || 0,
        isAvailable: provider?.isAvailable ?? true,
        monthlyAnalytics: monthlyData.map(m => ({ month: m._id, earnings: m.earnings || 0, count: m.count })),
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get provider's bookings
exports.getBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { providerId: req.user._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('customerId', 'name phone city avatar')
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

// @desc    Accept/Reject/Update booking status
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status, finalCost, laborCost, sparePartsCost, serviceFee, taxAmount, discountAmount, itemizedItems, rejectionReason } = req.body;
    const booking = await Booking.findOne({
      _id: req.params.id,
      providerId: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Validate status transitions
    const validTransitions = {
      pending: ['accepted', 'rejected'],
      accepted: ['in_progress', 'cancelled'],
      in_progress: ['completed'],
    };

    if (!validTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot transition from '${booking.status}' to '${status}'`
      });
    }

    booking.status = status;
    booking.statusHistory.push({ status, updatedBy: req.user._id });

    if (status === 'completed') {
      const parsedLabor = Number(laborCost) || Number(finalCost) || 0;
      const parsedParts = Number(sparePartsCost) || 0;
      const subtotal = parsedLabor + parsedParts;

      const parsedServiceFee = serviceFee !== undefined ? Number(serviceFee) : Math.round(subtotal * 0.05);
      const parsedTax = taxAmount !== undefined ? Number(taxAmount) : Math.round(subtotal * 0.18);
      const parsedDiscount = Number(discountAmount) || 0;

      const calculatedFinal = subtotal + parsedServiceFee + parsedTax - parsedDiscount;
      const totalCost = Number(finalCost) > 0 ? Number(finalCost) : calculatedFinal;

      booking.laborCost = parsedLabor;
      booking.sparePartsCost = parsedParts;
      booking.serviceFee = parsedServiceFee;
      booking.taxAmount = parsedTax;
      booking.discountAmount = parsedDiscount;
      booking.finalCost = totalCost;
      if (Array.isArray(itemizedItems)) {
        booking.itemizedItems = itemizedItems;
      }

      // Update provider earnings
      await Provider.findByIdAndUpdate(req.user._id, {
        $inc: { totalEarnings: totalCost, totalJobsCompleted: 1 },
      });
    }

    await booking.save();

    // Send notification to customer
    const statusTitles = {
      accepted: 'Booking Accepted! 🎉',
      rejected: 'Booking Request Declined',
      in_progress: 'Provider is On The Way 🛠️',
      completed: 'Job Completed! Please review & pay 🌟',
      cancelled: 'Booking Cancelled',
    };

    await createNotification({
      recipientId: booking.customerId,
      title: statusTitles[status] || 'Booking Update',
      message: `Your booking "${booking.serviceTitle}" status changed to ${status.replace('_', ' ')}.`,
      type: 'booking_status',
      bookingId: booking._id,
    });

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Update provider profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['businessName', 'skills', 'description', 'city',
      'area', 'pincode', 'hourlyRate', 'isAvailable', 'workingHours', 'experience'];

    const updateData = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    const provider = await Provider.findByIdAndUpdate(req.user._id, updateData, {
      new: true, runValidators: true,
    }).select('-password').populate('serviceCategories', 'name icon');

    res.json({ success: true, data: provider });
  } catch (err) {
    next(err);
  }
};

// @desc    Get provider service charges
exports.getServiceCharges = async (req, res, next) => {
  try {
    const charges = await ServiceCharge.find({ providerId: req.user._id })
      .populate('categoryId', 'name icon');
    res.json({ success: true, data: charges });
  } catch (err) {
    next(err);
  }
};

// @desc    Manage service charges (Add)
exports.manageServiceCharges = async (req, res, next) => {
  try {
    const { serviceName, categoryId, description, basePrice, unit } = req.body;

    const charge = await ServiceCharge.create({
      providerId: req.user._id,
      categoryId,
      serviceName,
      description,
      basePrice,
      unit,
    });

    // Add to provider's serviceCharges array
    await Provider.findByIdAndUpdate(req.user._id, {
      $push: { serviceCharges: charge._id },
    });

    res.status(201).json({ success: true, data: charge });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete service charge
exports.deleteServiceCharge = async (req, res, next) => {
  try {
    const charge = await ServiceCharge.findOneAndDelete({
      _id: req.params.id,
      providerId: req.user._id,
    });

    if (!charge) return res.status(404).json({ message: 'Service charge not found' });

    await Provider.findByIdAndUpdate(req.user._id, {
      $pull: { serviceCharges: charge._id },
    });

    res.json({ success: true, message: 'Service charge deleted' });
  } catch (err) {
    next(err);
  }
};