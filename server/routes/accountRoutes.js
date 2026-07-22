const express = require('express');
const router = express.Router();
const { getAccounts, getAccount, deleteAccount } = require('../controllers/accountController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAccounts);
router.get('/:id', protect, getAccount);
router.delete('/:id', protect, deleteAccount);

module.exports = router;
