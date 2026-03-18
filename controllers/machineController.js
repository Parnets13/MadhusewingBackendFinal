const Machine = require('../models/Machine');

// Get all machines
const getAllMachines = async (req, res) => {
  try {
    const machines = await Machine.find().sort({ name: 1 });
    res.status(200).json({ 
      success: true,
      count: machines.length,
      machines 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error fetching machines', 
      error: error.message 
    });
  }
};

// Get active machines only
const getActiveMachines = async (req, res) => {
  try {
    const machines = await Machine.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({ 
      success: true,
      count: machines.length,
      machines 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error fetching active machines', 
      error: error.message 
    });
  }
};

// Get machine by ID
const getMachineById = async (req, res) => {
  try {
    const { id } = req.params;
    const machine = await Machine.findById(id);
    
    if (!machine) {
      return res.status(404).json({ 
        success: false,
        message: 'Machine not found' 
      });
    }
    
    res.status(200).json({ 
      success: true,
      data: machine 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error fetching machine', 
      error: error.message 
    });
  }
};

// Add a new machine (Admin)
const addMachine = async (req, res) => {
  try {
    const { name, format, price, description, isActive } = req.body;

    const newMachine = new Machine({
      name,
      format,
      price: parseFloat(price),
      description,
      isActive: isActive !== undefined ? isActive : true
    });

    await newMachine.save();
    
    res.status(201).json({ 
      success: true,
      message: 'Machine added successfully', 
      machine: newMachine 
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        message: 'Machine with this name already exists' 
      });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        success: false,
        message: 'Validation Error', 
        error: error.message 
      });
    }
    res.status(500).json({ 
      success: false,
      message: 'Error adding machine', 
      error: error.message 
    });
  }
};

// Update machine (Admin)
const updateMachine = async (req, res) => {
  try {
    const updatedMachine = await Machine.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!updatedMachine) {
      return res.status(404).json({ 
        success: false,
        message: 'Machine not found' 
      });
    }
    
    res.status(200).json({ 
      success: true,
      message: 'Machine updated successfully', 
      machine: updatedMachine 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error updating machine', 
      error: error.message 
    });
  }
};

// Delete machine (Admin)
const deleteMachine = async (req, res) => {
  try {
    const deletedMachine = await Machine.findByIdAndDelete(req.params.id);
    
    if (!deletedMachine) {
      return res.status(404).json({ 
        success: false,
        message: 'Machine not found' 
      });
    }
    
    res.status(200).json({ 
      success: true,
      message: 'Machine deleted successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error deleting machine', 
      error: error.message 
    });
  }
};

module.exports = {
  getAllMachines,
  getActiveMachines,
  getMachineById,
  addMachine,
  updateMachine,
  deleteMachine
};
