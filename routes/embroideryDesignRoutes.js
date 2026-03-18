const express = require('express');
const router = express.Router();
const embroideryDesignController = require('../controllers/embroideryDesignController');
const upload = require('../middleware/upload');

// GET all designs
router.get('/', embroideryDesignController.getAllDesigns);

// GET design by ID
router.get('/:id', embroideryDesignController.getDesignById);

// POST add new design (Admin) - Handle both images and ZIP file
router.post('/', upload.fields([
  { name: 'images', maxCount: 5 },
  { name: 'designFile', maxCount: 1 }
]), embroideryDesignController.addDesign);

// GET download design file
router.get('/:id/download', embroideryDesignController.downloadDesignFile);

// POST send design file via email
router.post('/send-email', embroideryDesignController.sendDesignFileEmail);

// PUT update design (Admin)
router.put('/:id', embroideryDesignController.updateDesign);

// DELETE design (Admin)
router.delete('/:id', embroideryDesignController.deleteDesign);

// POST import multiple designs (Admin)
router.post('/import', embroideryDesignController.importDesigns);

module.exports = router;
