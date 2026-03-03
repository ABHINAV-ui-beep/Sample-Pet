const express = require('express');
const router = express.Router();
const Service = require('../models/Service');

// GET /api/services
// Supports query params: q, category, location, minPrice, maxPrice, sort (price_asc|price_desc), page, limit
router.get('/', async (req, res) => {
  try {
    const { q, category, location, minPrice, maxPrice, sort, page = 1, limit = 20 } = req.query;

    // If DB empty and no filters provided, seed defaults
    const hasAnyService = await Service.exists({});
    if (!hasAnyService && !q && !category && !location && !minPrice && !maxPrice) {
      const seed = [
        { name: 'Happy Paws Grooming', category: 'Grooming', location: 'Downtown', price: 100 },
        { name: 'City Vet Hospital', category: 'Vet', location: 'Westside', price: 1000 },
        { name: 'Walkies Pet Care', category: 'Walking', location: 'East End', price: 500 },
        { name: 'PetStay Boarding', category: 'Boarding', location: 'Northside', price: 1500 },
        { name: 'WellPet Health Clinic', category: 'Health Checkup', location: 'Central', price: 1000 }
      ];
      await Service.insertMany(seed);
      const services = await Service.find().sort({ createdAt: -1 });
      return res.json({ total: services.length, page: 1, limit: services.length, data: services });
    }

    const filter = {};
    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }, { location: regex }];
    }
    if (category) filter.category = category;
    if (location) filter.location = location;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let queryBuilder = Service.find(filter);
    if (sort === 'price_asc') queryBuilder = queryBuilder.sort({ price: 1 });
    else if (sort === 'price_desc') queryBuilder = queryBuilder.sort({ price: -1 });
    else queryBuilder = queryBuilder.sort({ createdAt: -1 });

    const total = await Service.countDocuments(filter);
    const skip = (Number(page) - 1) * Number(limit);
    const data = await queryBuilder.skip(skip).limit(Number(limit));

    res.json({ total, page: Number(page), limit: Number(limit), data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/services/:id
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
