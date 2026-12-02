function errorHandler(err, req, res, next) {
  // Handle MySQL SIGNAL SQLSTATE '45000' trigger/procedure business errors
  if (err && (err.sqlState === '45000' || err.errno === 1644)) {
    const msg = err.sqlMessage || err.message || 'Database constraint violation.';
    const statusCode =
      msg.toLowerCase().includes('insufficient') ||
      msg.toLowerCase().includes('already') ||
      msg.toLowerCase().includes('overbooking')
        ? 409
        : 400;

    return res.status(statusCode).json({
      success: false,
      message: msg,
    });
  }

  // Handle MySQL duplicate key errors
  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with this unique identifier already exists.',
    });
  }

  // Handle MySQL check constraint violations
  if (err && err.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({
      success: false,
      message: 'Input violates database integrity constraints.',
    });
  }

  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error('[E-RIDESYNC Server Error]:', err);
  }

  return res.status(status).json({
    success: false,
    message: err.statusCode ? err.message : 'Internal server error. Please try again later.',
  });
}

module.exports = { errorHandler };
