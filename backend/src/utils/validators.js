/**
 * VPA Validation: Virtual Payment Address for UPI
 * Pattern: ^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$
 * Valid examples: user@paytm, john.doe@okhdfcbank, user_123@phonepe
 */
const validateVPA = (vpa) => {
  if (!vpa || typeof vpa !== 'string') {
    return false;
  }
  const vpaRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
  return vpaRegex.test(vpa);
};

/**
 * Luhn Algorithm for card number validation
 * Valid lengths: 13-19 digits
 */
const validateCardNumber = (cardNumber) => {
  if (!cardNumber || typeof cardNumber !== 'string') {
    return false;
  }

  // Remove spaces and dashes
  const cleaned = cardNumber.replace(/[\s-]/g, '');

  // Check if only digits
  if (!/^\d+$/.test(cleaned)) {
    return false;
  }

  // Check length
  if (cleaned.length < 13 || cleaned.length > 19) {
    return false;
  }

  // Luhn algorithm
  let sum = 0;
  let isEven = false;

  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
};

/**
 * Card Network Detection from card number
 * - Visa: starts with 4
 * - Mastercard: starts with 51-55
 * - Amex: starts with 34 or 37
 * - RuPay: starts with 60, 65, or 81-89
 */
const detectCardNetwork = (cardNumber) => {
  if (!cardNumber || typeof cardNumber !== 'string') {
    return 'unknown';
  }

  const cleaned = cardNumber.replace(/[\s-]/g, '');

  if (!/^\d+$/.test(cleaned)) {
    return 'unknown';
  }

  const firstTwoDigits = cleaned.substring(0, 2);
  const firstDigit = cleaned.charAt(0);

  // Visa
  if (firstDigit === '4') {
    return 'visa';
  }

  // Mastercard (51-55)
  const twoDigitNum = parseInt(firstTwoDigits, 10);
  if (twoDigitNum >= 51 && twoDigitNum <= 55) {
    return 'mastercard';
  }

  // Amex (34, 37)
  if (firstTwoDigits === '34' || firstTwoDigits === '37') {
    return 'amex';
  }

  // RuPay (60, 65, 81-89)
  if (
    firstTwoDigits === '60' ||
    firstTwoDigits === '65' ||
    (twoDigitNum >= 81 && twoDigitNum <= 89)
  ) {
    return 'rupay';
  }

  return 'unknown';
};

/**
 * Card Expiry Date Validation
 * Accepts both 2-digit (YY) and 4-digit (YYYY) formats
 * Must be in future or current month
 */
const validateCardExpiry = (month, year) => {
  if (!month || !year) {
    return false;
  }

  // Parse month
  const monthNum = parseInt(month, 10);
  if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
    return false;
  }

  // Parse year
  let yearNum = parseInt(year, 10);
  if (isNaN(yearNum)) {
    return false;
  }

  // Convert 2-digit year to 4-digit
  if (year.length === 2) {
    yearNum = 2000 + yearNum;
  }

  // Get current date
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-12

  // Check if expiry is in future or current month
  if (yearNum > currentYear) {
    return true;
  }

  if (yearNum === currentYear && monthNum >= currentMonth) {
    return true;
  }

  return false;
};

module.exports = {
  validateVPA,
  validateCardNumber,
  detectCardNetwork,
  validateCardExpiry,
};
