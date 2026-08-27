const mongoose = require('mongoose');

const activeUsageSchema = new mongoose.Schema({
  userId: { type: String,
     required: true },
  serviceId: { type: String,
     required: true },
  startTime: { type: Date,
     required: true, 
     default: Date.now }
});

module.exports = mongoose.model('ActiveUsage', activeUsageSchema);
