const mongoose = require('mongoose');

const securityEventSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  eventType: {
    type: String,
    enum: ['login_attempt', 'failed_login', 'successful_login', 'logout', 
           'transaction_attempt', 'suspicious_activity', 'password_change', 
           'biometric_setup', 'device_change'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low'
  },
  ipAddress: {
    type: String
  },
  deviceInfo: {
    type: String
  },
  location: {
    type: String
  },
  details: {
    type: Map,
    of: String,
    default: {}
  },
  resolved: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for monitoring queries
securityEventSchema.index({ userId: 1, createdAt: -1 });
securityEventSchema.index({ eventType: 1, severity: 1 });

module.exports = mongoose.model('SecurityEvent', securityEventSchema);

