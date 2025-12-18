const express = require('express');
const router = express.Router();
const { 
  getAllIncidents, 
  createIncident, 
  getIncidentById,
  updateIncident, 
  deleteIncident 
} = require('../controllers/incidentController');

// GET all incidents (with optional ?role=driver or ?role=admin query)
router.get('/', getAllIncidents);

// CREATE new incident
router.post('/', createIncident);

// GET incident by ID
router.get('/:id', getIncidentById);

// UPDATE incident by ID
router.put('/:id', updateIncident);

// DELETE incident by ID
router.delete('/:id', deleteIncident);

module.exports = router;
