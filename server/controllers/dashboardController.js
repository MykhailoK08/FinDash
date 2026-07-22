const asyncHandler = require('express-async-handler');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');

const startOfMonth = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1);
const endOfMonth = (d = new Date()) => new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

// @desc    Get full dashboard summary (cards + recent transactions + budget + goals + chart data)
// @route   GET /api/dashboard
// @access  Private
const getDashboardData = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const accounts = await Account.find({ userId });
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  const [monthlyIncomeAgg, monthlyExpenseAgg] = await Promise.all([
    Transaction.aggregate([
      { $match: { userId, type: 'income', date: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { userId, type: 'expense', date: { $gte: monthStart, $lte: monthEnd } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  const monthlyIncome = monthlyIncomeAgg[0]?.total || 0;
  const monthlyExpense = monthlyExpenseAgg[0]?.total || 0;

  const recentTransactions = await Transaction.find({ userId })
    .sort({ date: -1 })
    .limit(6)
    .populate('accountId', 'bankName');

  const budgets = await Budget.find({ userId, month: now.toISOString().slice(0, 7) });
  const goals = await Goal.find({ userId }).sort({ deadline: 1 }).limit(4);

  // Category breakdown (current month, expenses only)
  const categoryBreakdown = await Transaction.aggregate([
    { $match: { userId, type: 'expense', date: { $gte: monthStart, $lte: monthEnd } } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
  ]);

  // Monthly spending trend (last 6 months)
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthlyTrend = await Transaction.aggregate([
    { $match: { userId, date: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { month: { $dateToString: { format: '%Y-%m', date: '$date' } }, type: '$type' },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.month': 1 } },
  ]);

  res.status(200).json({
    success: true,
    summary: {
      totalBalance,
      monthlyIncome,
      monthlyExpense,
      currentSavings: totalBalance,
    },
    recentTransactions,
    budgets,
    goals,
    charts: {
      categoryBreakdown: categoryBreakdown.map((c) => ({ category: c._id, total: c.total })),
      monthlyTrend,
      incomeVsExpense: [
        { name: 'Income', value: monthlyIncome },
        { name: 'Expense', value: monthlyExpense },
      ],
    },
  });
});

module.exports = { getDashboardData };
