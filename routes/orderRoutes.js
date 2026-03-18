const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const Order = require("../models/Order");
const Counter = require("../models/Counter");
const EmbroideryDesign = require("../models/EmbroideryDesign");
const { sendEmail, getOrderStatusEmailTemplate, getOrderConfirmationEmailTemplate, getAdminOrderNotificationTemplate, getEmbroideryDesignPurchaseEmailTemplate } = require('../utils/email-optimized');
const { monitor } = require('../utils/performance');
const { orderLimiter } = require('../middleware/rateLimiter');

// Input validation middleware
const validateOrderInput = (req, res, next) => {
  console.log('🔍 VALIDATION MIDDLEWARE - Validating order input');
  console.log('📥 Request body keys:', Object.keys(req.body));
  
  const requiredFields = [
    "fullName", 
    "phone", 
    "street", 
    "city", 
    "state", 
    "zip", 
    "cartItems",
    "subtotal",
   
    "total",
    "paymentMethod"
  ];
  
  const missingFields = requiredFields.filter(field => !req.body[field]);

  if (missingFields.length > 0) {
    console.log('❌ VALIDATION FAILED - Missing fields:', missingFields);
    return res.status(400).json({
      success: false,
      message: `Missing required fields: ${missingFields.join(", ")}`,
    });
  }

  if (!Array.isArray(req.body.cartItems) || req.body.cartItems.length === 0) {
    console.log('❌ VALIDATION FAILED - Invalid cart items');
    return res.status(400).json({
      success: false,
      message: "Cart items must be a non-empty array",
    });
  }

  // Validate each cart item
  for (const item of req.body.cartItems) {
    if (!item.productId || !item.name || !item.quantity || !item.price) {
      console.log('❌ VALIDATION FAILED - Invalid cart item:', item);
      return res.status(400).json({
        success: false,
        message: "Each cart item must have productId, name, quantity, and price",
      });
    }
  }

  // Validate numerical values
  if (isNaN(req.body.subtotal)  || isNaN(req.body.total)) {
    console.log('❌ VALIDATION FAILED - Invalid numerical values');
    return res.status(400).json({
      success: false,
      message: "Subtotal, shipping, and total must be valid numbers",
    });
  }
  
  console.log('✅ VALIDATION PASSED - All fields valid');
  next();
};

