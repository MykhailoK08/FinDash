const asyncHandler = require('express-async-handler');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

const currentMonth = () => new Date().toISOString().slice(0, 7); // YYYY-MM

// @desc    Get all budgets for a given month (defaults to current month)
// @route   GET /api/budgets
// @access  Private
const getBudgets = asyncHandler(async (req, res) => {
  const month = req.query.month || currentMonth();
  const budgets = await Budget.find({ userId: req.user._id, month });
  res.status(200).json({ success: true, month, budgets });
});

// @desc    Create budget
// @route   POST /api/budgets
// @access  Private
const createBudget = asyncHandler(async (req, res) => {
  const { category, budget, month } = req.body;
  if (!category || budget === undefined) {
    res.status(400);
    throw new Error('Please provide category and budget amount');
  }

  const targetMonth = month || currentMonth();

  const exists = await Budget.findOne({ userId: req.user._id, category, month: targetMonth });
  if (exists) {
    res.status(400);
    throw new Error('Budget already exists for this category and month');
  }

  const created = await Budget.create({
    userId: req.user._id,
    category,
    budget,
    month: targetMonth,
  });

  res.status(201).json({ success: true, budget: created });
});

// @desc    Update budget
// @route   PUT /api/budgets/:id
// @access  Private
const updateBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({ _id: req.params.id, userId: req.user._id });
  if (!budget) {
    res.status(404);
    throw new Error('Budget not found');
  }

  budget.budget = req.body.budget ?? budget.budget;
  budget.category = req.body.category ?? budget.category;
  await budget.save();

  res.status(200).json({ success: true, budget });
});

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!budget) {
    res.status(404);
    throw new Error('Budget not found');
  }
  res.status(200).json({ success: true, message: 'Budget deleted' });
});

// @desc    Recalculate "spent" for all budgets in a month from actual transactions
// @route   POST /api/budgets/recalculate
// @access  Private
const recalculateBudgets = asyncHandler(async (req, res) => {
  const month = req.body.month || currentMonth();
  const [year, mon] = month.split('-').map(Number);
  const startDate = new Date(year, mon - 1, 1);
  const endDate = new Date(year, mon, 0, 23, 59, 59);

  const budgets = await Budget.find({ userId: req.user._id, month });

  for (const b of budgets) {
    const agg = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          category: b.category,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    b.spent = agg.length ? agg[0].total : 0;
    await b.save();
  }

  res.status(200).json({ success: true, budgets });
});

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget, recalculateBudgets };
