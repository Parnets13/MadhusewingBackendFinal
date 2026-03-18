const ProductReview = require("../models/ProductReview");

// Get all reviews for a specific product
exports.getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    console.log('Fetching product reviews for:', productId);
    
    const reviews = await ProductReview.find({ productId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    
    console.log('Found product reviews:', reviews.length);
    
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

// Add a new product review
exports.addProductReview = async (req, res) => {
  try {
    console.log('Received product review data:', req.body);
    
    const { name, location, review, rating, productId, orderId, verified, userId } = req.body;

    // Validate required fields
    if (!name || !location || !review || !rating || !productId) {
      return res.status(400).json({ 
        success: false,
        message: "Name, location, review, rating, and productId are required" 
      });
    }

    const newReview = new ProductReview({
      name,
      location,
      review,
      rating: Number(rating),
      productId,
      orderId: orderId || null,
      userId: userId || null,
      verified: verified || false
    });

    await newReview.save();
    console.log('Product review saved successfully:', newReview);
    
    res.status(201).json({ 
      success: true,
      message: "Product review added successfully", 
      data: newReview 
    });
  } catch (error) {
    console.error('Error adding product review:', error);
    res.status(500).json({ 
      success: false,
      error: "Error adding product review",
      details: error.message 
    });
  }
};

// Update a product review
exports.updateProductReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, review } = req.body;

    const updatedFields = {};
    if (rating) updatedFields.rating = rating;
    if (review) updatedFields.review = review;

    const updatedReview = await ProductReview.findByIdAndUpdate(
      id,
      { $set: updatedFields },
      { new: true }
    );

    if (!updatedReview) {
      return res.status(404).json({ 
        success: false,
        message: "Review not found" 
      });
    }

    res.json({ 
      success: true,
      message: "Review updated successfully", 
      data: updatedReview 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: "Error updating review" 
    });
  }
};

// Delete a product review
exports.deleteProductReview = async (req, res) => {
  try {
    const { id } = req.params;
    await ProductReview.findByIdAndDelete(id);
    res.json({ 
      success: true,
      message: "Review deleted successfully" 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: "Error deleting review" 
    });
  }
};
