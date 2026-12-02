const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { isNonEmptyString, isValidEmail, isValidRollNumber } = require('../utils/validators');

function signToken(user) {
  return jwt.sign(
    {
      userId: user.user_id,
      rollNumber: user.roll_number,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
}

async function register(req, res, next) {
  try {
    const { full_name, roll_number, email, password, confirm_password, phone, department } = req.body;

    if (!isNonEmptyString(full_name, 2, 120)) {
      return res.status(400).json({ success: false, message: 'Full name must be between 2 and 120 characters.' });
    }
    if (!isValidRollNumber(roll_number)) {
      return res.status(400).json({ success: false, message: 'Roll number must be 4-30 alphanumeric characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }
    if (confirm_password !== undefined && password !== confirm_password) {
      return res.status(400).json({ success: false, message: 'Password and confirm password do not match.' });
    }

    const cleanName = full_name.trim();
    const cleanRoll = roll_number.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone ? String(phone).trim() : null;
    const cleanDept = isNonEmptyString(department, 2, 80) ? department.trim() : 'MCA';

    const [existing] = await pool.execute(
      'SELECT user_id FROM users WHERE roll_number = ? OR email = ? LIMIT 1',
      [cleanRoll, cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'A student with this roll number or email is already registered.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      `INSERT INTO users (full_name, roll_number, email, phone, password_hash, role, department)
       VALUES (?, ?, ?, ?, ?, 'student', ?)`,
      [cleanName, cleanRoll, cleanEmail, cleanPhone, passwordHash, cleanDept]
    );

    const [rows] = await pool.execute(
      `SELECT user_id, full_name, roll_number, email, phone, role, department, is_active, created_at
       FROM users WHERE user_id = ?`,
      [result.insertId]
    );

    const user = rows[0];
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message: 'Student registration successful.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { roll_number, password } = req.body;

    if (!isNonEmptyString(roll_number, 3, 30) || typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Roll number and password are required.',
      });
    }

    const cleanRoll = roll_number.trim().toUpperCase();

    const [rows] = await pool.execute(
      `SELECT u.user_id, u.full_name, u.roll_number, u.email, u.phone, u.password_hash, u.role, u.department, u.is_active,
              d.driver_id, d.license_number, d.badge_code, d.verification_status, d.avg_rating, d.total_trips
       FROM users u
       LEFT JOIN drivers d ON u.user_id = d.user_id
       WHERE UPPER(u.roll_number) = ?
       LIMIT 1`,
      [cleanRoll]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid roll number or password.',
      });
    }

    const found = rows[0];
    if (!found.is_active) {
      return res.status(403).json({
        success: false,
        message: 'This account is currently deactivated.',
      });
    }

    const isMatch = await bcrypt.compare(password, found.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid roll number or password.',
      });
    }

    const { password_hash, ...safeUser } = found;
    const token = signToken(safeUser);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: safeUser,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login };
