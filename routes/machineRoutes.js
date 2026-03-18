const express = require('express');
const router = express.Router();
const machineController = require('../controllers/machineController');

// GET all machines
router.get('/', machineController.getAllMachines);

// GET active machines only
router.get('/active', machineController.getActiveMachines);

// GET machine by ID
router.get('/:id', machineController.getMachineById);

// POST add new machine (Admin)
router.post('/', machineController.addMachine);

// PUT update machine (Admin)
router.put('/:id', machineController.updateMachine);

// DELETE machine (Admin)
router.delete('/:id', machineController.deleteMachine);

module.exports = router;
