const ServiceRequest = require("../models/ServiceRequest");
exports.createServiceRequest = async (req, res) => {
  try {
    // Ensure user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const { firstName, lastName, address, city, phoneNumber, brand, model } = req.body;
    const imagePath = req.files?.image ? req.files.image[0].filename : null;
    const videoPath = req.files?.video ? req.files.video[0].filename : null;

    // Validate required fields
    if (!address || !phoneNumber || !brand || !model || !imagePath) {
      return res.status(400).json({
        success: false,
        message: "Address, phone, brand, model and image are required"
      });
    }

    const newRequest = new ServiceRequest({
      user: req.user._id,
      firstName,
      lastName,
      address,
      city,
      phoneNumber,
      brand,
      model,
      image: imagePath,
      video: videoPath, // Added video field
    });

    await newRequest.save();
    
    res.status(201).json({
      success: true,
      message: "Service request submitted successfully!",
      data: newRequest
    });
  } catch (error) {
    console.error("Error creating service request:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit request",
      error: error.message
    });
  }
}; 
exports.getServiceRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find()
      .sort({ createdAt: -1 })
      .populate("user", "firstName lastName email");

    res.json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    console.error("Error fetching all service requests:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch requests",
      error: error.message
    });
  }
};
exports.getUserServiceRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('user', 'firstName lastName email');

    res.json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    console.error("Error fetching user service requests:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch your service requests",
      error: error.message
    });
  }
};
exports.generateCompletionOTP = async (req, res) => {
  try {
    const { requestId } = req.params;
    
    const serviceRequest = await ServiceRequest.findById(requestId);
    
    if (!serviceRequest) {
      return res.status(404).json({
        success: false,
        message: "Service request not found"
      });
    }
    
    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set OTP expiry to 30 minutes from now
    const expiryTime = new Date();
    expiryTime.setMinutes(expiryTime.getMinutes() + 30);
    
    serviceRequest.completionOTP = otp;
    serviceRequest.otpGeneratedAt = new Date();
    serviceRequest.otpExpiresAt = expiryTime;
    
    await serviceRequest.save();
    
    res.json({
      success: true,
      message: "OTP generated successfully",
      data: {
        otp: otp,
        expiresAt: expiryTime
      }
    });
  } catch (error) {
    console.error("Error generating OTP:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate OTP",
      error: error.message
    });
  }
};
exports.verifyCompletionOTP = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { otp } = req.body;
    
    const serviceRequest = await ServiceRequest.findById(requestId);
    
    if (!serviceRequest) {
      return res.status(404).json({
        success: false,
        message: "Service request not found"
      });
    }
    
    // Check if OTP exists
    if (!serviceRequest.completionOTP) {
      return res.status(400).json({
        success: false,
        message: "No OTP generated for this request"
      });
    }
    
    // Check if OTP is expired
    if (new Date() > serviceRequest.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please generate a new one."
      });
    }
    
    // Verify OTP
    if (serviceRequest.completionOTP !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP"
      });
    }
    
    // OTP is valid - mark service request as completed
    serviceRequest.status = 'Completed';
    serviceRequest.completionOTP = null; // Clear OTP after use
    serviceRequest.otpGeneratedAt = null;
    serviceRequest.otpExpiresAt = null;
    
    await serviceRequest.save();
    
    // Also update the corresponding Job status to 'completed'
    const Job = require('../models/Job');
    const job = await Job.findOne({ serviceRequest: requestId });
    
    if (job) {
      job.status = 'completed';
      await job.save();
      console.log('Job status updated to completed:', job._id);
    } else {
      console.log('No job found for service request:', requestId);
    }
    
    res.json({
      success: true,
      message: "Job completed successfully",
      data: serviceRequest
    });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    res.status(500).json({
      success: false,
      message: "Failed to verify OTP",
      error: error.message
    });
  }
};