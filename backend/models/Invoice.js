const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  amount: { type: Number, required: true },
  status: { type: String, default: 'unpaid' }, // 'paid' or 'unpaid'
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);