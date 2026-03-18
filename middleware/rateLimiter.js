// Simple in-memory rate limiter (use Redis in production)
class RateLimiter {
  constructor(windowMs = 15 * 60 * 1000, maxRequests = 100) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.requests = new Map();
  }

  middleware() {
    return (req, res, next) => {
      const key = req.ip || req.connection.remoteAddress;
      const now = Date.now();
      
      // Clean up old entries
      this.cleanup(now);
      
      // Get current request count for this IP
      const userRequests = this.requests.get(key) || [];
      
      // Filter requests within the current window
      const recentRequests = userRequests.filter(time => now - time < this.windowMs);
      
      if (recentRequests.length >= this.maxRequests) {
        return res.status(429).json({
          success: false,
          message: 'Too many requests, please try again later',
          retryAfter: Math.ceil(this.windowMs / 1000)
        });
      }
      
      // Add current request
      recentRequests.push(now);
      this.requests.set(key, recentRequests);
      
      next();
    };
  }

  cleanup(now) {
    // Clean up old entries every 100 requests to prevent memory leaks
    if (this.requests.size > 1000) {
      for (const [key, requests] of this.requests.entries()) {
        const recentRequests = requests.filter(time => now - time < this.windowMs);
        if (recentRequests.length === 0) {
          this.requests.delete(key);
        } else {
          this.requests.set(key, recentRequests);
        }
      }
    }
  }
}

// Create rate limiters for different endpoints
const generalLimiter = new RateLimiter(15 * 60 * 1000, 100); // 100 requests per 15 minutes
const orderLimiter = new RateLimiter(5 * 60 * 1000, 10); // 10 orders per 5 minutes
const paymentLimiter = new RateLimiter(5 * 60 * 1000, 5); // 5 payment attempts per 5 minutes

module.exports = {
  RateLimiter,
  generalLimiter: generalLimiter.middleware(),
  orderLimiter: orderLimiter.middleware(),
  paymentLimiter: paymentLimiter.middleware()
};