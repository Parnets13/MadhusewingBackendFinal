const express = require('express');
const router = express.Router();

// Import all route files
const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const categoryRoutes = require('./categoryRoutes');
const brandRoutes = require('./BrandRoutes');
const bannerRoutes = require('./bannerRoutes');
const serviceRequestRoutes = require('./serviceRequestRoutes');
const reviewRoutes = require('./ReviewRoutes');
const productReviewRoutes = require('./ProductReviewRoutes');
const content1Routes = require('./content1Routes');
const imageRoutes = require('./imageRoutes');
const adminRoutes = require('./adminRoutes');
const orderRoutes = require('./orderRoutes'); 
const jobRoutes = require('./jobRoutes');
const technicianRoutes = require('./technicianRoutes');
const salesRoutes = require('./SalesRoutes');
const userProfileRoutes = require('./userProfileRoutes'); 
const phonepeRoutes = require('./PhonepeRoutes');
const embroideryDesignRoutes = require('./embroideryDesignRoutes');
const machineRoutes = require('./machineRoutes');
const cartRoutes = require('./cartRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/brands', brandRoutes);
router.use('/banner', bannerRoutes);
router.use('/service-requests', serviceRequestRoutes);
router.use('/reviews', reviewRoutes);
router.use('/product-reviews', productReviewRoutes);
router.use('/content1', content1Routes);
router.use('/images', imageRoutes);
router.use('/admin', adminRoutes);
router.use('/orders', orderRoutes);    
router.use('/jobs', jobRoutes);
router.use('/technicians', technicianRoutes);
router.use('/sales', salesRoutes);
router.use('/user', userProfileRoutes); 
router.use('/phonepe', phonepeRoutes);
router.use('/embroidery-designs', embroideryDesignRoutes);
router.use('/machines', machineRoutes);
router.use('/cart', cartRoutes);

module.exports = router;
