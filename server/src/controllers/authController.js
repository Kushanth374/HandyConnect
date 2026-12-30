const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Provider = require('../models/Provider'); // discriminator model
const { generateToken } = require('../config/jwt');

// @desc    Register Customer
exports.registerCustomer = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name, email, password: hashedPassword, phone, role: 'customer',
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Register Provider
exports.registerProvider = async (req, res, next) => {
  try {
    const { name, email, password, phone, businessName, serviceCategories,
      experience, skills, description, city, area, pincode, hourlyRate } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const provider = await Provider.create({
      name, email, password: hashedPassword, phone, role: 'provider',
      businessName,
      serviceCategories: serviceCategories || [],
      experience: experience || 0,
      skills: skills || [],
      description,
      city,
      area: area || city || 'General',
      pincode,
      hourlyRate: hourlyRate || 0,
      verificationStatus: 'approved',
      isAvailable: true,
    });

    // Handle uploaded documents
    if (req.files && req.files.length > 0) {
      provider.verificationDocuments = req.files.map(file => ({
        name: file.originalname,
        url: `/uploads/${file.filename}`,
      }));
      await provider.save();
    }

    const token = generateToken(provider._id, provider.role);

    res.status(201).json({
      success: true,
      token,
      user: { id: provider._id, name: provider.name, email: provider.email, role: provider.role },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login (all roles)
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user profile
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};