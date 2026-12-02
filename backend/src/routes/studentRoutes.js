const express = require('express');
const { getProfile, updateProfile } = require('../controllers/studentController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);

module.exports = router;
