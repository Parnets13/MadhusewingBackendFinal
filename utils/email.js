const nodemailer = require('nodemailer');

const nodemailer = require('nodemailer');

// Create a singleton transporter to reuse connections
let transporter = null;

const getTransporter = async () => {
  if (!transporter) {
    console.log('Creating new SMTP transporter...');
    transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      },
      pool: true, // Use connection pooling
      maxConnections: 5,
      maxMessages: 100
    });

    // Verify connection once
    await transporter.verify();
    console.log('✅ SMTP transporter created and verified');
  }
  return transporter;
};

const sendEmail = async (options) => {
  try {
    console.log('\n========================================');
    console.log('📧 EMAIL SENDING ATTEMPT');
    console.log('========================================');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Recipient:', options.email);
    console.log('Subject:', options.subject);
    console.log('Has attachments:', !!options.attachments);

    // Validate email configuration
    if (!process.env.EMAIL_USERNAME) {
      throw new Error('EMAIL_USERNAME is not configured in .env file');
    }
    if (!process.env.EMAIL_PASSWORD) {
      throw new Error('EMAIL_PASSWORD is not configured in .env file');
    }
    if (!options.email) {
      throw new Error('Recipient email is not provided');
    }

    console.log('✅ Email configuration validated');

    // Get reusable transporter
    const emailTransporter = await getTransporter();

    // Define email options - Use actual Gmail address as sender
    const mailOptions = {
      from: `"Madhu Sewing Machines" <${process.env.EMAIL_USERNAME}>`,
      replyTo: process.env.EMAIL_USERNAME,
      to: options.email,
      subject: options.subject,
      html: options.html || options.message,
      headers: {
        'X-Priority': '1',
        'X-MSMail-Priority': 'High',
        'Importance': 'high'
      }
    };

    // Add attachments if provided
    if (options.attachments && options.attachments.length > 0) {
      mailOptions.attachments = options.attachments;
      console.log('✅ Attachments added:', options.attachments.length);
    }

    console.log('Mail options prepared:', {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject,
      hasHtml: !!mailOptions.html,
      hasAttachments: !!mailOptions.attachments
    });

    // Send the email
    console.log('Sending email...');
    const info = await emailTransporter.sendMail(mailOptions);
    console.log('✅ EMAIL SENT SUCCESSFULLY!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
    console.log('========================================\n');
    return info;
  } catch (error) {
    console.error('\n========================================');
    console.error('❌ EMAIL SENDING FAILED');
    console.error('========================================');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    console.error('========================================\n');
    throw error;
  }
};

const getOrderStatusEmailTemplate = (orderNumber, status, customerName, orderDetails) => {
  const statusMessages = {
    'Pending': {
      title: 'Order Received',
      message: 'Thank you for your order! We have received your order and it is being processed.',
      color: '#FFA500',
      icon: '📦'
    },
    'Processing': {
      title: 'Order Processing',
      message: 'Your order is currently being processed and prepared for shipment.',
      color: '#2196F3',
      icon: '⚙️'
    },
    'Shipped': {
      title: 'Order Shipped',
      message: 'Great news! Your order has been shipped and is on its way to you.',
      color: '#9C27B0',
      icon: '🚚'
    },
    'Delivered': {
      title: 'Order Delivered',
      message: 'Your order has been successfully delivered. Thank you for shopping with us!',
      color: '#4CAF50',
      icon: '✅'
    },
    'Cancelled': {
      title: 'Order Cancelled',
      message: 'Your order has been cancelled. If you have any questions, please contact us.',
      color: '#F44336',
      icon: '❌'
    }
  };

  const statusInfo = statusMessages[status] || statusMessages['Pending'];

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
          background-color: #f4f4f4;
        }
        .container { 
          max-width: 600px; 
          margin: 20px auto; 
          background-color: #ffffff;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header { 
          background: linear-gradient(135deg, ${statusInfo.color} 0%, ${statusInfo.color}dd 100%);
          color: white; 
          padding: 30px 20px; 
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 600;
        }
        .icon {
          font-size: 48px;
          margin-bottom: 10px;
        }
        .content { 
          padding: 30px 20px;
        }
        .greeting {
          font-size: 18px;
          color: #333;
          margin-bottom: 15px;
        }
        .message {
          font-size: 16px;
          color: #555;
          margin-bottom: 25px;
          line-height: 1.8;
        }
        .order-details { 
          background-color: #f9f9f9; 
          padding: 20px; 
          margin: 25px 0; 
          border-radius: 8px;
          border-left: 4px solid ${statusInfo.color};
        }
        .order-details h3 {
          margin-top: 0;
          color: #333;
          font-size: 18px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .detail-row:last-child {
          border-bottom: none;
        }
        .detail-label {
          font-weight: 600;
          color: #666;
        }
        .detail-value {
          color: #333;
        }
        .status-badge {
          display: inline-block;
          padding: 6px 16px;
          background-color: ${statusInfo.color};
          color: white;
          border-radius: 20px;
          font-weight: 600;
          font-size: 14px;
        }
        .button { 
          display: inline-block; 
          padding: 14px 32px; 
          background-color: ${statusInfo.color}; 
          color: white !important; 
          text-decoration: none; 
          border-radius: 6px;
          font-weight: 600;
          font-size: 16px;
          transition: all 0.3s ease;
        }
        .button:hover {
          opacity: 0.9;
          transform: translateY(-2px);
        }
        .button-container {
          text-align: center;
          margin: 30px 0;
        }
        .footer { 
          text-align: center; 
          padding: 25px 20px; 
          background-color: #f9f9f9;
          color: #666; 
          font-size: 13px;
          border-top: 1px solid #e0e0e0;
        }
        .footer p {
          margin: 5px 0;
        }
        .company-info {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid #ddd;
        }
        .social-links {
          margin: 15px 0;
        }
        .social-links a {
          color: ${statusInfo.color};
          text-decoration: none;
          margin: 0 10px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="icon">${statusInfo.icon}</div>
          <h1>${statusInfo.title}</h1>
        </div>
        
        <div class="content">
          <p class="greeting">Dear ${customerName},</p>
          <p class="message">${statusInfo.message}</p>
          
          <div class="order-details">
            <h3>Order Information</h3>
            <div class="detail-row">
              <span class="detail-label">Order Number:</span>
              <span class="detail-value">#${orderNumber}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Status:</span>
              <span class="status-badge">${status}</span>
            </div>
            ${orderDetails && orderDetails.total ? `
            <div class="detail-row">
              <span class="detail-label">Total Amount:</span>
              <span class="detail-value">₹${orderDetails.total.toFixed(2)}</span>
            </div>
            ` : ''}
          </div>
          
          <p class="message">
            You can track your order status anytime by logging into your account on our website.
          </p>
          
          <div class="button-container">
            <a href="${process.env.WEB_URL || 'https://madhusewingmachines.com'}/orders" class="button">
              View My Orders
            </a>
          </div>
          
          <p class="message">
            If you have any questions or concerns about your order, please don't hesitate to contact our customer support team.
          </p>
          
          <p style="margin-top: 30px; color: #666;">
            Best regards,<br>
            <strong>Madhu Sewing Machines Team</strong>
          </p>
        </div>
        
        <div class="footer">
          <div class="company-info">
            <p><strong>Madhu Sewing Machines</strong></p>
            <p>Your trusted partner for quality sewing machines</p>
          </div>
          <div class="social-links">
            <a href="${process.env.WEB_URL || 'https://madhusewingmachines.com'}">Visit Website</a> |
            <a href="${process.env.WEB_URL || 'https://madhusewingmachines.com'}/contact">Contact Us</a>
          </div>
          <p style="margin-top: 15px;">© ${new Date().getFullYear()} Madhu Sewing Machines. All rights reserved.</p>
          <p style="color: #999; font-size: 12px;">This is an automated notification. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getOrderConfirmationEmailTemplate = (orderNumber, customerName, orderDetails) => {
  const { cartItems, subtotal, total, fullName, phone, street, city, state, zip } = orderDetails;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
          background-color: #f4f4f4;
        }
        .container { 
          max-width: 600px; 
          margin: 20px auto; 
          background-color: #ffffff;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header { 
          background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
          color: white; 
          padding: 30px 20px; 
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 600;
        }
        .icon {
          font-size: 48px;
          margin-bottom: 10px;
        }
        .content { 
          padding: 30px 20px;
        }
        .success-message {
          background-color: #e8f5e9;
          border-left: 4px solid #4CAF50;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .order-summary { 
          background-color: #f9f9f9; 
          padding: 20px; 
          margin: 25px 0; 
          border-radius: 8px;
          border-left: 4px solid #4CAF50;
        }
        .order-summary h3 {
          margin-top: 0;
          color: #333;
          font-size: 18px;
        }
        .item {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .item:last-child {
          border-bottom: none;
        }
        .item-details {
          flex: 1;
        }
        .item-name {
          font-weight: 600;
          color: #333;
        }
        .item-quantity {
          color: #666;
          font-size: 14px;
        }
        .item-price {
          font-weight: 600;
          color: #4CAF50;
        }
        .total-section {
          margin-top: 20px;
          padding-top: 15px;
          border-top: 2px solid #4CAF50;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
        }
        .total-label {
          font-weight: 600;
          color: #666;
        }
        .total-value {
          font-weight: 600;
          color: #333;
        }
        .grand-total {
          font-size: 20px;
          color: #4CAF50;
        }
        .shipping-address {
          background-color: #f9f9f9;
          padding: 20px;
          margin: 25px 0;
          border-radius: 8px;
          border-left: 4px solid #2196F3;
        }
        .button { 
          display: inline-block; 
          padding: 14px 32px; 
          background-color: #4CAF50; 
          color: white !important; 
          text-decoration: none; 
          border-radius: 6px;
          font-weight: 600;
          font-size: 16px;
        }
        .button-container {
          text-align: center;
          margin: 30px 0;
        }
        .footer { 
          text-align: center; 
          padding: 25px 20px; 
          background-color: #f9f9f9;
          color: #666; 
          font-size: 13px;
          border-top: 1px solid #e0e0e0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="icon">🎉</div>
          <h1>Order Confirmed!</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Thank you for your order</p>
        </div>
        
        <div class="content">
          <p style="font-size: 18px; color: #333;">Dear ${customerName},</p>
          
          <div class="success-message">
            <strong>✅ Your order has been successfully placed!</strong>
            <p style="margin: 10px 0 0 0;">Order Number: <strong>#${orderNumber}</strong></p>
          </div>
          
          <p>We're excited to process your order. You'll receive another email when your order ships.</p>
          
          <div class="order-summary">
            <h3>📦 Order Summary</h3>
            ${cartItems.map(item => `
              <div class="item">
                <div class="item-details">
                  <div class="item-name">${item.name}</div>
                  <div class="item-quantity">Quantity: ${item.quantity} × ₹${item.price.toFixed(2)}</div>
                </div>
                <div class="item-price">₹${(item.quantity * item.price).toFixed(2)}</div>
              </div>
            `).join('')}
            
            <div class="total-section">
              <div class="total-row">
                <span class="total-label">Subtotal:</span>
                <span class="total-value">₹${subtotal.toFixed(2)}</span>
              </div>
              <div class="total-row" style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #ddd;">
                <span class="total-label grand-total">Total:</span>
                <span class="total-value grand-total">₹${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          
          <div class="shipping-address">
            <h3 style="margin-top: 0;">🚚 Shipping Address</h3>
            <p style="margin: 5px 0;"><strong>${fullName}</strong></p>
            <p style="margin: 5px 0;">${phone}</p>
            <p style="margin: 5px 0;">${street}</p>
            <p style="margin: 5px 0;">${city}, ${state} ${zip}</p>
          </div>
          
          <div class="button-container">
            <a href="${process.env.WEB_URL || 'https://madhusewingmachines.com'}/orders" class="button">
              Track Your Order
            </a>
          </div>
          
          <p style="margin-top: 30px; color: #666;">
            If you have any questions about your order, please don't hesitate to contact us.
          </p>
          
          <p style="margin-top: 30px; color: #666;">
            Best regards,<br>
            <strong>Madhu Sewing Machines Team</strong>
          </p>
        </div>
        
        <div class="footer">
          <p><strong>Madhu Sewing Machines</strong></p>
          <p>Your trusted partner for quality sewing machines</p>
          <p style="margin-top: 15px;">© ${new Date().getFullYear()} Madhu Sewing Machines. All rights reserved.</p>
          <p style="color: #999; font-size: 12px;">This is an automated notification. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getAdminOrderNotificationTemplate = (orderNumber, customerDetails, orderDetails) => {
  const { cartItems, subtotal, total, fullName, phone, street, city, state, zip, email } = orderDetails;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
          background-color: #f4f4f4;
        }
        .container { 
          max-width: 700px; 
          margin: 20px auto; 
          background-color: #ffffff;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header { 
          background: linear-gradient(135deg, #FF5722 0%, #E64A19 100%);
          color: white; 
          padding: 30px 20px; 
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 600;
        }
        .icon {
          font-size: 48px;
          margin-bottom: 10px;
        }
        .content { 
          padding: 30px 20px;
        }
        .alert-box {
          background-color: #fff3e0;
          border-left: 4px solid #FF5722;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .info-section { 
          background-color: #f9f9f9; 
          padding: 20px; 
          margin: 20px 0; 
          border-radius: 8px;
          border-left: 4px solid #2196F3;
        }
        .info-section h3 {
          margin-top: 0;
          color: #333;
          font-size: 18px;
        }
        .info-row {
          display: flex;
          padding: 8px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .info-row:last-child {
          border-bottom: none;
        }
        .info-label {
          font-weight: 600;
          color: #666;
          min-width: 150px;
        }
        .info-value {
          color: #333;
          flex: 1;
        }
        .item {
          display: flex;
          justify-content: space-between;
          padding: 12px;
          margin: 8px 0;
          background-color: #fff;
          border-radius: 4px;
          border: 1px solid #e0e0e0;
        }
        .item-details {
          flex: 1;
        }
        .item-name {
          font-weight: 600;
          color: #333;
        }
        .item-quantity {
          color: #666;
          font-size: 14px;
        }
        .item-price {
          font-weight: 600;
          color: #FF5722;
          font-size: 18px;
        }
        .total-section {
          margin-top: 20px;
          padding: 20px;
          background-color: #fff3e0;
          border-radius: 8px;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
        }
        .grand-total {
          font-size: 24px;
          color: #FF5722;
          font-weight: bold;
        }
        .button { 
          display: inline-block; 
          padding: 14px 32px; 
          background-color: #FF5722; 
          color: white !important; 
          text-decoration: none; 
          border-radius: 6px;
          font-weight: 600;
          font-size: 16px;
        }
        .button-container {
          text-align: center;
          margin: 30px 0;
        }
        .footer { 
          text-align: center; 
          padding: 25px 20px; 
          background-color: #f9f9f9;
          color: #666; 
          font-size: 13px;
          border-top: 1px solid #e0e0e0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="icon">🔔</div>
          <h1>New Order Received!</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Order #${orderNumber}</p>
        </div>
        
        <div class="content">
          <div class="alert-box">
            <strong>⚡ Action Required:</strong> A new order has been placed and requires your attention.
          </div>
          
          <div class="info-section">
            <h3>👤 Customer Information</h3>
            <div class="info-row">
              <span class="info-label">Name:</span>
              <span class="info-value">${fullName}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Email:</span>
              <span class="info-value">${email || 'Not provided'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Phone:</span>
              <span class="info-value">${phone}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Order Number:</span>
              <span class="info-value"><strong>#${orderNumber}</strong></span>
            </div>
          </div>
          
          <div class="info-section">
            <h3>🚚 Shipping Address</h3>
            <div class="info-row">
              <span class="info-label">Street:</span>
              <span class="info-value">${street}</span>
            </div>
            <div class="info-row">
              <span class="info-label">City:</span>
              <span class="info-value">${city}</span>
            </div>
            <div class="info-row">
              <span class="info-label">State:</span>
              <span class="info-value">${state}</span>
            </div>
            <div class="info-row">
              <span class="info-label">ZIP Code:</span>
              <span class="info-value">${zip}</span>
            </div>
          </div>
          
          <div class="info-section">
            <h3>📦 Order Items</h3>
            ${cartItems.map(item => `
              <div class="item">
                <div class="item-details">
                  <div class="item-name">${item.name}</div>
                  <div class="item-quantity">Quantity: ${item.quantity} × ₹${item.price.toFixed(2)}</div>
                </div>
                <div class="item-price">₹${(item.quantity * item.price).toFixed(2)}</div>
              </div>
            `).join('')}
            
            <div class="total-section">
              <div class="total-row">
                <span style="font-weight: 600;">Subtotal:</span>
                <span style="font-weight: 600;">₹${subtotal.toFixed(2)}</span>
              </div>
              <div class="total-row" style="margin-top: 10px; padding-top: 10px; border-top: 2px solid #FF5722;">
                <span class="grand-total">Total:</span>
                <span class="grand-total">₹${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          
          <div class="button-container">
            <a href="${process.env.WEB_URL || 'https://madhusewingmachines.com'}/admin/orders" class="button">
              View Order in Admin Panel
            </a>
          </div>
          
          <p style="margin-top: 30px; color: #666; text-align: center;">
            Please process this order as soon as possible to ensure customer satisfaction.
          </p>
        </div>
        
        <div class="footer">
          <p><strong>Madhu Sewing Machines - Admin Notification</strong></p>
          <p style="margin-top: 15px;">© ${new Date().getFullYear()} Madhu Sewing Machines. All rights reserved.</p>
          <p style="color: #999; font-size: 12px;">This is an automated admin notification.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getEmbroideryDesignPurchaseEmailTemplate = (orderNumber, customerName, designDetails) => {
  const { designName, designCode, machines, total } = designDetails;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
          background-color: #f4f4f4;
        }
        .container { 
          max-width: 600px; 
          margin: 20px auto; 
          background-color: #ffffff;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header { 
          background: linear-gradient(135deg, #9C27B0 0%, #7B1FA2 100%);
          color: white; 
          padding: 30px 20px; 
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 600;
        }
        .icon {
          font-size: 48px;
          margin-bottom: 10px;
        }
        .content { 
          padding: 30px 20px;
        }
        .success-message {
          background-color: #f3e5f5;
          border-left: 4px solid #9C27B0;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .design-details { 
          background-color: #f9f9f9; 
          padding: 20px; 
          margin: 25px 0; 
          border-radius: 8px;
          border-left: 4px solid #9C27B0;
        }
        .design-details h3 {
          margin-top: 0;
          color: #333;
          font-size: 18px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .detail-row:last-child {
          border-bottom: none;
        }
        .detail-label {
          font-weight: 600;
          color: #666;
        }
        .detail-value {
          color: #333;
        }
        .machine-list {
          background-color: #fff;
          padding: 15px;
          margin: 15px 0;
          border-radius: 4px;
          border: 1px solid #e0e0e0;
        }
        .machine-item {
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .machine-item:last-child {
          border-bottom: none;
        }
        .download-section {
          background-color: #e8f5e9;
          border: 2px solid #4CAF50;
          padding: 20px;
          margin: 25px 0;
          border-radius: 8px;
          text-align: center;
        }
        .download-section h3 {
          color: #2E7D32;
          margin-top: 0;
        }
        .button { 
          display: inline-block; 
          padding: 14px 32px; 
          background-color: #4CAF50; 
          color: white !important; 
          text-decoration: none; 
          border-radius: 6px;
          font-weight: 600;
          font-size: 16px;
          margin: 10px 0;
        }
        .button-secondary {
          background-color: #9C27B0;
        }
        .button-container {
          text-align: center;
          margin: 20px 0;
        }
        .info-box {
          background-color: #fff3e0;
          border-left: 4px solid #FF9800;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .footer { 
          text-align: center; 
          padding: 25px 20px; 
          background-color: #f9f9f9;
          color: #666; 
          font-size: 13px;
          border-top: 1px solid #e0e0e0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="icon">🎨</div>
          <h1>Embroidery Design Purchase</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Your design is ready!</p>
        </div>
        
        <div class="content">
          <p style="font-size: 18px; color: #333;">Dear ${customerName},</p>
          
          <div class="success-message">
            <strong>✅ Thank you for your purchase!</strong>
            <p style="margin: 10px 0 0 0;">Order Number: <strong>#${orderNumber}</strong></p>
          </div>
          
          <p>Your embroidery design has been successfully purchased and is ready for download.</p>
          
          <div class="design-details">
            <h3>🎨 Design Information</h3>
            <div class="detail-row">
              <span class="detail-label">Design Name:</span>
              <span class="detail-value"><strong>${designName}</strong></span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Design Code:</span>
              <span class="detail-value">${designCode}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Total Amount:</span>
              <span class="detail-value"><strong>₹${total.toFixed(2)}</strong></span>
            </div>
          </div>
          
          ${machines && machines.length > 0 ? `
          <div class="machine-list">
            <h4 style="margin-top: 0; color: #666;">📋 Selected Machine Formats:</h4>
            ${machines.map(machine => `
              <div class="machine-item">
                <strong>${machine.name}</strong> - ${machine.format} (₹${machine.price})
              </div>
            `).join('')}
          </div>
          ` : ''}
          
          <div class="download-section">
            <h3>📥 Download Your Design Files</h3>
            <p>Your embroidery design files are attached to this email as a ZIP file.</p>
            <p style="margin: 15px 0;"><strong>File Name:</strong> ${designCode}_${designName.replace(/\s+/g, '_')}.zip</p>
            <p style="color: #666; font-size: 14px;">The ZIP file contains all the design files for your selected machine formats.</p>
          </div>
          
          <div class="info-box">
            <strong>📌 Important Information:</strong>
            <ul style="margin: 10px 0; padding-left: 20px;">
              <li>Extract the ZIP file to access your design files</li>
              <li>Load the appropriate format file into your embroidery machine</li>
              <li>Keep this email for your records</li>
              <li>You can also download from your order history anytime</li>
            </ul>
          </div>
          
          <div class="button-container">
            <a href="${process.env.WEB_URL || 'https://madhusewingmachines.com'}/orders" class="button button-secondary">
              View Order History
            </a>
          </div>
          
          <p style="margin-top: 30px; color: #666;">
            If you have any questions or need assistance with your design files, please don't hesitate to contact our support team.
          </p>
          
          <p style="margin-top: 30px; color: #666;">
            Happy Embroidering!<br>
            <strong>Madhu Sewing Machines Team</strong>
          </p>
        </div>
        
        <div class="footer">
          <p><strong>Madhu Sewing Machines</strong></p>
          <p>Your trusted partner for quality sewing machines and embroidery designs</p>
          <p style="margin-top: 15px;">© ${new Date().getFullYear()} Madhu Sewing Machines. All rights reserved.</p>
          <p style="color: #999; font-size: 12px;">This is an automated notification. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = { sendEmail, getOrderStatusEmailTemplate, getOrderConfirmationEmailTemplate, getAdminOrderNotificationTemplate, getEmbroideryDesignPurchaseEmailTemplate };

