const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../models/User');
const Service = require('../models/Service');
const Pet = require('../models/Pet');
const Booking = require('../models/Booking');
const Invoice = require('../models/Invoice');

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/petcare';
  await mongoose.connect(uri);
  console.log('Connected to', uri);

  // Clear small collections
  await User.deleteMany({});
  await Service.deleteMany({});
  await Pet.deleteMany({});
  await Booking.deleteMany({});
  await Invoice.deleteMany({});

  // Create admin user and a sample user
  const bcrypt = require('bcryptjs');
  const adminPass = await bcrypt.hash('admin123', 10);
  const userPass = await bcrypt.hash('user1234', 10);

  await User.create([
    { name: 'Admin User', email: 'admin@gmail.com', password: adminPass, role: 'admin' },
    { name: 'Pet Owner', email: 'user@gmail.com', password: userPass, role: 'user' }
  ]);

  await Service.insertMany([
    { name: 'Happy Paws Grooming', category: 'Grooming', location: 'Downtown', price: 100 },
    { name: 'City Vet Hospital', category: 'Vet', location: 'Westside', price: 1000 },
    { name: 'Walkies Pet Care', category: 'Walking', location: 'East End', price: 500 },
    { name: 'PetStay Boarding', category: 'Boarding', location: 'Northside', price: 1500 },
    { name: 'WellPet Health Clinic', category: 'Health Checkup', location: 'Central', price: 1000 }
  ]);

  // Get created users and services
  const users = await User.find();
  const services = await Service.find();
  const user = users.find(u => u.email === 'user@gmail.com');
  const admin = users.find(u => u.email === 'admin@gmail.com');

  // Create sample pets
  const pets = await Pet.insertMany([
    { name: 'Buddy', species: 'Dog', breed: 'Golden Retriever', age: 3, ownerEmail: user.email },
    { name: 'Luna', species: 'Cat', breed: 'Siamese', age: 2, ownerEmail: user.email }
  ]);

  // Create sample bookings
  const bookings = await Booking.insertMany([
    { 
      user: user._id, 
      pet: pets[0]._id, 
      service: services[0]._id, 
      date: new Date('2024-01-15'), 
      status: 'Completed' 
    },
    { 
      user: user._id, 
      pet: pets[1]._id, 
      service: services[1]._id, 
      date: new Date('2024-01-20'), 
      status: 'Completed' 
    },
    { 
      user: user._id, 
      pet: pets[0]._id, 
      service: services[2]._id, 
      date: new Date('2024-01-25'), 
      status: 'Pending' 
    }
  ]);

  // Create sample invoices
  await Invoice.insertMany([
    { 
      user: user._id, 
      booking: bookings[0]._id, 
      amount: services[0].price, 
      status: 'Paid' 
    },
    { 
      user: user._id, 
      booking: bookings[1]._id, 
      amount: services[1].price, 
      status: 'Unpaid' 
    },
    { 
      user: user._id, 
      booking: bookings[2]._id, 
      amount: services[2].price, 
      status: 'Pending' 
    }
  ]);

  console.log('Seed complete');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
