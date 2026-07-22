const express = require('express');
const router = express.Router();
const { getMonthlyReport, getCategoryReport, getYearlyReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/monthly', protect, getMonthlyReport);
router.get('/category', protect, getCategoryReport);
router.get('/yearly', protect, getYearlyReport);

module.exports = router;
