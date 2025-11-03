const express = require('express');
const SecurityEvent = require('../models/SecurityEvent');
const auth = require('../middleware/auth');
const router = express.Router();

// Get security events for user
router.get('/events', auth, async (req, res) => {
  try {
    const { limit = 50, skip = 0, severity, eventType } = req.query;
    
    const query = { userId: req.userId };
    if (severity) query.severity = severity;
    if (eventType) query.eventType = eventType;

    const events = await SecurityEvent.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    res.json(events);
  } catch (error) {
    console.error('Get security events error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get suspicious activities
router.get('/suspicious', auth, async (req, res) => {
  try {
    const events = await SecurityEvent.find({
      userId: req.userId,
      eventType: 'suspicious_activity',
      resolved: false
    })
      .sort({ createdAt: -1 });

    res.json(events);
  } catch (error) {
    console.error('Get suspicious activities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resolve security event
router.patch('/events/:id/resolve', auth, async (req, res) => {
  try {
    const event = await SecurityEvent.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    event.resolved = true;
    await event.save();

    res.json({ message: 'Event resolved', event });
  } catch (error) {
    console.error('Resolve event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get security summary
router.get('/summary', auth, async (req, res) => {
  try {
    const totalEvents = await SecurityEvent.countDocuments({ userId: req.userId });
    const suspiciousEvents = await SecurityEvent.countDocuments({
      userId: req.userId,
      eventType: 'suspicious_activity',
      resolved: false
    });
    const recentFailedLogins = await SecurityEvent.countDocuments({
      userId: req.userId,
      eventType: 'failed_login',
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
    });
    const lastLogin = await SecurityEvent.findOne({
      userId: req.userId,
      eventType: 'successful_login'
    }).sort({ createdAt: -1 });

    res.json({
      totalEvents,
      suspiciousEvents,
      recentFailedLogins,
      lastLogin: lastLogin ? lastLogin.createdAt : null
    });
  } catch (error) {
    console.error('Get security summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