// Create a New Order (Protected route)
router.post("/", protect, orderLimiter, validateOrderInput, async (req, res) => {
  monitor.start('order-creation');
  console.log('🚀 ORDER ROUTE CALLED - POST /api/orders');
  console.log('📥 Request body keys:', Object.keys(req.body));
  console.log('👤 User:', req.user?._id);
  
  try {
    console.log('📦 Creating new order with data:', {
      userId: req.user._id,
      fullName: req.body.fullName,
      cartItems: req.body.cartItems?.length,
      total: req.body.total,
      paymentMethod: req.body.paymentMethod
    });

    // Get next order number
    console.log('📊 Getting next order number...');
    const counter = await Counter.findOneAndUpdate(
      { name: 'orderNumber' },
      { $inc: { seq: 1 } },
      { upsert: true, new: true }
    );

    console.log('📊 Counter updated:', {
      counterExists: !!counter,
      seq: counter?.seq,
      name: counter?.name
    });

    const orderData = {
      ...req.body,
      orderNumber: counter.seq || 1,
      userId: req.user._id,
      status: req.body.status || "Pending",
      paymentStatus: req.body.paymentStatus || "Pending",
      createdAt: new Date()
    };

    console.log('📋 Order data prepared:', {
      orderNumber: orderData.orderNumber,
      userId: orderData.userId,
      cartItemsCount: orderData.cartItems?.length
    });

    const newOrder = new Order(orderData);
    console.log('🔨 Order model created, attempting to save...');
    
    // Check for validation errors before saving
    const validationError = newOrder.validateSync();
    if (validationError) {
      console.error('❌ Validation error before save:', validationError);
      throw validationError;
    }
    
    let savedOrder;
    try {
      savedOrder = await newOrder.save();
      console.log('✅ Order saved successfully:', {
        orderId: savedOrder?._id,
        orderNumber: savedOrder?.orderNumber,
        hasId: !!savedOrder?._id,
        savedOrderType: typeof savedOrder
      });
    } catch (saveError) {
      console.error('❌ Error during order save:', {
        error: saveError.message,
        code: saveError.code,
        name: saveError.name,
        stack: saveError.stack
      });
      throw saveError;
    }

    if (!savedOrder || !savedOrder._id) {
      throw new Error('Order was not saved properly - no _id returned');
    }

    console.log('✅ Order created successfully:', {
      orderId: savedOrder._id,
      orderNumber: savedOrder.orderNumber,
      transactionId: req.body.transactionId,
      userId: req.user._id
    });

    // Return order response immediately for faster user experience
    const plainOrder = savedOrder.toObject(); // Convert mongoose document to plain object
    
    const orderResponse = {
      success: true,
      message: "Order created successfully",
      order: plainOrder,
      data: plainOrder, // Add data field for compatibility
      result: plainOrder, // Some frontends expect 'result'
      _id: plainOrder._id, // Direct access to ID
      orderNumber: plainOrder.orderNumber, // Direct access to order number
      clearCart: true, // Indicate that cart should be cleared
      cartCleared: true, // Alternative field name for cart clearing
      shouldClearCart: true, // Another alternative
      emptyCart: true, // Yet another alternative
      cartAction: 'clear', // Action to perform on cart
      paymentMethod: plainOrder.paymentMethod // Include payment method for frontend logic
    };

    console.log('📤 Sending response to frontend:', {
      success: orderResponse.success,
      hasOrder: !!orderResponse.order,
      orderId: orderResponse.order?._id,
      orderNumber: orderResponse.order?.orderNumber,
      responseKeys: Object.keys(orderResponse),
      clearCartIndicator: orderResponse.clearCart,
      paymentMethod: savedOrder.paymentMethod
    });

    // Process emails in background (non-blocking) - DISABLED: Emails should only be sent after payment verification
    // Email sending moved to payment verification process
    
    console.log('📧 Email sending logic based on payment method:', savedOrder.paymentMethod);
    
    // For COD orders, send emails immediately since no payment verification is needed
    if (savedOrder.paymentMethod === 'COD' || savedOrder.paymentMethod === 'Cash on Delivery') {
      console.log('💰 COD Order - sending confirmation emails immediately');
      
      setImmediate(async () => {
        // Send order confirmation email to customer
        try {
          console.log('\n🔔 COD ORDER - CUSTOMER EMAIL NOTIFICATION');
          console.log('=====================================');
          console.log('Sending COD order confirmation email...');
          
          if (req.user.email) {
            console.log('✅ Customer email found:', req.user.email);
            
            const emailHtml = getOrderConfirmationEmailTemplate(
              savedOrder.orderNumber,
              req.user.name || savedOrder.fullName,
              {
                cartItems: savedOrder.cartItems,
                subtotal: savedOrder.subtotal,
                total: savedOrder.total,
                fullName: savedOrder.fullName,
                phone: savedOrder.phone,
                street: savedOrder.street,
                city: savedOrder.city,
                state: savedOrder.state,
                zip: savedOrder.zip
              }
            );

            await sendEmail({
              email: req.user.email,
              subject: `COD Order Confirmation - #${savedOrder.orderNumber}`,
              html: emailHtml
            });

            console.log(`✅ COD order confirmation email sent to customer: ${req.user.email}`);
          }
          console.log('=====================================\n');
        } catch (emailError) {
          console.error('❌ Error sending COD customer email:', emailError.message);
        }

        // Send admin notification for COD order
        try {
          console.log('\n🔔 COD ORDER - ADMIN EMAIL NOTIFICATION');
          console.log('=====================================');
          
          const adminEmail = process.env.ADMIN_EMAIL;
          
          if (adminEmail) {
            const adminEmailHtml = getAdminOrderNotificationTemplate(
              savedOrder.orderNumber,
              {
                name: req.user.name || savedOrder.fullName,
                email: req.user.email
              },
              {
                cartItems: savedOrder.cartItems,
                subtotal: savedOrder.subtotal,
                total: savedOrder.total,
                fullName: savedOrder.fullName,
                phone: savedOrder.phone,
                street: savedOrder.street,
                city: savedOrder.city,
                state: savedOrder.state,
                zip: savedOrder.zip,
                email: req.user.email
              }
            );

            await sendEmail({
              email: adminEmail,
              subject: `💰 COD Order Received - #${savedOrder.orderNumber}`,
              html: adminEmailHtml
            });

            console.log(`✅ COD admin notification sent: ${adminEmail}`);
          }
          console.log('=====================================\n');
        } catch (emailError) {
          console.error('❌ Error sending COD admin email:', emailError.message);
        }
        
        // Clear cart for COD orders as well
        try {
          console.log('\n🛒 CLEARING CART FOR COD ORDER');
          console.log('=====================================');
          
          const Cart = require("../models/Cart");
          
          const cart = await Cart.findOne({ userId: req.user._id });
          if (cart && cart.items.length > 0) {
            cart.items = [];
            await cart.save();
            console.log(`✅ Cart cleared for COD order - user ${req.user._id}`);
          } else {
            console.log('Cart was already empty or not found');
          }
          console.log('=====================================\n');
        } catch (cartError) {
          console.error('❌ Error clearing cart for COD order:', cartError.message);
        }
      });
    } else {
      console.log('💳 Online Payment Order - emails will be sent after payment verification');
    }

    monitor.end('order-creation');
    
    // Log the actual response being sent
    console.log('📤 Final response being sent:', JSON.stringify({
      success: orderResponse.success,
      orderId: orderResponse._id,
      orderNumber: orderResponse.orderNumber,
      clearCart: orderResponse.clearCart,
      cartCleared: orderResponse.cartCleared,
      shouldClearCart: orderResponse.shouldClearCart,
      paymentMethod: orderResponse.paymentMethod
    }, null, 2));
    
    try {
      res.status(201).json(orderResponse);
      console.log('✅ Response sent successfully to frontend');
    } catch (responseError) {
      console.error('❌ Error sending response:', responseError);
      throw responseError;
    }
    
    return;

  } catch (error) {
    console.error("Order creation error:", {
      error: error.message,
      stack: error.stack,
      requestBody: req.body,
      userId: req.user?._id
    });
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while creating order",
      error: error.message
    });
  }
});

