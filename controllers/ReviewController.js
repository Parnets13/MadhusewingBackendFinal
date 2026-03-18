const Testimonial = require("../models/Review");                

// ✅ Get all testimonials
exports.getAllTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find();
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ error: "Error fetching testimonials" });
  }
};

// ✅ Get reviews by product ID
exports.getReviewsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    console.log('Fetching reviews for productId:', productId);
    
    const reviews = await Testimonial.find({ productId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    
    console.log('Found reviews:', reviews.length);
    console.log('Reviews data:', reviews);
    
    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    res.status(500).json({ 
      success: false,
      error: "Error fetching product reviews" 
    });
  }
};

// ✅ Add a new testimonial
exports.addTestimonial = async (req, res) => {
  try {
    console.log('Received review data:', req.body);
    
    const { name, location, review, rating, productId, orderId, verified } = req.body;
    const image = req.file ? req.file.filename : null;

    // Validate required fields
    if (!name || !location || !review || !rating) {
      return res.status(400).json({ 
        success: false,
        message: "Name, location, review, and rating are required" 
      });
    }

    const newTestimonial = new Testimonial({
      name,
      location,
      review,
      rating: Number(rating),
      image,
      productId: productId || null,
      orderId: orderId || null,
      verified: verified || false
    });

    await newTestimonial.save();
    console.log('Review saved successfully:', newTestimonial);
    
    res.status(201).json({ 
      success: true,
      message: "Review added successfully", 
      data: newTestimonial 
    });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ 
      success: false,
      error: "Error adding review",
      details: error.message 
    });
  }
};

// ✅ Update testimonial (only rating, image, and review)
exports.updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, review } = req.body;
    const image = req.file ? req.file.filename : null;

    const updatedFields = {};
    if (rating) updatedFields.rating = rating;
    if (review) updatedFields.review = review;
    if (image) updatedFields.image = image;

    const updatedTestimonial = await Testimonial.findByIdAndUpdate(
      id,
      { $set: updatedFields },
      { new: true }
    );

    if (!updatedTestimonial) {
      return res.status(404).json({ message: "Testimonial not found" });
    }

    res.json({ message: "Testimonial updated successfully", updatedTestimonial });
  } catch (error) {
    res.status(500).json({ error: "Error updating testimonial" });
  }
};

// ✅ Delete a testimonial
exports.deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    await Testimonial.findByIdAndDelete(id);
    res.json({ message: "Testimonial deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting testimonial" });
  }
};
