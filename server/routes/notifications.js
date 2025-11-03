const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();

// Update device token for push notifications
router.post('/device-token', auth, [
  body('deviceToken').notEmpty().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    req.user.deviceToken = req.body.deviceToken;
    await req.user.save();

    res.json({ message: 'Device token updated' });
  } catch (error) {
    console.error('Update device token error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send push notification (admin endpoint - would use FCM/APNS in production)
router.post('/send', auth, async (req, res) => {
  try {
    const { userId, title, body, data } = req.body;

    // In production, you would integrate with FCM (Firebase Cloud Messaging) 
    // or APNS (Apple Push Notification Service) here
    
    const user = await User.findById(userId);
    if (!user || !user.deviceToken) {
      return res.status(404).json({ message: 'User or device token not found' });
    }

    // Emit via Socket.IO as fallback
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${userId}`).emit('notification', {
        title,
        body,
        data,
        timestamp: new Date().toISOString()
      });
    }

    res.json({ message: 'Notification sent', deviceToken: user.deviceToken });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

