const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({

  id: { type: String, required: true,
     unique: true },
  name: { type: String, required: true },

  capacity: { type: Number,
     required: true },


  activeUsers: { type: Number, default: 0 },

  firstHourRate: { type: Number,
     required: true },

  additionalHourRate: { type: Number, 
    required: true }
});

module.exports = mongoose.model('Service', serviceSchema);
