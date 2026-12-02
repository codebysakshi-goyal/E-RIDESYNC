const express = require('express');
const { getDashboard, getReports } = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/dashboard', authenticateToken, authorizeRoles('admin'), getDashboard);
router.get('/reports', authenticateToken, authorizeRoles('admin'), getReports);

module.exports = router;
