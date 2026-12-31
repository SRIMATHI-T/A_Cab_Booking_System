const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const calculateFare = require('./calculateFare');

const seedVehicles = [
  {
    vehicleName: 'Swift Dzire Hatchback',
    vehicleType: 'Mini',
    registrationNumber: 'KA01AB1024',
    seatingCapacity: 4,
    pricePerKm: 12,
    image: '/images/mini.jpg',
    description:
      'Compact, fuel-efficient hatchback perfect for quick city commutes, solo rides, and budget-friendly daily trips with full AC comfort.',
    availabilityStatus: 'Available',
  },
  {
    vehicleName: 'Hyundai Grand i10 Nios',
    vehicleType: 'Mini',
    registrationNumber: 'KA05CD2048',
    seatingCapacity: 4,
    pricePerKm: 11,
    image: '/images/mini.jpg',
    description:
      'Nimble city mini cab offering effortless parking, smooth suspension, clean interiors, and reliable air conditioning for urban travel.',
    availabilityStatus: 'Available',
  },
  {
    vehicleName: 'Honda City Executive',
    vehicleType: 'Sedan',
    registrationNumber: 'KA03EF3312',
    seatingCapacity: 4,
    pricePerKm: 15,
    image: '/images/sedan.jpg',
    description:
      'Spacious executive sedan with plush legroom, generous boot space, and whisper-quiet highway performance ideal for airport transfers.',
    availabilityStatus: 'Available',
  },
  {
    vehicleName: 'Hyundai Verna Turbo',
    vehicleType: 'Sedan',
    registrationNumber: 'KA02GH4420',
    seatingCapacity: 4,
    pricePerKm: 16,
    image: '/images/sedan.jpg',
    description:
      'Refined modern sedan featuring ventilated seats, USB fast charging, rear AC vents, and smooth suspension for business and family trips.',
    availabilityStatus: 'Available',
  },
  {
    vehicleName: 'Toyota Innova Crysta',
    vehicleType: 'SUV',
    registrationNumber: 'KA04IJ5589',
    seatingCapacity: 7,
    pricePerKm: 22,
    image: '/images/suv.jpg',
    description:
      'Comfortable 7-seater family SUV built for outstation road trips, group airport pickups, and long-distance journeys with ample luggage room.',
    availabilityStatus: 'Available',
  },
  {
    vehicleName: 'Mahindra XUV700 AX',
    vehicleType: 'SUV',
    registrationNumber: 'KA09KL6671',
    seatingCapacity: 7,
    pricePerKm: 24,
    image: '/images/suv.jpg',
    description:
      'Premium 7-seat SUV equipped with panoramic sunroof, dual-zone climate control, and advanced safety features for effortless highway travel.',
    availabilityStatus: 'Unavailable',
  },
  {
    vehicleName: 'Mercedes-Benz E-Class',
    vehicleType: 'Luxury',
    registrationNumber: 'KA01MN7700',
    seatingCapacity: 4,
    pricePerKm: 45,
    image: '/images/luxury.jpg',
    description:
      'Flagship chauffeur-driven luxury saloon delivering unmatched elegance, leather lounge seating, ambient lighting, and VIP hospitality.',
    availabilityStatus: 'Available',
  },
  {
    vehicleName: 'BMW 5 Series Executive',
    vehicleType: 'Luxury',
    registrationNumber: 'KA03PQ8899',
    seatingCapacity: 4,
    pricePerKm: 42,
    image: '/images/luxury.jpg',
    description:
      'Sleek luxury business sedan perfect for corporate executives, weddings, and special occasions requiring first-class comfort and punctuality.',
    availabilityStatus: 'Available',
  },
];

const seed = async () => {
  try {
    await connectDB();

    // Upsert Admin User
    let admin = await User.findOne({ email: 'admin@swiftcab.com' });
    if (!admin) {
      admin = await User.create({
        name: 'SwiftCab Admin',
        email: 'admin@swiftcab.com',
        phone: '9876543210',
        password: 'Admin@123',
        role: 'admin',
      });
      console.log('Seeded admin user: admin@swiftcab.com / Admin@123');
    } else {
      console.log('Admin user already exists');
    }

    // Upsert Demo Customer
    let customer = await User.findOne({ email: 'user@swiftcab.com' });
    if (!customer) {
      customer = await User.create({
        name: 'Aarav Sharma',
        email: 'user@swiftcab.com',
        phone: '9123456789',
        password: 'User@123',
        role: 'user',
      });
      console.log('Seeded demo user: user@swiftcab.com / User@123');
    } else {
      console.log('Demo user already exists');
    }

    // Upsert Vehicles
    const savedVehicles = [];
    for (const v of seedVehicles) {
      let existing = await Vehicle.findOne({ registrationNumber: v.registrationNumber });
      if (!existing) {
        existing = await Vehicle.create(v);
        console.log(`Added vehicle: ${existing.vehicleName} (${existing.registrationNumber})`);
      }
      savedVehicles.push(existing);
    }

    // Seed sample bookings only if none exist yet
    const existingBookings = await Booking.countDocuments();
    if (existingBookings === 0 && savedVehicles.length >= 5) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 5);
      const lastWeek = new Date(today);
      lastWeek.setDate(today.getDate() - 4);

      const sampleBookings = [
        {
          userId: customer._id,
          vehicleId: savedVehicles[2]._id, // Honda City Executive (15/km)
          pickupLocation: 'Indiranagar Metro Station',
          dropLocation: 'Kempegowda International Airport',
          journeyDate: tomorrow,
          journeyTime: '08:30',
          distance: 38,
          estimatedFare: calculateFare(38, savedVehicles[2].pricePerKm),
          bookingStatus: 'Confirmed',
        },
        {
          userId: customer._id,
          vehicleId: savedVehicles[0]._id, // Swift Dzire (12/km)
          pickupLocation: 'Koramangala 4th Block',
          dropLocation: 'MG Road',
          journeyDate: nextWeek,
          journeyTime: '14:00',
          distance: 12,
          estimatedFare: calculateFare(12, savedVehicles[0].pricePerKm),
          bookingStatus: 'Pending',
        },
        {
          userId: customer._id,
          vehicleId: savedVehicles[4]._id, // Innova Crysta (22/km)
          pickupLocation: 'Whitefield Tech Park',
          dropLocation: 'Mysore Palace',
          journeyDate: lastWeek,
          journeyTime: '06:00',
          distance: 160,
          estimatedFare: calculateFare(160, savedVehicles[4].pricePerKm),
          bookingStatus: 'Completed',
        },
      ];

      await Booking.insertMany(sampleBookings);
      console.log(`Seeded ${sampleBookings.length} sample bookings`);
    } else {
      console.log(`Skipped sample bookings (existing count: ${existingBookings})`);
    }

    console.log('Seed completed successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seed();
