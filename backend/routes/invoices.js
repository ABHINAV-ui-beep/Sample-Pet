const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const auth = require('../middleware/auth');

// Protect all invoice endpoints — Billing requires auth
router.use(auth);

// Get invoices for authenticated user
router.get('/', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    const invoices = await Invoice.find({ user: userId }).populate({
      path: 'booking',
      populate: [
        { path: 'service', model: 'Service' },
        { path: 'pet', model: 'Pet' }
      ]
    });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create invoice (set user from token if not provided)
router.post('/', async (req, res) => {
  try {
    const userId = req.user?.id;
    const payload = { ...req.body };
    if (!payload.user && userId) payload.user = userId;
    const invoice = new Invoice(payload);
    await invoice.save();
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark as paid
router.put('/:id/pay', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('booking');
    if (!invoice) return res.status(404).json({ message: 'Not found' });
    // ensure owner can mark paid (or admin) — simple owner check
    if (String(invoice.user) !== String(req.user.id)) return res.status(403).json({ message: 'Forbidden' });
    // Prevent payment until admin confirms the booking
    const booking = invoice.booking;
    if (!booking || String(booking.status || '').toLowerCase() !== 'confirmed') {
      return res.status(400).json({ message: 'Cannot pay before admin confirms the booking' });
    }
    invoice.status = 'Paid';
    await invoice.save();
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;