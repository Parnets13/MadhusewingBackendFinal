// DEPRECATED: This controller has been replaced by the optimized route in orderRoutes.js
// The new route provides better performance with background email processing
// and improved error handling. This controller is kept for reference only.

const Order = require('../models/Order');
const Counter = require('../models/Counter');
const EmbroideryDesign = require('../models/EmbroideryDesign');
const { sendEmail, getOrderStatusEmailTemplate, getEmbroideryDesignPurchaseEmailTemplate } = require('../utils/email-optimized');

// DEPRECATED: Use POST /api/orders instead
exports.createOrder = async (req, res) => {
  return res.status(410).json({
    success: false,
    message: "This endpoint has been deprecated. Please use POST /api/orders instead.",
    error: "ENDPOINT_DEPRECATED"
  });
};

// Get orders for a specific user
exports.getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    // Verify the requesting user matches the userId or is admin
    if (req.user.userId !== userId && !req.user.isAdmin) {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized access' 
      });
    }

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .select('-__v')
      .exec();

    res.status(200).json({ 
      success: true,
      count: orders.length,
      data: orders 
    });

  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Get all orders (admin only)
exports.getAllOrders = async (req, res) => {
  try {
    // Verify admin access
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "Admin access required"
      });
    }

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'name email')
      .select('-__v')
      .exec();

    res.status(200).json({ 
      success: true,
      count: orders.length,
      data: orders 
    });

  } catch (error) {
    console.error("Error fetching all orders:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};


exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    // Verify admin access
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "Admin access required"
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required"
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    ).populate('userId', 'name email');

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    // Send email notification to user
    try {
      console.log('Preparing to send order status email...');
      console.log('Order details:', {
        orderId: updatedOrder._id,
        orderNumber: updatedOrder.orderNumber,
        status: status,
        userId: updatedOrder.userId,
        userEmail: updatedOrder.userId?.email
      });

      if (updatedOrder.userId && updatedOrder.userId.email) {
        const emailHtml = getOrderStatusEmailTemplate(
          updatedOrder.orderNumber,
          status,
          updatedOrder.fullName || updatedOrder.userId.name,
          {
            total: updatedOrder.total
          }
        );

        await sendEmail({
          email: updatedOrder.userId.email,
          subject: `Order #${updatedOrder.orderNumber} - ${status}`,
          html: emailHtml
        });

        console.log(`✅ Order status email sent successfully to ${updatedOrder.userId.email}`);
      } else {
        console.log('⚠️ No user email found, skipping email notification');
      }
    } catch (emailError) {
      console.error('❌ Error sending order status email:', emailError.message);
      console.error('Full error:', emailError);
      // Don't fail the request if email fails
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: updatedOrder
    });

  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};