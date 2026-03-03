const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  ownerEmail: { type: String, required: true },
  name: { type: String, required: true },
  species: { type: String },
  breed: { type: String },
  age: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('Pet', petSchema);
