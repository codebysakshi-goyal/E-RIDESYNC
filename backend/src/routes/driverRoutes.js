const express = require('express');
const { getDriverDashboard, verifyBoardingOtp } = require('../controllers/driverController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/dashboard', authenticateToken, authorizeRoles('driver', 'admin'), getDriverDashboard);
router.post('/verify-otp', authenticateToken, authorizeRoles('driver', 'admin'), verifyBoardingOtp);

module.exports = router;
