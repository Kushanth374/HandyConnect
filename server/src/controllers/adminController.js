const Booking = require('../models/Booking');
const User = require('../models/User');
const Category = require('../models/Category');

// @desc    Admin dashboard analytics
exports.getAnalytics = async (req, res, next) => {
  try {
    const [
      totalUsers, totalProviders, totalBookings, pendingVerifications,
      bookingsByStatus, bookingsByMonth, topCategories,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      Booking.countDocuments(),
      User.countDocuments({ role: 'provider', verificationStatus: 'pending' }),
      Booking.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Booking.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
      Booking.aggregate([
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      ]),
    ]);

    const activeDisputes = await Booking.countDocuments({ 'dispute.status': 'open' });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalProviders,
        totalBookings,
        pendingVerifications,
        activeDisputes,
        bookingsByStatus,
        bookingsByMonth,
        topCategories: topCategories.map(c => ({
          ...c,
          categoryName: c.category[0]?.name || 'Unknown',
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get pending verification requests
exports.getVerificationRequests = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { role: 'provider' };
    if (status) query.verificationStatus = status;
    else query.verificationStatus = { $in: ['pending', 'approved', 'rejected'] };

    const providers = await User.find(query)
      .select('-password')
      .populate('serviceCategories', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: providers,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve/Reject provider verification
exports.updateVerificationStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    const provider = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'provider' },
      { verificationStatus: status, rejectionReason: rejectionReason || '' },
      { new: true }
    ).select('-password');

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    res.json({ success: true, data: provider });
  } catch (err) {
    next(err);
  }
};

// @desc    Manage categories (CRUD)
exports.manageCategories = async (req, res, next) => {
  try {
    if (req.method === 'POST') {
      const category = await Category.create(req.body);
      return res.status(201).json({ success: true, data: category });
    }
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};

// @desc    Handle disputes
exports.resolveDispute = async (req, res, next) => {
  try {
    const { resolution } = req.body;
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, 'dispute.status': 'open' },
      {
        'dispute.status': 'resolved',
        'dispute.resolution': resolution,
        'dispute.resolvedAt': new Date(),
      },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ message: 'Dispute not found or already resolved' });
    }

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// @desc    Suspend/activate account
exports.toggleAccountStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = !user.isActive;
    if (!user.isActive && user.role === 'provider') {
      user.verificationStatus = 'suspended';
    }
    await user.save();

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc    Get flagged reviews
exports.getFlaggedReviews = async (req, res, next) => {
  try {
    const reviews = await Booking.find({ 'review.isFlagged': true })
      .populate('customerId', 'name')
      .populate('providerId', 'name businessName')
      .sort({ 'review.createdAt': -1 });

    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all bookings (Admin)
exports.getAllBookings = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 15 } = req.query;
    const query = {};
    if (status) query.status = status;

    if (search) {
      query.$or = [
        { serviceTitle: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
      ];
    }

    const bookings = await Booking.find(query)
      .populate('customerId', 'name email phone')
      .populate('providerId', 'name businessName phone')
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

// @desc    Get all users (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 15 } = req.query;
    const query = {};
    if (role) query.role = role;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: users,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};