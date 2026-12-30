const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Provider = require('../models/Provider');
const Category = require('../models/Category');
const Booking = require('../models/Booking');
const ServiceCharge = require('../models/ServiceCharge');

async function seedAdmin() {
  try {
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const providerPassword = await bcrypt.hash('provider123', 12);
    const customerPassword = await bcrypt.hash('customer123', 12);

    // 1. Seed Admin
    let admin = await User.findOne({ email: 'admin@handyconnect.in' });
    if (!admin) {
      admin = await User.create({
        name: 'Admin User',
        email: 'admin@handyconnect.in',
        password: hashedPassword,
        phone: '9999999999',
        role: 'admin',
      });
      console.log('✅ Admin created: admin@handyconnect.in / admin123');
    }

    // 2. Get Categories
    const categories = await Category.find();
    const catMap = {};
    categories.forEach(c => {
      catMap[c.slug] = c._id;
    });

    // 3. Seed Customers
    const customersData = [
      {
        name: 'Rahul Sharma',
        email: 'customer@handyconnect.in',
        password: customerPassword,
        phone: '9876543210',
        role: 'customer',
        avatar: '/uploads/avatar_suresh.png',
      },
      {
        name: 'Priya Patel',
        email: 'priya.patel@gmail.com',
        password: customerPassword,
        phone: '9876543215',
        role: 'customer',
        avatar: '/uploads/avatar_kirti.png',
      },
      {
        name: 'Amit Roy',
        email: 'amit.roy@yahoo.com',
        password: customerPassword,
        phone: '9876543216',
        role: 'customer',
        avatar: '/uploads/avatar_deepak.png',
      },
      {
        name: 'Sneha Rao',
        email: 'sneha.rao@outlook.com',
        password: customerPassword,
        phone: '9876543217',
        role: 'customer',
        avatar: '/uploads/avatar_meena.png',
      },
    ];

    const seededCustomers = {};
    for (const custData of customersData) {
      let cust = await User.findOne({ email: custData.email });
      if (!cust) {
        cust = await User.create(custData);
        console.log(`✅ Customer created: ${custData.email} / customer123`);
      } else {
        cust.avatar = custData.avatar;
        await cust.save();
      }
      seededCustomers[custData.email] = cust;
    }
    const defaultCustomer = seededCustomers['customer@handyconnect.in'];

    // 4. Seed Service Providers
    const providersData = [
      {
        email: 'provider@handyconnect.in',
        name: 'Suresh Kumar',
        password: providerPassword,
        phone: '9876543211',
        role: 'provider',
        avatar: '/uploads/avatar_suresh.png',
        businessName: 'Suresh Quick Plumbing & Repair',
        serviceCategories: catMap['plumber'] ? [catMap['plumber']] : [],
        experience: 6,
        skills: ['Pipe Leakage', 'Tap Fitting', 'Water Heater', 'Bathroom Installation'],
        description: 'Certified master plumber with over 6 years of residential and commercial experience in Mangalore.',
        city: 'Mangalore',
        area: 'Kodialbail',
        pincode: '575003',
        hourlyRate: 450,
        verificationStatus: 'approved',
        isAvailable: true,
        averageRating: 4.8,
        totalReviews: 12,
        totalJobsCompleted: 15,
        totalEarnings: 8500,
        servicesToCreate: [
          { serviceName: 'Standard Leak Inspection & Repair', description: 'Diagnostic & minor pipe sealing', basePrice: 350, unit: 'visit', categorySlug: 'plumber' },
          { serviceName: 'Bathroom Tap Fitting', description: 'Installation of standard or mixer taps', basePrice: 250, unit: 'visit', categorySlug: 'plumber' }
        ]
      },
      {
        email: 'pending@handyconnect.in',
        name: 'Anil Verma',
        password: providerPassword,
        phone: '9876543212',
        role: 'provider',
        avatar: '/uploads/avatar_vikram.png',
        businessName: 'Anil Electrical Works',
        serviceCategories: catMap['electrician'] ? [catMap['electrician']] : [],
        experience: 4,
        skills: ['Wiring', 'MCB Switch', 'Fan Installation'],
        description: 'Experienced electrician specialized in domestic wiring and emergency fault fixing.',
        city: 'Mangalore',
        area: 'Hampankatta',
        pincode: '575001',
        hourlyRate: 400,
        verificationStatus: 'pending',
        isAvailable: true,
        verificationDocuments: [
          { name: 'Electrical_License.pdf', url: '/uploads/sample_license.pdf' },
          { name: 'Aadhar_Card.pdf', url: '/uploads/sample_aadhar.pdf' }
        ]
      },
      {
        email: 'vikram.electric@handyconnect.in',
        name: 'Vikram Singh',
        password: providerPassword,
        phone: '9876543213',
        role: 'provider',
        avatar: '/uploads/avatar_vikram.png',
        businessName: 'Vikram Power Care Solutions',
        serviceCategories: catMap['electrician'] ? [catMap['electrician']] : [],
        experience: 8,
        skills: ['Heavy Appliances Wiring', 'Inverter Setup', 'Short Circuit Diagnostics', 'Switchboard Repair'],
        description: 'Licensed electrical engineer providing fast home electrical installation & emergency assistance.',
        city: 'Mangalore',
        area: 'Bejai',
        pincode: '575004',
        hourlyRate: 500,
        verificationStatus: 'approved',
        isAvailable: true,
        averageRating: 4.9,
        totalReviews: 24,
        totalJobsCompleted: 32,
        totalEarnings: 16800,
        servicesToCreate: [
          { serviceName: 'Inverter & Battery Setup', description: 'Full wiring and connection for backup inverters', basePrice: 600, unit: 'fixed', categorySlug: 'electrician' },
          { serviceName: 'Switchboard Overhaul', description: 'Replacing burnt switches and main board wiring', basePrice: 400, unit: 'fixed', categorySlug: 'electrician' }
        ]
      },
      {
        email: 'rajesh.carpenter@handyconnect.in',
        name: 'Rajesh Acharya',
        password: providerPassword,
        phone: '9876543214',
        role: 'provider',
        avatar: '/uploads/avatar_rajesh.png',
        businessName: 'Rajesh Custom Woodworks',
        serviceCategories: catMap['carpenter'] ? [catMap['carpenter']] : [],
        experience: 10,
        skills: ['Door Repair', 'Custom Cabinets', 'Furniture Assembly', 'Lock Fitting'],
        description: 'Expert carpenter specializing in modular kitchen repair, custom wood furniture, and door fittings.',
        city: 'Mangalore',
        area: 'Kadri',
        pincode: '575002',
        hourlyRate: 480,
        verificationStatus: 'approved',
        isAvailable: true,
        averageRating: 4.7,
        totalReviews: 18,
        totalJobsCompleted: 22,
        totalEarnings: 11200,
        servicesToCreate: [
          { serviceName: 'Furniture Assembly / Repair', description: 'Bed, wardrobe, table assembly or lock repair', basePrice: 450, unit: 'fixed', categorySlug: 'carpenter' }
        ]
      },
      {
        email: 'ramesh.ac@handyconnect.in',
        name: 'Ramesh Naik',
        password: providerPassword,
        phone: '9876543218',
        role: 'provider',
        avatar: '/uploads/avatar_ramesh.png',
        businessName: 'CoolCare AC Services',
        serviceCategories: catMap['ac-technician'] ? [catMap['ac-technician']] : [],
        experience: 7,
        skills: ['AC Jet Wash', 'Gas Refill', 'Compressor Repair', 'Split/Window AC Installation'],
        description: 'Professional HVAC & AC service specialist. Deep foam jet cleaning and gas leak sealing.',
        city: 'Mangalore',
        area: 'Kulashekara',
        pincode: '575005',
        hourlyRate: 600,
        verificationStatus: 'approved',
        isAvailable: true,
        averageRating: 4.9,
        totalReviews: 29,
        totalJobsCompleted: 40,
        totalEarnings: 24000,
        servicesToCreate: [
          { serviceName: 'Split AC Foam Jet Service', description: 'Deep water pressure jet cleaning for high cooling', basePrice: 599, unit: 'visit', categorySlug: 'ac-technician' },
          { serviceName: 'AC Freon Gas Refill', description: 'Gas leak check and full refrigerant top-up', basePrice: 1500, unit: 'fixed', categorySlug: 'ac-technician' }
        ]
      },
      {
        email: 'meena.cleaner@handyconnect.in',
        name: 'Meena Shetty',
        password: providerPassword,
        phone: '9876543219',
        role: 'provider',
        avatar: '/uploads/avatar_meena.png',
        businessName: 'Sparkle Home Deep Cleaning',
        serviceCategories: catMap['cleaner'] ? [catMap['cleaner']] : [],
        experience: 5,
        skills: ['Full House Cleaning', 'Sofa Shampooing', 'Kitchen Degreasing', 'Bathroom Sanitization'],
        description: 'Eco-friendly deep cleaning services for apartments, villas, and commercial offices.',
        city: 'Mangalore',
        area: 'Surathkal',
        pincode: '575014',
        hourlyRate: 350,
        verificationStatus: 'approved',
        isAvailable: true,
        averageRating: 4.6,
        totalReviews: 15,
        totalJobsCompleted: 19,
        totalEarnings: 9500,
        servicesToCreate: [
          { serviceName: 'Bathroom Deep Cleaning', description: 'Stain removal, tile scrubbing, and sanitization', basePrice: 499, unit: 'fixed', categorySlug: 'cleaner' },
          { serviceName: '3-Seater Sofa Shampooing', description: 'Vacuuming and fabric foam cleaning', basePrice: 799, unit: 'fixed', categorySlug: 'cleaner' }
        ]
      },
      {
        email: 'kirti.appliance@handyconnect.in',
        name: 'Kirti D\'Souza',
        password: providerPassword,
        phone: '9876543220',
        role: 'provider',
        avatar: '/uploads/avatar_kirti.png',
        businessName: 'Apex Appliance Repair',
        serviceCategories: catMap['appliance-repair'] ? [catMap['appliance-repair']] : [],
        experience: 6,
        skills: ['Washing Machine PCB', 'Refrigerator Cooling', 'Microwave Oven Repair', 'Water Purifier Service'],
        description: 'Authorized service partner for multi-brand home appliances. Quick doorstep diagnostics.',
        city: 'Mangalore',
        area: 'Falnir',
        pincode: '575002',
        hourlyRate: 550,
        verificationStatus: 'approved',
        isAvailable: true,
        averageRating: 4.8,
        totalReviews: 21,
        totalJobsCompleted: 26,
        totalEarnings: 14300,
        servicesToCreate: [
          { serviceName: 'Washing Machine Inspection', description: 'Fixing spin issues, drum noise, and drain errors', basePrice: 350, unit: 'visit', categorySlug: 'appliance-repair' }
        ]
      },
      {
        email: 'deepak.painter@handyconnect.in',
        name: 'Deepak Gowda',
        password: providerPassword,
        phone: '9876543221',
        role: 'provider',
        avatar: '/uploads/avatar_deepak.png',
        businessName: 'ColorCraft Painting & Waterproofing',
        serviceCategories: catMap['painter'] ? [catMap['painter']] : [],
        experience: 9,
        skills: ['Interior Painting', 'Exterior Weatherproof', 'Texture Walls', 'Waterproofing Sealing'],
        description: 'Premium quality interior and exterior painting services with Asian Paints and Berger products.',
        city: 'Mangalore',
        area: 'Bendoorwell',
        pincode: '575002',
        hourlyRate: 420,
        verificationStatus: 'approved',
        isAvailable: true,
        averageRating: 4.7,
        totalReviews: 14,
        totalJobsCompleted: 17,
        totalEarnings: 18500,
        servicesToCreate: [
          { serviceName: 'Single Room Wall Repaint', description: '2 coats of premium emulsion paint', basePrice: 1200, unit: 'sqft', categorySlug: 'painter' }
        ]
      },
      {
        email: 'sunita.pest@handyconnect.in',
        name: 'Sunita Fernandes',
        password: providerPassword,
        phone: '9876543222',
        role: 'provider',
        avatar: '/uploads/avatar_meena.png',
        businessName: 'Shield Safe Pest Control',
        serviceCategories: catMap['pest-control'] ? [catMap['pest-control']] : [],
        experience: 3,
        skills: ['Cockroach Gel Treatment', 'Termite Protection', 'Bedbug Eradication'],
        description: 'Odorless, non-toxic pest control for safe home environments.',
        city: 'Mangalore',
        area: 'Urwa',
        pincode: '575006',
        hourlyRate: 500,
        verificationStatus: 'pending',
        isAvailable: true,
        verificationDocuments: [
          { name: 'PestControl_License.pdf', url: '/uploads/sample_license.pdf' }
        ]
      }
    ];

    const seededProviders = {};
    for (const provData of providersData) {
      let provider = await Provider.findOne({ email: provData.email });
      if (!provider) {
        const { servicesToCreate, ...providerFields } = provData;
        provider = await Provider.create(providerFields);

        if (servicesToCreate && servicesToCreate.length > 0) {
          for (const s of servicesToCreate) {
            const catId = catMap[s.categorySlug];
            if (catId) {
              const sc = await ServiceCharge.create({
                providerId: provider._id,
                categoryId: catId,
                serviceName: s.serviceName,
                description: s.description,
                basePrice: s.basePrice,
                unit: s.unit,
              });
              provider.serviceCharges.push(sc._id);
            }
          }
          await provider.save();
        }

        console.log(`✅ Provider created (${provData.verificationStatus}): ${provData.email} / provider123`);
      } else {
        provider.avatar = provData.avatar;
        await provider.save();
      }
      seededProviders[provData.email] = provider;
    }

    // 5. Seed Sample Bookings if none exist
    const bookingCount = await Booking.countDocuments();
    const suresh = seededProviders['provider@handyconnect.in'];
    const plumberCatId = catMap['plumber'];

    if (bookingCount === 0 && defaultCustomer && suresh && plumberCatId) {
      await Booking.create({
        customerId: defaultCustomer._id,
        providerId: suresh._id,
        categoryId: plumberCatId,
        serviceTitle: 'Fix Leaking Bathroom Tap',
        description: 'Water leaking continuously from the main mixer tap.',
        preferredDate: new Date(),
        preferredTime: '11:00',
        address: 'House #402, Lotus Apartments, MG Road',
        city: 'Mangalore',
        pincode: '575001',
        estimatedCost: 450,
        laborCost: 450,
        sparePartsCost: 150,
        serviceFee: 30,
        taxAmount: 108,
        finalCost: 738,
        status: 'completed',
        paymentStatus: 'paid',
        paymentMethod: 'upi',
        transactionId: 'TXN_SAMPLE_1001',
        paidAt: new Date(),
        review: {
          rating: 5,
          comment: 'Prompt service and fixed the leak quickly. Highly recommended!',
          reviewSentiment: 'positive',
          createdAt: new Date(),
        },
        messages: [
          { senderId: defaultCustomer._id, senderName: defaultCustomer.name, senderRole: 'customer', text: 'Hi, are you available at 11 AM today?' },
          { senderId: suresh._id, senderName: suresh.name, senderRole: 'provider', text: 'Yes, I will be there at 11 AM sharp!' }
        ]
      });

      await Booking.create({
        customerId: defaultCustomer._id,
        providerId: suresh._id,
        categoryId: plumberCatId,
        serviceTitle: 'Geyser Water Inlet Fitting',
        description: 'New water heater needs inlet and outlet pipe connection.',
        preferredDate: new Date(Date.now() + 86400000),
        preferredTime: '14:00',
        address: 'House #402, Lotus Apartments, MG Road',
        city: 'Mangalore',
        pincode: '575001',
        estimatedCost: 500,
        status: 'pending',
        messages: [
          { senderId: defaultCustomer._id, senderName: defaultCustomer.name, senderRole: 'customer', text: 'Please bring teflon tape and extra joints.' }
        ]
      });
      console.log('✅ Sample bookings created for testing');
    }
  } catch (err) {
    console.error('❌ Error seeding admin/users:', err.message);
  }
}

module.exports = seedAdmin;