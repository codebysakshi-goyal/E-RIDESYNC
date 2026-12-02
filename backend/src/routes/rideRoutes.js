const express = require('express');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const {
  getRides,
  getRideById,
  createRide,
  updateRide,
  deleteRide,
  completeRide,
} = require('../controllers/rideController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return next();
  try {
    const decoded = jwt.verify(authHeader.slice(7).trim(), process.env.JWT_SECRET);
    const [rows] = await pool.execute(
      `SELECT u.user_id, u.role, d.driver_id
       FROM users u
       LEFT JOIN drivers d ON u.user_id = d.user_id
       WHERE u.user_id = ? AND u.is_active = 1`,
      [decoded.userId]
    );
    if (rows.length > 0) req.user = rows[0];
  } catch (_) {
    // Ignore optional auth failure for public ride details
  }
  return next();
}

router.get('/', getRides);
router.get('/:id', optionalAuth, getRideById);
router.post('/', authenticateToken, authorizeRoles('driver', 'admin'), createRide);
router.put('/:id', authenticateToken, authorizeRoles('driver', 'admin'), updateRide);
router.put('/:id/complete', authenticateToken, authorizeRoles('driver', 'admin'), completeRide);
router.delete('/:id', authenticateToken, authorizeRoles('driver', 'admin'), deleteRide);

module.exports = router;
