const EmbroideryDesign = require('../models/EmbroideryDesign');

// Get all embroidery designs
const getAllDesigns = async (req, res) => {
  try {
    const designs = await EmbroideryDesign.find().sort({ createdAt: -1 });
    res.status(200).json({ 
      success: true,
      count: designs.length,
      designs 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error fetching designs', 
      error: error.message 
    });
  }
};

// Get design by ID
const getDesignById = async (req, res) => {
  try {
    const { id } = req.params;
    const design = await EmbroideryDesign.findById(id);
    
    if (!design) {
      return res.status(404).json({ 
        success: false,
        message: 'Design not found' 
      });
    }
    
    res.status(200).json({ 
      success: true,
      data: design 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error fetching design', 
      error: error.message 
    });
  }
};

// Add a new design (Admin)
const addDesign = async (req, res) => {
  try {
    const designData = {
      name: req.body.name,
      designCode: req.body.designCode,
      discount: req.body.discount,
      description: req.body.description,
      category: req.body.category,
      isFeatured: req.body.isFeatured === 'true',
      isNewDesign: req.body.isNewDesign === 'true', // Updated field name
      dimensions: typeof req.body.dimensions === 'string' 
        ? JSON.parse(req.body.dimensions) 
        : req.body.dimensions,
      stitchDetails: typeof req.body.stitchDetails === 'string' 
        ? JSON.parse(req.body.stitchDetails) 
        : req.body.stitchDetails,
      tags: typeof req.body.tags === 'string' 
        ? JSON.parse(req.body.tags) 
        : req.body.tags,
      compatibleMachines: typeof req.body.compatibleMachines === 'string' 
        ? JSON.parse(req.body.compatibleMachines) 
        : req.body.compatibleMachines,
    };

    // Handle images
    if (req.files && req.files.images && req.files.images.length > 0) {
      designData.images = req.files.images.map(file => ({ url: file.filename }));
    } else if (req.body.existingImages) {
      const existingImagesArray = Array.isArray(req.body.existingImages) 
        ? req.body.existingImages 
        : [req.body.existingImages];
      designData.images = existingImagesArray.map(img => ({ url: img }));
    } else {
      designData.images = [];
    }

    // Handle ZIP file
    if (req.files && req.files.designFile && req.files.designFile.length > 0) {
      const zipFile = req.files.designFile[0];
      designData.designFile = {
        filename: zipFile.filename,
        originalName: zipFile.originalname,
        path: zipFile.path
      };
    }

    const newDesign = new EmbroideryDesign(designData);
    await newDesign.save();
    
    res.status(201).json({ 
      success: true,
      message: 'Design added successfully', 
      design: newDesign 
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        success: false,
        message: 'Validation Error', 
        error: error.message 
      });
    }
    res.status(500).json({ 
      success: false,
      message: 'Error adding design', 
      error: error.message 
    });
  }
};

// Update design (Admin)
const updateDesign = async (req, res) => {
  try {
    const updatedDesign = await EmbroideryDesign.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true }
    );
    
    if (!updatedDesign) {
      return res.status(404).json({ 
        success: false,
        message: 'Design not found' 
      });
    }
    
    res.status(200).json({ 
      success: true,
      message: 'Design updated successfully', 
      design: updatedDesign 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error updating design', 
      error: error.message 
    });
  }
};

// Delete design (Admin)
const deleteDesign = async (req, res) => {
  try {
    const deletedDesign = await EmbroideryDesign.findByIdAndDelete(req.params.id);
    
    if (!deletedDesign) {
      return res.status(404).json({ 
        success: false,
        message: 'Design not found' 
      });
    }
    
    res.status(200).json({ 
      success: true,
      message: 'Design deleted successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error deleting design', 
      error: error.message 
    });
  }
};

// Import multiple designs (Admin)
const importDesigns = async (req, res) => {
  try {
    const { designs } = req.body;
    
    if (!designs || !Array.isArray(designs)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid designs data' 
      });
    }

    const result = await EmbroideryDesign.insertMany(designs);
    
    res.status(201).json({ 
      success: true,
      message: 'Designs imported successfully',
      count: result.length
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error importing designs', 
      error: error.message 
    });
  }
};

// Download design file
const downloadDesignFile = async (req, res) => {
  try {
    const { id } = req.params;
    const design = await EmbroideryDesign.findById(id);
    
    if (!design) {
      return res.status(404).json({ 
        success: false,
        message: 'Design not found' 
      });
    }
    
    if (!design.designFile || !design.designFile.path) {
      return res.status(404).json({ 
        success: false,
        message: 'Design file not available' 
      });
    }
    
    const path = require('path');
    const fs = require('fs');
    const filePath = path.join(__dirname, '..', design.designFile.path);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ 
        success: false,
        message: 'Design file not found on server' 
      });
    }
    
    // Set headers for download
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${design.designFile.originalName}"`);
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error downloading design file', 
      error: error.message 
    });
  }
};

// Send design file via email after purchase
const sendDesignFileEmail = async (req, res) => {
  try {
    const { designId, userEmail, userName, orderNumber, selectedMachines } = req.body;
    
    if (!designId || !userEmail || !userName || !orderNumber) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    const design = await EmbroideryDesign.findById(designId);
    
    if (!design) {
      return res.status(404).json({ 
        success: false,
        message: 'Design not found' 
      });
    }
    
    if (!design.designFile || !design.designFile.path) {
      return res.status(404).json({ 
        success: false,
        message: 'Design file not available' 
      });
    }
    
    const path = require('path');
    const fs = require('fs');
    const filePath = path.join(__dirname, '..', design.designFile.path);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ 
        success: false,
        message: 'Design file not found on server' 
      });
    }
    
    // Calculate total price
    const machinePrice = selectedMachines ? selectedMachines.reduce((sum, m) => sum + (m.price || 0), 0) : 0;
    const total = machinePrice; // Total is only from machines
    
    // Prepare email with attachment
    const { sendEmail, getEmbroideryDesignPurchaseEmailTemplate } = require('../utils/email');
    
    const emailHtml = getEmbroideryDesignPurchaseEmailTemplate(
      orderNumber,
      userName,
      {
        designName: design.name,
        designCode: design.designCode,
        machines: selectedMachines || [],
        total: total
      }
    );
    
    await sendEmail({
      email: userEmail,
      subject: `Your Embroidery Design - ${design.name} (Order #${orderNumber})`,
      html: emailHtml,
      attachments: [
        {
          filename: design.designFile.originalName,
          path: filePath
        }
      ]
    });
    
    res.status(200).json({
      success: true,
      message: 'Design file sent to email successfully'
    });
    
  } catch (error) {
    console.error('Error sending design file email:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error sending design file email', 
      error: error.message 
    });
  }
};

module.exports = {
  getAllDesigns,
  getDesignById,
  addDesign,
  updateDesign,
  deleteDesign,
  importDesigns,
  downloadDesignFile,
  sendDesignFileEmail
};
