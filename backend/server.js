const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors')
require('dotenv').config();

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const servicesRoutes = require('./routes/services');
const petsRoutes = require('./routes/pets');
const bookingsRoutes = require('./routes/bookings');
const healthRoutes = require('./routes/health');
const invoicesRoutes = require('./routes/invoices');
const adminRoutes = require('./routes/admin');
const historyRoutes = require('./routes/history');

const app = express();
app.use(express.json());

app.use(cors());

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/petcare')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// Routes
app.use('/api', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/pets', petsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/invoices', invoicesRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => res.send('Petcare backend is running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));