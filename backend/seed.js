require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const Parcel = require('./models/Parcel');

const SEED_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Anand Express Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
  {
    name: 'Vadodara East Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub (Maintenance)',
    city: 'Surat',
    pincode: '395001',
    isOperational: false,
  },
];

async function seedDatabase() {
  await connectDB();

  // 1. Seed Hubs (at least 3, with one non-operational)
  const existingHubCount = await Hub.countDocuments();
  let hubs;
  if (existingHubCount === 0) {
    hubs = await Hub.insertMany(SEED_HUBS);
    console.log(`Seeded ${hubs.length} hubs.`);
  } else {
    hubs = await Hub.find();
    console.log(`Hubs already present (${hubs.length}). Skipping hub insert.`);
  }

  // 2. Seed Delivery Agent directly in MongoDB (role: 'agent')
  let agent = await Customer.findOne({ email: 'agent@swiftparcel.in' });
  if (!agent) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    agent = await Customer.create({
      name: 'Rohan Mehta (Agent)',
      email: 'agent@swiftparcel.in',
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log('Seeded agent account: agent@swiftparcel.in / Agent@123');
  }

  // 3. Seed Sample Customer
  let customer = await Customer.findOne({ email: 'priyanshi@swiftparcel.in' });
  if (!customer) {
    const hashedPassword = await bcrypt.hash('Customer@123', 10);
    customer = await Customer.create({
      name: 'Priyanshi Bhatt',
      email: 'priyanshi@swiftparcel.in',
      password: hashedPassword,
      phone: '9876501234',
      role: 'customer',
    });
    console.log('Seeded customer account: priyanshi@swiftparcel.in / Customer@123');
  }

  // 4. Seed sample parcels across statuses if customer has none
  const existingParcels = await Parcel.countDocuments({ customerId: customer._id });
  if (existingParcels === 0 && hubs.length > 0) {
    const operationalHub = hubs.find((h) => h.isOperational) || hubs[0];
    const sampleParcels = [
      {
        trackingId: 'SP202612081001',
        customerId: customer._id,
        originHubId: operationalHub._id,
        destinationCity: 'Mumbai',
        weightKg: 2,
        serviceType: 'express',
        charge: 135,
        status: 'booked',
      },
      {
        trackingId: 'SP202612081002',
        customerId: customer._id,
        originHubId: operationalHub._id,
        destinationCity: 'Pune',
        weightKg: 3.5,
        serviceType: 'standard',
        charge: 120,
        status: 'in-transit',
      },
      {
        trackingId: 'SP202612081003',
        customerId: customer._id,
        originHubId: operationalHub._id,
        destinationCity: 'Rajkot',
        weightKg: 1.5,
        serviceType: 'express',
        charge: 120,
        status: 'out-for-delivery',
      },
      {
        trackingId: 'SP202612081004',
        customerId: customer._id,
        originHubId: operationalHub._id,
        destinationCity: 'Gandhinagar',
        weightKg: 4,
        serviceType: 'standard',
        charge: 130,
        status: 'delivered',
      },
      {
        trackingId: 'SP202612081005',
        customerId: customer._id,
        originHubId: operationalHub._id,
        destinationCity: 'Jaipur',
        weightKg: 1,
        serviceType: 'standard',
        charge: 70,
        status: 'cancelled',
      },
    ];
    await Parcel.insertMany(sampleParcels);
    console.log(`Seeded ${sampleParcels.length} sample parcels for ${customer.email}.`);
  }

  await mongoose.disconnect();
  console.log('Seeding complete.');
}

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
