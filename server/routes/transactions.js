const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const auth = require('../middleware/auth');
const stripe = require('../config/stripe');
const { logSecurityEvent } = require('../utils/security');
const router = express.Router();

// Get all transactions
router.get('/', auth, async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    
    const transactions = await Transaction.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('accountId', 'accountNumber accountType');

    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get transaction by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.userId
    }).populate('accountId', 'accountNumber accountType');

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json(transaction);
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create transaction (deposit/withdrawal)
router.post('/', auth, [
  body('accountId').notEmpty(),
  body('type').isIn(['deposit', 'withdrawal', 'transfer', 'payment']),
  body('amount').isFloat({ min: 0.01 }),
  body('description').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { accountId, type, amount, description, recipientAccount } = req.body;

    // Verify account ownership
    const account = await Account.findOne({ 
      _id: accountId, 
      userId: req.userId,
      isActive: true 
    });

    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    // Check balance for withdrawal
    if (type === 'withdrawal' && account.balance < amount) {
      return res.status(400).json({ message: 'Insufficient funds' });
    }

    // Create transaction
    const transaction = await Transaction.create({
      userId: req.userId,
      accountId,
      type,
      amount,
      description,
      recipientAccount: recipientAccount || null,
      status: 'pending',
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent']
    });

    // Update account balance
    if (type === 'deposit') {
      account.balance += amount;
    } else if (type === 'withdrawal') {
      account.balance -= amount;
    }

    await account.save();
    transaction.status = 'completed';
    await transaction.save();

    // Emit real-time update via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${req.userId}`).emit('transaction-update', {
        type: 'new_transaction',
        transaction: transaction.toObject()
      });
    }

    // Log security event
    await logSecurityEvent(req.userId, 'transaction_attempt', 'low', {
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'],
      additionalDetails: { transactionType: type, amount }
    });

    res.status(201).json(transaction);
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Transfer between accounts
router.post('/transfer', auth, [
  body('fromAccountId').notEmpty(),
  body('toAccountNumber').notEmpty(),
  body('amount').isFloat({ min: 0.01 }),
  body('description').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fromAccountId, toAccountNumber, amount, description } = req.body;

    // Get from account
    const fromAccount = await Account.findOne({ 
      _id: fromAccountId, 
      userId: req.userId,
      isActive: true 
    });

    if (!fromAccount) {
      return res.status(404).json({ message: 'Source account not found' });
    }

    // Check balance
    if (fromAccount.balance < amount) {
      return res.status(400).json({ message: 'Insufficient funds' });
    }

    // Get to account
    const toAccount = await Account.findOne({ 
      accountNumber: toAccountNumber,
      isActive: true 
    });

    if (!toAccount) {
      return res.status(404).json({ message: 'Recipient account not found' });
    }

    if (fromAccount._id.toString() === toAccount._id.toString()) {
      return res.status(400).json({ message: 'Cannot transfer to the same account' });
    }

    // Create withdrawal transaction
    const withdrawalTransaction = await Transaction.create({
      userId: req.userId,
      accountId: fromAccountId,
      type: 'transfer',
      amount,
      description: `Transfer to ${toAccountNumber}: ${description}`,
      recipientAccount: toAccountNumber,
      status: 'pending',
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent']
    });

    // Create deposit transaction for recipient
    const depositTransaction = await Transaction.create({
      userId: toAccount.userId,
      accountId: toAccount._id,
      type: 'transfer',
      amount,
      description: `Transfer from ${fromAccount.accountNumber}: ${description}`,
      recipientAccount: fromAccount.accountNumber,
      status: 'pending',
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent']
    });

    // Update balances
    fromAccount.balance -= amount;
    toAccount.balance += amount;

    await fromAccount.save();
    await toAccount.save();

    withdrawalTransaction.status = 'completed';
    depositTransaction.status = 'completed';
    await withdrawalTransaction.save();
    await depositTransaction.save();

    // Emit real-time updates
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${req.userId}`).emit('transaction-update', {
        type: 'new_transaction',
        transaction: withdrawalTransaction.toObject()
      });
      io.to(`user-${toAccount.userId}`).emit('transaction-update', {
        type: 'new_transaction',
        transaction: depositTransaction.toObject()
      });
    }

    await logSecurityEvent(req.userId, 'transaction_attempt', 'low', {
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'],
      additionalDetails: { transactionType: 'transfer', amount }
    });

    res.status(201).json({
      withdrawalTransaction,
      depositTransaction
    });
  } catch (error) {
    console.error('Transfer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Stripe payment
router.post('/payment', auth, [
  body('accountId').notEmpty(),
  body('amount').isFloat({ min: 0.01 }),
  body('description').trim().notEmpty(),
  body('token').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { accountId, amount, description, token } = req.body;

    // Verify account
    const account = await Account.findOne({ 
      _id: accountId, 
      userId: req.userId,
      isActive: true 
    });

    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    // Create Stripe charge
    try {
      const charge = await stripe.charges.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: 'usd',
        source: token,
        description: description
      });

      // Create transaction record
      const transaction = await Transaction.create({
        userId: req.userId,
        accountId,
        type: 'payment',
        amount,
        description,
        status: 'completed',
        stripePaymentId: charge.id,
        ipAddress: req.ip,
        deviceInfo: req.headers['user-agent']
      });

      // Update account balance
      account.balance += amount;
      await account.save();

      // Emit real-time update
      const io = req.app.get('io');
      if (io) {
        io.to(`user-${req.userId}`).emit('transaction-update', {
          type: 'new_transaction',
          transaction: transaction.toObject()
        });
      }

      await logSecurityEvent(req.userId, 'transaction_attempt', 'low', {
        ipAddress: req.ip,
        deviceInfo: req.headers['user-agent'],
        additionalDetails: { transactionType: 'payment', amount, stripeId: charge.id }
      });

      res.status(201).json({
        transaction,
        charge: {
          id: charge.id,
          status: charge.status
        }
      });
    } catch (stripeError) {
      console.error('Stripe error:', stripeError);
      res.status(400).json({ message: 'Payment processing failed', error: stripeError.message });
    }
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

