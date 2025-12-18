const mongoose = require("mongoose");

const roadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  coordinates: {
    type: [[Number]], // [lat, lng]
    required: true
  },
  currentSpeed: {
    type: Number,
    default: 40
  },
  congestionLevel: {
    type: String,
    enum: ["GREEN", "YELLOW", "RED"],
    default: "GREEN"
  },
  status: {
    type: String,
    enum: ["ACTIVE", "INACTIVE", "MAINTENANCE"],
    default: "ACTIVE"
  },
  createdBy: {
    type: String,
    default: "system"
  },
  history: [
    {
      speed: Number,
      congestionLevel: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }
  ]
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

module.exports = mongoose.model("Road", roadSchema);
