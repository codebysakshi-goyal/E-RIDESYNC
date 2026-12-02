function isNonEmptyString(value, minLen = 1, maxLen = 255) {
  return typeof value === 'string' && value.trim().length >= minLen && value.trim().length <= maxLen;
}

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidRollNumber(rollNumber) {
  if (typeof rollNumber !== 'string') return false;
  return /^[A-Za-z0-9_-]{4,30}$/.test(rollNumber.trim());
}

function isPositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}

function isValidOtp(otp) {
  return typeof otp === 'string' && /^[0-9]{4}$/.test(otp.trim());
}

module.exports = {
  isNonEmptyString,
  isValidEmail,
  isValidRollNumber,
  isPositiveInt,
  isValidOtp,
};
