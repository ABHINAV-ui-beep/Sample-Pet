const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Health = require('../models/Health');

// Get health records by pet ID
router.get('/', async (req, res) => {
  try {
    const { petId } = req.query;
    const records = petId ? await Health.find({ petId }).populate('petId') : await Health.find().populate('petId');
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add health record
router.post('/', async (req, res) => {
  try {
    const { petId, ...rest } = req.body;
    const record = new Health({ petId: new mongoose.Types.ObjectId(petId), ...rest });
    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete health record
router.delete('/:id', async (req, res) => {
  try {
    await Health.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;