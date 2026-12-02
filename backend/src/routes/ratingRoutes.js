const express = require('express');
const { createRating, getMyRatings } = require('../controllers/ratingController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', authenticateToken, createRating);
router.get('/my', authenticateToken, getMyRatings);

module.exports = router;
