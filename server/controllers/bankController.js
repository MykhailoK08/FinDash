const asyncHandler = require('express-async-handler');
const bankService = require('../services/bankService');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

// @desc    Preview current banking data source (accounts + summary) without importing
// @route   GET /api/bank/preview
// @access  Private
const previewBankData = asyncHandler(async (req, res) => {
  const accounts = await bankService.getAccounts();
  const summary = await bankService.getDashboardSummary();
  res.status(200).json({ success: true, accounts, summary });
});

// @desc    Import demo bank data (accounts + transactions) into MongoDB for the logged-in user
// @route   POST /api/bank/import-demo
// @access  Private
const importDemoBankData = asyncHandler(async (req, res) => {
  const { accounts, transactions } = await bankService.importDemoData();
  const userId = req.user._id;

  let accountsCreated = 0;
  let accountsSkipped = 0;
  const accountIdMap = {}; // externalId -> Mongo _id

  for (const acc of accounts) {
    const existing = await Account.findOne({ userId, externalId: acc.id });
    if (existing) {
      accountIdMap[acc.id] = existing._id;
      accountsSkipped++;
      continue;
    }
    const created = await Account.create({
      userId,
      externalId: acc.id,
      bankName: acc.bankName,
      accountNumber: acc.accountNumber,
      accountType: acc.accountType,
      currency: acc.currency,
      balance: acc.balance,
      source: 'dummy',
    });
    accountIdMap[acc.id] = created._id;
    accountsCreated++;
  }

  let transactionsCreated = 0;
  let transactionsSkipped = 0;

  for (const txn of transactions) {
    const existing = await Transaction.findOne({ userId, externalId: txn.id });
    if (existing) {
      transactionsSkipped++;
      continue;
    }
    await Transaction.create({
      userId,
      accountId: accountIdMap[txn.accountId],
      externalId: txn.id,
      date: new Date(txn.date),
      description: txn.description,
      category: txn.category,
      amount: txn.amount,
      type: txn.type,
    });
    transactionsCreated++;
  }

  res.status(200).json({
    success: true,
    message: 'Demo bank data imported successfully',
    accountsCreated,
    accountsSkipped,
    transactionsCreated,
    transactionsSkipped,
  });
});

module.exports = { previewBankData, importDemoBankData };
