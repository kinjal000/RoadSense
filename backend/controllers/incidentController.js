const Incident = require('../models/Incident');

// Get all incidents with role-based filtering
const getAllIncidents = async (req, res) => {
  try {
    const { role } = req.query;
    let query = {};

    // For drivers: only show incidents created in the last 1 hour
    if (role === 'driver') {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      query.createdAt = { $gte: oneHourAgo };
    }
    // For admin: show all incidents (no filter)

    const incidents = await Incident.find(query).sort({ createdAt: -1 }); // Newest first
    res.json(incidents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a new incident
const createIncident = async (req, res) => {
  try {
    const { roadId, type, description, location, reportedBy } = req.body;
    
    const incident = new Incident({
      roadId,
      type,
      description,
      location, // Can be { from, to, displayName } or { lat, lng }
      status: 'OPEN',
      reportedBy: reportedBy || 'anonymous',
    });
    
    const savedIncident = await incident.save();
    
    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('incidentCreated', savedIncident);
    }
    
    res.status(201).json(savedIncident);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get incident by ID
const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    res.json(incident);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update incident
const updateIncident = async (req, res) => {
  try {
    const { status, type, description, location } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (type) updateData.type = type;
    if (description !== undefined) updateData.description = description;
    if (location) updateData.location = location;
    
    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('incidentUpdated', incident);
    }
    
    res.json(incident);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete incident
const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('incidentDeleted', { _id: req.params.id });
    }
    
    res.json({ message: 'Incident deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { 
  getAllIncidents, 
  createIncident, 
  getIncidentById,
  updateIncident, 
  deleteIncident 
};
