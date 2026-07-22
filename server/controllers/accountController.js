const asyncHandler = require('express-async-handler');
const Account = require('../models/Account');

// @desc    Get all accounts for logged-in user
// @route   GET /api/accounts
// @access  Private
const getAccounts = asyncHandler(async (req, res) => {
  const accounts = await Account.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: accounts.length, accounts });
});

// @desc    Get single account
// @route   GET /api/accounts/:id
// @access  Private
const getAccount = asyncHandler(async (req, res) => {
  const account = await Account.findOne({ _id: req.params.id, userId: req.user._id });
  if (!account) {
    res.status(404);
    throw new Error('Account not found');
  }
  res.status(200).json({ success: true, account });
});

// @desc    Delete account
// @route   DELETE /api/accounts/:id
// @access  Private
const deleteAccount = asyncHandler(async (req, res) => {
  const account = await Account.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!account) {
    res.status(404);
    throw new Error('Account not found');
  }
  res.status(200).json({ success: true, message: 'Account deleted' });
});

module.exports = { getAccounts, getAccount, deleteAccount };
