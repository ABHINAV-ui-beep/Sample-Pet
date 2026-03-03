const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const Pet = require('../models/Pet');
const Service = require('../models/Service');
const Invoice = require('../models/Invoice');

// Create booking
router.post('/', async (req, res) => {
  try {
    // Accept either direct ObjectId refs or friendly fields from frontend
    let { user, pet, service, userEmail, petName, serviceType, date, time } = req.body;

    // If friendly fields provided, resolve them to ObjectIds
    if ((!user || !pet || !service) && (userEmail && petName && serviceType)) {
      const foundUser = await User.findOne({ email: userEmail });
      if (!foundUser) return res.status(400).json({ message: 'User not found' });

      // find pet by name and ownerEmail
      const foundPet = await Pet.findOne({ name: petName, ownerEmail: userEmail });
      if (!foundPet) return res.status(400).json({ message: 'Pet not found' });

        // Try flexible matching: category, name, description (case-insensitive, partial)
        const esc = serviceType.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(esc, 'i');
        let foundService = await Service.findOne({ $or: [ { category: regex }, { name: regex }, { description: regex }, { location: regex } ] });
        // fallback: try exact matches (older DB entries)
        if (!foundService) foundService = await Service.findOne({ category: serviceType });
        if (!foundService) foundService = await Service.findOne({ name: serviceType });
        if (!foundService) return res.status(400).json({ message: `Service not found for "${serviceType}"` });

      user = foundUser._id;
      pet = foundPet._id;
      service = foundService._id;
    }

    const bookingData = {
      user,
      pet,
      service,
      date: date ? new Date(date) : undefined,
      time,
      status: req.body.status || undefined
    };

    const booking = new Booking(bookingData);
    await booking.save();

    // Auto-create invoice for the booking
    const serviceDoc = await Service.findById(service);
    if (serviceDoc) {
      const invoice = new Invoice({
        user,
        booking: booking._id,
        amount: serviceDoc.price
      });
      await invoice.save();
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get bookings by user
router.get('/', async (req, res) => {
  try {
    const { user, userEmail } = req.query;
    let query = {};
    if (user) query.user = user;
    else if (userEmail) {
      // resolve email to user id if possible
      const foundUser = await User.findOne({ email: userEmail });
      if (foundUser) query.user = foundUser._id;
      else return res.json([]);
    }
    const bookings = await Booking.find(query).populate('pet').populate('service');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update booking status
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!booking) return res.status(404).json({ message: 'Not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
