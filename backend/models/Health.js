const mongoose = require('mongoose');

const healthSchema = new mongoose.Schema({
  petId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  type: { type: String, required: true }, // e.g., Vaccination, Checkup
  detail: { type: String, required: true },
  date: { type: String, required: true },
  vet: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Health', healthSchema);