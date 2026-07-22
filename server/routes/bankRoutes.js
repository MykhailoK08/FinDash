const express = require('express');
const router = express.Router();
const { previewBankData, importDemoBankData } = require('../controllers/bankController');
const { protect } = require('../middleware/authMiddleware');

router.get('/preview', protect, previewBankData);
router.post('/import-demo', protect, importDemoBankData);

module.exports = router;
