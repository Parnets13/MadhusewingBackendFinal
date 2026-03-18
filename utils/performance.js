// Performance monitoring utility
class PerformanceMonitor {
  constructor() {
    this.timers = new Map();
  }

  start(label) {
    this.timers.set(label, {
      start: Date.now(),
      hrStart: process.hrtime()
    });
  }

  end(label) {
    const timer = this.timers.get(label);
    if (!timer) {
      console.warn(`⚠️ Timer '${label}' not found`);
      return null;
    }

    const hrEnd = process.hrtime(timer.hrStart);
    const duration = Date.now() - timer.start;
    const preciseMs = hrEnd[0] * 1000 + hrEnd[1] / 1000000;

    this.timers.delete(label);

    const result = {
      label,
      duration: `${duration}ms`,
      precise: `${preciseMs.toFixed(2)}ms`
    };

    console.log(`⏱️ ${label}: ${result.precise}`);
    return result;
  }

  middleware() {
    return (req, res, next) => {
      const label = `${req.method} ${req.path}`;
      this.start(label);

      const originalSend = res.send;
      res.send = function(data) {
        monitor.end(label);
        originalSend.call(this, data);
      };

      next();
    };
  }
}

const monitor = new PerformanceMonitor();

module.exports = { PerformanceMonitor, monitor };