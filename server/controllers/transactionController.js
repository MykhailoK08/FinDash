const asyncHandler = require('express-async-handler');
const { Parser } = require('json2csv');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');

// @desc    Get transactions with search, filter, sort, pagination
// @route   GET /api/transactions
// @access  Private
const getTransactions = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    type,
    accountId,
    startDate,
    endDate,
    sortBy = 'date',
    order = 'desc',
    page = 1,
    limit = 10,
  } = req.query;

  const query = { userId: req.user._id };

  if (search) {
    query.description = { $regex: search, $options: 'i' };
  }
  if (category) query.category = category;
  if (type) query.type = type;
  if (accountId) query.accountId = accountId;
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const sortField = ['date', 'amount', 'category', 'description'].includes(sortBy) ? sortBy : 'date';
  const sortOrder = order === 'asc' ? 1 : -1;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [transactions, total] = await Promise.all([
    Transaction.find(query)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limitNum)
      .populate('accountId', 'bankName accountType'),
    Transaction.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    transactions,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }
  res.status(200).json({ success: true, transaction });
});

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = asyncHandler(async (req, res) => {
  const { accountId, date, description, category, amount, type } = req.body;

  if (!accountId || !date || !description || !amount || !type) {
    res.status(400);
    throw new Error('Please provide accountId, date, description, amount and type');
  }

  const account = await Account.findOne({ _id: accountId, userId: req.user._id });
  if (!account) {
    res.status(404);
    throw new Error('Account not found');
  }

  const transaction = await Transaction.create({
    userId: req.user._id,
    accountId,
    date,
    description,
    category,
    amount,
    type,
  });

  // Keep account balance roughly in sync
  account.balance += type === 'income' ? amount : -amount;
  await account.save();

  res.status(201).json({ success: true, transaction });
});

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }

  const oldAmount = transaction.amount;
  const oldType = transaction.type;

  const { date, description, category, amount, type, accountId } = req.body;
  transaction.date = date ?? transaction.date;
  transaction.description = description ?? transaction.description;
  transaction.category = category ?? transaction.category;
  transaction.amount = amount ?? transaction.amount;
  transaction.type = type ?? transaction.type;
  transaction.accountId = accountId ?? transaction.accountId;

  await transaction.save();

  // Re-sync account balance: revert old effect, apply new effect
  const account = await Account.findById(transaction.accountId);
  if (account) {
    account.balance -= oldType === 'income' ? oldAmount : -oldAmount;
    account.balance += transaction.type === 'income' ? transaction.amount : -transaction.amount;
    await account.save();
  }

  res.status(200).json({ success: true, transaction });
});

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }

  const account = await Account.findById(transaction.accountId);
  if (account) {
    account.balance -= transaction.type === 'income' ? transaction.amount : -transaction.amount;
    await account.save();
  }

  res.status(200).json({ success: true, message: 'Transaction deleted' });
});

// @desc    Export transactions as CSV
// @route   GET /api/transactions/export/csv
// @access  Private
const exportTransactionsCSV = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 }).lean();

  const fields = ['date', 'description', 'category', 'amount', 'type'];
  const parser = new Parser({ fields });
  const csv = parser.parse(
    transactions.map((t) => ({
      date: new Date(t.date).toISOString().split('T')[0],
      description: t.description,
      category: t.category,
      amount: t.amount,
      type: t.type,
    }))
  );

  res.header('Content-Type', 'text/csv');
  res.attachment('transactions.csv');
  res.send(csv);
});

module.exports = {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  exportTransactionsCSV,
};
