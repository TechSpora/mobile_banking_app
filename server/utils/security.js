const SecurityEvent = require('../models/SecurityEvent');

const logSecurityEvent = async (userId, eventType, severity, details = {}) => {
  try {
    await SecurityEvent.create({
      userId,
      eventType,
      severity,
      ipAddress: details.ipAddress,
      deviceInfo: details.deviceInfo,
      location: details.location,
      details: details.additionalDetails || {}
    });
  } catch (error) {
    console.error('Error logging security event:', error);
  }
};

const detectSuspiciousActivity = async (userId, eventDetails) => {
  // Check for multiple failed login attempts
  const recentFailedLogins = await SecurityEvent.countDocuments({
    userId,
    eventType: 'failed_login',
    createdAt: { $gte: new Date(Date.now() - 15 * 60 * 1000) } // Last 15 minutes
  });

  if (recentFailedLogins >= 5) {
    await logSecurityEvent(userId, 'suspicious_activity', 'high', {
      ...eventDetails,
      additionalDetails: { reason: 'Multiple failed login attempts' }
    });
    return true;
  }

  return false;
};

const generateAccountNumber = () => {
  return 'ACC' + Date.now().toString() + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
};

module.exports = {
  logSecurityEvent,
  detectSuspiciousActivity,
  generateAccountNumber
};

