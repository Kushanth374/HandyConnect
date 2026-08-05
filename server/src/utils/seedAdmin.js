const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function seedAdmin() {
  const existing = await User.findOne({ email: 'admin@handyconnect.in' });
  if (existing) {
    console.log('Admin already exists');
    return;
  }

  const hashedPassword = await bcrypt.hash('admin123', 12);
  await User.create({
    name: 'Admin',
    email: 'admin@handyconnect.in',
    password: hashedPassword,
    phone: '9999999999',
    role: 'admin',
  });
  console.log('✅ Admin created: admin@handyconnect.in / admin123');
}

module.exports = seedAdmin;