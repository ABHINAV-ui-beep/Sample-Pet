const express = require('express');
const router = express.Router();
const Pet = require('../models/Pet');

// Create pet
router.post('/', async (req, res) => {
  try {
    const pet = new Pet(req.body);
    await pet.save();
    res.json(pet);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get pets by owner email
router.get('/', async (req, res) => {
  try {
    const { ownerEmail } = req.query;
    const pets = ownerEmail ? await Pet.find({ ownerEmail }) : await Pet.find();
    res.json(pets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete pet
router.delete('/:id', async (req, res) => {
  try {
    await Pet.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
