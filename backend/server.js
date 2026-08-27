const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const User = require('./models/User');
const Service = require('./models/Service');
const ActiveUsage = require('./models/ActiveUsage');

const app = express();
app.use(cors());
app.use(express.json());

// connecting to mongodb 

mongoose.connect('mongodb+srv://vishnugupta0611_db_user:2tFi0UcRrbzJYHVM@cluster0.ktsupnx.mongodb.net/')
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch(err => console.error('MongoDB connection error:', err));

// we are generating random user id so that we can also create multiple users with same name 

const generateId = () => Math.random().toString(36).substring(2, 9);

// this is post api when user choose a service so ask name to the user and then create a user so that we can track the usage of service
app.post('/api/users', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const userId = generateId();
    const newUser = await User.create({ userId, name });
    
    res.status(201).json(newUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// this api is used to get all services that are available in our service

app.get('/api/services', async (req, res) => {
  try {
    const services = await Service.find({}, '-_id -__v'); // Exclude Mongo IDs
    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// this api is used to start using a service

app.post('/api/usage/start', async (req, res) => {
  try {
    const { userId, serviceId } = req.body;
    if (!userId || !serviceId) {
      return res.status(400).json({ error: 'Missing userId or serviceId' });
    }

    const service = await Service.findOne({ id: serviceId });
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // we are checking capacity here 
    if (service.activeUsers >= service.capacity) {


      return res.status(400).json({ error: 'Service is currently full.' });
    }

    // Check if user is already using this service
    const existingUsage = await ActiveUsage.findOne({ userId, serviceId });

    if (existingUsage) {
      return res.status(400).json({ error: 'You are already using this service.' });
    }

    // Create usage record
    const usage = await ActiveUsage.create({ userId, serviceId });
    
    // Increment active users
    service.activeUsers += 1;
    await service.save();

    res.status(200).json({ message: 'Usage started successfully', startTime: usage.startTime });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET we are geeting user id that is passed in the params 
app.get('/api/usage/active/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const usage = await ActiveUsage.findOne({ userId });
    if (!usage) {
      return res.status(200).json(null);
    }
    res.status(200).json(usage);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/usage/checkout
app.post('/api/usage/checkout', async (req, res) => {
  try {
    const { userId, serviceId } = req.body;
    if (!userId || !serviceId) {
      return res.status(400).json({ error: 'Missing userId or serviceId' });
    }

    // Find the usage record
    const usage = await ActiveUsage.findOne({ userId, serviceId });
    if (!usage) {
      return res.status(404).json({ error: 'No active usage found for this user and service.' });
    }

    const service = await Service.findOne({ id: serviceId });
    const user = await User.findOne({ userId });

    const endTime = new Date();
    const startTime = usage.startTime;

    // Calculate duration in milliseconds, then hours
    const durationMs = endTime - startTime;
    const durationHours = durationMs / (1000 * 60 * 60);
    const durationMinutes = Math.round(durationMs / (1000 * 60));

    // Round up to the nearest complete hour
    const billableHours = Math.ceil(durationHours);
    let totalPrice = 0;

    if (billableHours > 0) {
      totalPrice = service.firstHourRate; // For the first hour
      if (billableHours > 1) {
        totalPrice += (billableHours - 1) * service.additionalHourRate; // For additional hours
      }
    }

    // Decrease active users
    service.activeUsers = Math.max(0, service.activeUsers - 1);
    await service.save();

    // Delete usage record
    await ActiveUsage.deleteOne({ _id: usage._id });

    // Create a simple bill object
    const bill = {
      userName: user ? user.name : 'Unknown User',
      serviceName: service.name,
      startTime,
      endTime,
      durationMinutes,
      billableHours,
      totalPrice
    };

    res.status(200).json(bill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
