const { body, validationResult, query } = require('express-validator');

// Validation result handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: errors.array(),
      },
    });
  }
  next();
};

exports.handleValidationErrors = handleValidationErrors;

// Auth validation
exports.validateRegister = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('phoneNumber').optional().trim(),
  handleValidationErrors,
];

exports.validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

// Traveler validation
exports.validateTraveler = [
  body('currentCountry').trim().notEmpty().withMessage('Current country is required'),
  body('destinationCountry').trim().notEmpty().withMessage('Destination country is required'),
  body('travelDateFrom')
    .isISO8601()
    .withMessage('Valid travel date from is required (ISO8601 format)')
    .toDate(),
  body('travelDateTo')
    .isISO8601()
    .withMessage('Valid travel date to is required (ISO8601 format)')
    .toDate()
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.travelDateFrom)) {
        throw new Error('Travel date to must be after travel date from');
      }
      return true;
    }),
  body('maxSize')
    .isIn(['small', 'medium', 'large'])
    .withMessage('Max size must be small, medium, or large'),
  body('maxWeight').isFloat({ min: 0.1 }).withMessage('Max weight must be a positive number'),
  body('compensation').isFloat({ min: 0 }).withMessage('Compensation must be a non-negative number'),
  body('spacePhoto').optional().isURL().withMessage('Space photo must be a valid URL'),
  handleValidationErrors,
];

// Package request validation
exports.validatePackageRequest = [
  body('itemDescription').trim().notEmpty().withMessage('Item description is required'),
  body('originCountry').trim().notEmpty().withMessage('Origin country is required'),
  body('destinationCountry').trim().notEmpty().withMessage('Destination country is required'),
  body('packageSize')
    .isIn(['small', 'medium', 'large'])
    .withMessage('Package size must be small, medium, or large'),
  body('packageWeight')
    .isFloat({ min: 0.1 })
    .withMessage('Package weight must be a positive number'),
  body('budget').isFloat({ min: 0 }).withMessage('Budget must be a non-negative number'),
  handleValidationErrors,
];

// Match validation
exports.validateMessage = [
  body('message').trim().notEmpty().withMessage('Message cannot be empty'),
  handleValidationErrors,
];

// Profile validation
exports.validateProfileUpdate = [
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('phoneNumber').optional().trim(),
  handleValidationErrors,
];

