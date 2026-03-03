const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Invoice = require('../models/Invoice');

// GET /api/history?user=<id>&userEmail=<email>
// only admins can access full history
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    const { user, userEmail } = req.query;
    let query = {};

    if (user) {
      query.user = user;
    } else if (userEmail) {
      const foundUser = await User.findOne({ email: userEmail });
      if (!foundUser) return res.json([]);
      query.user = foundUser._id;
    }

    const bookings = await Booking.find(query)
      .populate('user', 'name email')
      .populate('pet')
      .populate('service');

    // attach invoice data if present
    const bookingsWithInvoices = await Promise.all(
      bookings.map(async (b) => {
        const inv = await Invoice.findOne({ booking: b._id });
        return { ...b.toObject(), invoice: inv || null };
      })
    );

    res.json(bookingsWithInvoices);
  } catch (err) {
    console.error('History route error:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
