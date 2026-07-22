const asyncHandler = require('express-async-handler');
const Goal = require('../models/Goal');

// @desc    Get all savings goals
// @route   GET /api/goals
// @access  Private
const getGoals = asyncHandler(async (req, res) => {
  const goals = await Goal.find({ userId: req.user._id }).sort({ deadline: 1 });
  res.status(200).json({ success: true, count: goals.length, goals });
});

// @desc    Create savings goal
// @route   POST /api/goals
// @access  Private
const createGoal = asyncHandler(async (req, res) => {
  const { goalName, targetAmount, savedAmount, deadline } = req.body;
  if (!goalName || !targetAmount || !deadline) {
    res.status(400);
    throw new Error('Please provide goalName, targetAmount and deadline');
  }

  const goal = await Goal.create({
    userId: req.user._id,
    goalName,
    targetAmount,
    savedAmount: savedAmount || 0,
    deadline,
  });

  res.status(201).json({ success: true, goal });
});

// @desc    Update savings goal
// @route   PUT /api/goals/:id
// @access  Private
const updateGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
  if (!goal) {
    res.status(404);
    throw new Error('Goal not found');
  }

  goal.goalName = req.body.goalName ?? goal.goalName;
  goal.targetAmount = req.body.targetAmount ?? goal.targetAmount;
  goal.savedAmount = req.body.savedAmount ?? goal.savedAmount;
  goal.deadline = req.body.deadline ?? goal.deadline;

  await goal.save();

  res.status(200).json({ success: true, goal });
});

// @desc    Delete savings goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!goal) {
    res.status(404);
    throw new Error('Goal not found');
  }
  res.status(200).json({ success: true, message: 'Goal deleted' });
});

module.exports = { getGoals, createGoal, updateGoal, deleteGoal };
