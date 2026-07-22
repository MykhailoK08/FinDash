const express = require('express');
const router = express.Router();
const {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  exportTransactionsCSV,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');

router.get('/export/csv', protect, exportTransactionsCSV);
router.get('/', protect, getTransactions);
router.post('/', protect, createTransaction);
router.get('/:id', protect, getTransaction);
router.put('/:id', protect, updateTransaction);
router.delete('/:id', protect, deleteTransaction);

module.exports = router;
