const asyncHandler = require('express-async-handler');
const Transaction = require('../models/Transaction');

// @desc    Monthly report (income/expense/category breakdown for a given month)
// @route   GET /api/reports/monthly?month=YYYY-MM
// @access  Private
const getMonthlyReport = asyncHandler(async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const [year, mon] = month.split('-').map(Number);
  const start = new Date(year, mon - 1, 1);
  const end = new Date(year, mon, 0, 23, 59, 59);

  const transactions = await Transaction.find({
    userId: req.user._id,
    date: { $gte: start, $lte: end },
  }).sort({ date: 1 });

  const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const byCategory = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    });

  res.status(200).json({
    success: true,
    month,
    income,
    expense,
    net: income - expense,
    byCategory,
    transactions,
  });
});

// @desc    Category report across a date range
// @route   GET /api/reports/category?startDate=&endDate=
// @access  Private
const getCategoryReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const match = { userId: req.user._id, type: 'expense' };
  if (startDate || endDate) {
    match.date = {};
    if (startDate) match.date.$gte = new Date(startDate);
    if (endDate) match.date.$lte = new Date(endDate);
  }

  const breakdown = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);

  res.status(200).json({ success: true, breakdown });
});

// @desc    Yearly report (income/expense per month for a given year)
// @route   GET /api/reports/yearly?year=YYYY
// @access  Private
const getYearlyReport = asyncHandler(async (req, res) => {
  const year = parseInt(req.query.year, 10) || new Date().getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31, 23, 59, 59);

  const monthly = await Transaction.aggregate([
    { $match: { userId: req.user._id, date: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: { month: { $month: '$date' }, type: '$type' },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.month': 1 } },
  ]);

  res.status(200).json({ success: true, year, monthly });
});

module.exports = { getMonthlyReport, getCategoryReport, getYearlyReport };
