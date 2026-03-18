const nodemailer = require('nodemailer');

// Create a singleton transporter to reuse connections
let transporter = null;

const getTransporter = async () => {
  if (!transporter) {
    console.log('Creating new SMTP transporter...');
    transporter = nodemailer.createTransport({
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
    console.log('📧 Sending email to:', options.email);

    // Validate email configuration
    if (!process.env.EMAIL_USERNAME || !process.env.EMAIL_PASSWORD || !options.email) {
      throw new Error('Missing email configuration or recipient');
    }

    // Get reusable transporter
    const emailTransporter = await getTransporter();

    // Define email options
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
    }

    // Send the email
    const info = await emailTransporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw error;
  }
};
// Simple email templates (basic versions for now)
const getOrderStatusEmailTemplate = (orderNumber, status, customerName, orderDetails) => {
  return `
    <h2>Order Status Update</h2>
    <p>Dear ${customerName},</p>
    <p>Your order #${orderNumber} status has been updated to: <strong>${status}</strong></p>
    <p>Thank you for shopping with Madhu Sewing Machines!</p>
  `;
};

const getOrderConfirmationEmailTemplate = (orderNumber, customerName, orderDetails) => {
  return `
    <h2>Order Confirmation</h2>
    <p>Dear ${customerName},</p>
    <p>Thank you for your order #${orderNumber}!</p>
    <p>Total: ₹${orderDetails.total}</p>
    <p>We'll process your order shortly.</p>
  `;
};

const getAdminOrderNotificationTemplate = (orderNumber, customerDetails, orderDetails) => {
  return `
    <h2>New Order Received</h2>
    <p>Order #${orderNumber}</p>
    <p>Customer: ${customerDetails.name}</p>
    <p>Total: ₹${orderDetails.total}</p>
    <p>Please process this order.</p>
  `;
};

const getEmbroideryDesignPurchaseEmailTemplate = (orderNumber, customerName, designDetails) => {
  return `
    <h2>Embroidery Design Purchase</h2>
    <p>Dear ${customerName},</p>
    <p>Your embroidery design from order #${orderNumber} is ready!</p>
    <p>Design: ${designDetails.designName}</p>
    <p>Please find the design files attached.</p>
  `;
};

module.exports = { 
  sendEmail, 
  getOrderStatusEmailTemplate, 
  getOrderConfirmationEmailTemplate, 
  getAdminOrderNotificationTemplate, 
  getEmbroideryDesignPurchaseEmailTemplate 
};