// Get Orders for Current User (Protected)
router.get("/my-orders", protect, async (req, res) => {
  try {
    monitor.start('get-user-orders');
    
    const orders = await Order.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-__v') // Exclude version field
      .lean(); // Return plain JavaScript objects for better performance

    monitor.end('get-user-orders');
    
    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching orders",
    });
  }
});

// Get All Orders (Admin only)
router.get("/all", protect, async (req, res) => {
  try {
    monitor.start('get-all-orders');
    
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("userId", "name email") // Only populate needed fields
      .select('-__v') // Exclude version field
      .lean(); // Return plain JavaScript objects

    monitor.end('get-all-orders');
    
    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Error fetching all orders:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching orders",
    });
  }
});


// Get Order by ID (Protected)
router.get("/:orderId", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if user owns the order or is admin
    if (order.userId.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to access this order",
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID format",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while fetching order",
    });
  }
});

// Update Order Status (Protected - Admin only)
router.put("/:orderId/status", protect, async (req, res) => {
  try {
    console.log('📦 Order status update request received');
    console.log('Order ID:', req.params.orderId);
    console.log('New status:', req.body.status);
    console.log('User:', req.user);

    // Check if user is admin
    if (!req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access",
      });
    }

    const { status } = req.body;
    const validStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status },
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    console.log('✅ Order status updated in database');
    console.log('Order details:', {
      orderId: updatedOrder._id,
      orderNumber: updatedOrder.orderNumber,
      status: updatedOrder.status,
      userId: updatedOrder.userId
    });

    // Send email notification to user
    try {
      console.log('\n🔔 ORDER STATUS UPDATE EMAIL');
      console.log('=====================================');
      console.log('Preparing to send order status email...');
      console.log('Order details:', {
        orderId: updatedOrder._id,
        orderNumber: updatedOrder.orderNumber,
        newStatus: status,
        userId: updatedOrder.userId?._id,
        userName: updatedOrder.userId?.name,
        userEmail: updatedOrder.userId?.email
      });
      
      if (updatedOrder.userId && updatedOrder.userId.email) {
        console.log('✅ User email found:', updatedOrder.userId.email);
        
        const emailHtml = getOrderStatusEmailTemplate(
          updatedOrder.orderNumber,
          status,
          updatedOrder.fullName || updatedOrder.userId.name,
          {
            total: updatedOrder.total
          }
        );

        console.log('Email template generated, calling sendEmail...');
        const emailResult = await sendEmail({
          email: updatedOrder.userId.email,
          subject: `Order #${updatedOrder.orderNumber} - ${status}`,
          html: emailHtml
        });

        console.log(`✅ Order status email sent successfully to ${updatedOrder.userId.email}`);
        console.log('Email result:', emailResult);
      } else {
        console.log('⚠️ No user email found, skipping email notification');
        console.log('User data:', updatedOrder.userId);
      }
      console.log('=====================================\n');
    } catch (emailError) {
      console.error('\n❌ ORDER STATUS EMAIL ERROR');
      console.error('=====================================');
      console.error('Error sending order status email:', emailError.message);
      console.error('Error stack:', emailError.stack);
      console.error('=====================================\n');
      // Don't fail the request if email fails
    }

    res.json({
      success: true,
      message: "Order status updated successfully",
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID format",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while updating order status",
    });
  }
});

// Update Order Payment Status (Protected)
router.put("/:orderId/payment-status", protect, async (req, res) => {
  try {
    const { paymentStatus, transactionId } = req.body;
    const validPaymentStatuses = ["Pending", "Paid", "Failed", "Refunded"];

    if (!paymentStatus || !validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid payment status. Must be one of: ${validPaymentStatuses.join(", ")}`,
      });
    }

    const updateData = { paymentStatus };
    if (transactionId) {
      updateData.transactionId = transactionId;
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.orderId,
      updateData,
      { new: true, runValidators: true }
    ).lean();

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      message: "Order payment status updated successfully",
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Error updating order payment status:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID format",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while updating order payment status",
    });
  }
});

// Delete an Order (Protected - Admin only)
router.delete("/:orderId", protect, async (req, res) => {
  try {
    // Check if user is admin
    if (!req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access",
      });
    }

    const order = await Order.findByIdAndDelete(req.params.orderId).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting order:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID format",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error while deleting order",
    });
  }
});

module.exports = router;