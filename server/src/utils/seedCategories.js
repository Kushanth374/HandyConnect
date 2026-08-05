const Category = require('../models/Category');

const categories = [
  { name: 'Plumber', slug: 'plumber', icon: '🔧', description: 'Pipe fitting, leaks, installations' },
  { name: 'Electrician', slug: 'electrician', icon: '⚡', description: 'Wiring, repairs, switchboard work' },
  { name: 'Carpenter', slug: 'carpenter', icon: '🪚', description: 'Furniture repair, woodwork, fittings' },
  { name: 'Painter', slug: 'painter', icon: '🎨', description: 'Wall painting, waterproofing, texture' },
  { name: 'AC Technician', slug: 'ac-technician', icon: '❄️', description: 'AC installation, repair, servicing' },
  { name: 'Cleaner', slug: 'cleaner', icon: '🧹', description: 'Deep cleaning, sanitization' },
  { name: 'Pest Control', slug: 'pest-control', icon: '🪳', description: 'Termite, cockroach, mosquito control' },
  { name: 'Appliance Repair', slug: 'appliance-repair', icon: '🔧', description: 'Washing machine, fridge, microwave repair' },
];

async function seedCategories() {
  try {
    await Category.deleteMany({});
    await Category.insertMany(categories);
    console.log('✅ Categories seeded successfully');
  } catch (err) {
    console.error('❌ Seed error:', err);
  }
}

module.exports = seedCategories;