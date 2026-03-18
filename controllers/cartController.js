const Cart = require("../models/Cart");

// Get user's cart
exports.getCart = async (req, res) => {
  try {
    const userId = req.user._id;
    
    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = { userId, items: [] };
    }

    res.status(200).json({
      success: true,
      cart: cart.items || [],
      itemCount: cart.items ? cart.items.length : 0
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching cart",
      error: error.message
    });
  }
};

// Add item to cart
exports.addToCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, name, price, quantity = 1, images, type = 'product', selectedMachines } = req.body;

    if (!productId || !name || !price) {
      return res.status(400).json({
        success: false,
        message: "Product ID, name, and price are required"
      });
    }

    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(item => 
      item.productId.toString() === productId.toString()
    );

    if (existingItemIndex > -1) {
      // Update quantity if item exists
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        productId,
        name,
        price,
        quantity,
        images: images || [],
        type,
        selectedMachines: selectedMachines || []
      });
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Item added to cart",
      cart: cart.items,
      itemCount: cart.items.length
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding item to cart",
      error: error.message
    });
  }
};

// Update cart item quantity
exports.updateCartItem = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Product ID and quantity are required"
      });
    }

    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const itemIndex = cart.items.findIndex(item => 
      item.productId.toString() === productId.toString()
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart"
      });
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or negative
      cart.items.splice(itemIndex, 1);
    } else {
      // Update quantity
      cart.items[itemIndex].quantity = quantity;
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Cart updated",
      cart: cart.items,
      itemCount: cart.items.length
    });
  } catch (error) {
    console.error("Update cart error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating cart",
      error: error.message
    });
  }
};

// Remove item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required"
      });
    }

    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    cart.items = cart.items.filter(item => 
      item.productId.toString() !== productId.toString()
    );

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart: cart.items,
      itemCount: cart.items.length
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({
      success: false,
      message: "Error removing item from cart",
      error: error.message
    });
  }
};

// Clear entire cart
exports.clearCart = async (req, res) => {
  try {
    const userId = req.user._id;

    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty",
        cart: [],
        itemCount: 0,
        cleared: true
      });
    }

    cart.items = [];
    await cart.save();

    console.log(`✅ Cart cleared for user: ${userId}`);

    res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      cart: [],
      itemCount: 0,
      cleared: true
    });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({
      success: false,
      message: "Error clearing cart",
      error: error.message,
      cleared: false
    });
  }
};

// Clear cart after order completion (can be called by frontend)
exports.clearCartAfterOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { orderId } = req.body;

    console.log(`🛒 Frontend requesting cart clear after order completion - User: ${userId}, Order: ${orderId}`);

    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      console.log('Cart was already empty or not found');
      return res.status(200).json({
        success: true,
        message: "Cart was already empty",
        cart: [],
        itemCount: 0,
        cleared: true,
        orderId: orderId
      });
    }

    const itemCount = cart.items.length;
    cart.items = [];
    await cart.save();

    console.log(`✅ Cart cleared after order completion - ${itemCount} items removed for user: ${userId}`);

    res.status(200).json({
      success: true,
      message: `Cart cleared successfully - ${itemCount} items removed`,
      cart: [],
      itemCount: 0,
      cleared: true,
      orderId: orderId,
      itemsRemoved: itemCount
    });
  } catch (error) {
    console.error("Clear cart after order error:", error);
    res.status(500).json({
      success: false,
      message: "Error clearing cart after order",
      error: error.message,
      cleared: false
    });
  }
};