require('dotenv').config();
const connectDB = require('../config/db');
const seedCategories = require('../utils/seedCategories');
const seedAdmin = require('../utils/seedAdmin');

const runSeed = async () => {
  try {
    console.log('Connecting to database...');
    await connectDB();
    console.log('Seeding categories...');
    await seedCategories();
    console.log('Seeding admin and demo data...');
    await seedAdmin();
    console.log('✅ Database seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed script error:', error);
    process.exit(1);
  }
};

runSeed();
