const { pool } = require('../config/db');

async function getAllLocations(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT location_id, location_name, location_code, zone_type, description
       FROM locations
       WHERE is_active = 1
       ORDER BY FIELD(zone_type, 'hostel', 'academic', 'facility', 'gate'), location_id ASC`
    );

    return res.status(200).json({
      success: true,
      locations: rows,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAllLocations };
