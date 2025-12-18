const Road = require('../models/Road');

// Get all roads with role-based filtering
const getAllRoads = async (req, res) => {
  try {
    const { role } = req.query;
    let query = {};

    // For drivers: only show roads created in the last 24 hours
    if (role === 'driver') {
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      query.createdAt = { $gte: twentyFourHoursAgo };
    }
    // For admin: show all roads (no filter)

    const roads = await Road.find(query).sort({ createdAt: -1 }); // Newest first
    res.json(roads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a new road
const createRoad = async (req, res) => {
  try {
    const { name, coordinates, status, createdBy } = req.body;
    
    const road = new Road({
      name,
      coordinates,
      currentSpeed: 35 + Math.floor(Math.random() * 30), // Random initial speed
      congestionLevel: 'GREEN',
      history: [],
      status: status || 'ACTIVE',
      createdBy: createdBy || 'anonymous',
    });
    
    const savedRoad = await road.save();
    
    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('roadCreated', savedRoad);
    }
    
    res.status(201).json(savedRoad);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get a single road by ID
const getRoadById = async (req, res) => {
  try {
    const road = await Road.findById(req.params.id);
    if (!road) {
      return res.status(404).json({ error: 'Road not found' });
    }
    res.json(road);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update a road
const updateRoad = async (req, res) => {
  try {
    const { name, status, coordinates } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (status) updateData.status = status;
    if (coordinates) updateData.coordinates = coordinates;
    
    const road = await Road.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!road) {
      return res.status(404).json({ error: 'Road not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('roadUpdated', road);
    }
    
    res.json(road);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete a road
const deleteRoad = async (req, res) => {
  try {
    const road = await Road.findByIdAndDelete(req.params.id);
    
    if (!road) {
      return res.status(404).json({ error: 'Road not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('roadDeleted', { _id: req.params.id });
    }
    
    res.json({ message: 'Road deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getAllRoads, createRoad, getRoadById, updateRoad, deleteRoad };
