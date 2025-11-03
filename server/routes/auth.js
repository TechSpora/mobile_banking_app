const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Account = require('../models/Account');
const auth = require('../middleware/auth');
const { logSecurityEvent, detectSuspiciousActivity, generateAccountNumber } = require('../utils/security');
const router = express.Router();

// Register
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('fullName').trim().notEmpty(),
  body('phone').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, fullName, phone } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      email,
      password,
      fullName,
      phone
    });

    // Create default checking account
    const account = await Account.create({
      userId: user._id,
      accountNumber: generateAccountNumber(),
      accountType: 'checking',
      balance: 1000.00 // Initial balance for demo
    });

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Log security event
    await logSecurityEvent(user._id, 'successful_login', 'low', {
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent']
    });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        biometricEnabled: user.biometricEnabled
      },
      account: {
        accountNumber: account.accountNumber,
        balance: account.balance
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      await logSecurityEvent(null, 'failed_login', 'medium', {
        ipAddress: req.ip,
        deviceInfo: req.headers['user-agent'],
        additionalDetails: { email }
      });
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if account is locked
    if (user.lockUntil && user.lockUntil > Date.now()) {
      return res.status(403).json({ 
        message: 'Account is temporarily locked due to multiple failed login attempts' 
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      user.failedLoginAttempts += 1;
      
      // Lock account after 5 failed attempts
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = Date.now() + 30 * 60 * 1000; // 30 minutes
        await logSecurityEvent(user._id, 'suspicious_activity', 'high', {
          ipAddress: req.ip,
          deviceInfo: req.headers['user-agent']
        });
      }
      
      await user.save();
      
      await logSecurityEvent(user._id, 'failed_login', 'medium', {
        ipAddress: req.ip,
        deviceInfo: req.headers['user-agent']
      });
      
      const isSuspicious = await detectSuspiciousActivity(user._id, {
        ipAddress: req.ip,
        deviceInfo: req.headers['user-agent']
      });
      
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Reset failed attempts on successful login
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    await logSecurityEvent(user._id, 'successful_login', 'low', {
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent']
    });

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        biometricEnabled: user.biometricEnabled
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Biometric authentication
router.post('/biometric-auth', [
  body('biometricId').notEmpty(),
  body('deviceToken').optional()
], async (req, res) => {
  try {
    const { biometricId, deviceToken } = req.body;

    const user = await User.findOne({ biometricId, biometricEnabled: true });
    if (!user) {
      await logSecurityEvent(null, 'failed_login', 'medium', {
        ipAddress: req.ip,
        deviceInfo: req.headers['user-agent'],
        additionalDetails: { method: 'biometric' }
      });
      return res.status(401).json({ message: 'Biometric authentication failed' });
    }

    if (deviceToken) {
      user.deviceToken = deviceToken;
      await user.save();
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    await logSecurityEvent(user._id, 'successful_login', 'low', {
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'],
      additionalDetails: { method: 'biometric' }
    });

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        biometricEnabled: user.biometricEnabled
      }
    });
  } catch (error) {
    console.error('Biometric auth error:', error);
    res.status(500).json({ message: 'Server error during biometric authentication' });
  }
});

// Enable biometric
router.post('/enable-biometric', auth, async (req, res) => {
  try {
    const { biometricId } = req.body;

    req.user.biometricEnabled = true;
    req.user.biometricId = biometricId;
    await req.user.save();

    await logSecurityEvent(req.user._id, 'biometric_setup', 'low', {
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent']
    });

    res.json({ message: 'Biometric authentication enabled', biometricEnabled: true });
  } catch (error) {
    console.error('Enable biometric error:', error);
    res.status(500).json({ message: 'Server error enabling biometric' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        email: req.user.email,
        fullName: req.user.fullName,
        phone: req.user.phone,
        biometricEnabled: req.user.biometricEnabled
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

