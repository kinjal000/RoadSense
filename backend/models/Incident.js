const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  roadId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Road', 
    required: false 
  },
  type: { 
    type: String, 
    enum: ['ACCIDENT', 'BLOCK', 'SLOW', 'CONSTRUCTION', 'WEATHER', 'BREAKDOWN', 'POLICE', 'OTHER'], 
    required: true 
  },
  description: { 
    type: String, 
    default: '' 
  },
  location: {
    from: String,
    to: String,
    displayName: String,
    lat: Number,
    lng: Number
  },
  status: { 
    type: String, 
    enum: ['OPEN', 'CLEARED', 'VERIFIED'], 
    default: 'OPEN' 
  },
  reportedBy: { 
    type: String, 
    default: 'anonymous' 
  },
  reminderAt: { 
    type: Date 
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

module.exports = mongoose.model('Incident', incidentSchema);
