const express = require('express');
const router = express.Router();
const { 
  getAllRoads, 
  createRoad, 
  getRoadById,
  updateRoad, 
  deleteRoad 
} = require('../controllers/roadController');

// GET all roads (with optional ?role=driver or ?role=admin query)
router.get('/', getAllRoads);

// CREATE new road
router.post('/', createRoad);

// GET road by ID
router.get('/:id', getRoadById);

// UPDATE road by ID
router.put('/:id', updateRoad);

// DELETE road by ID
router.delete('/:id', deleteRoad);

module.exports = router;
