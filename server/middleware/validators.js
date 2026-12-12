const { body } = require('express-validator');

const CATEGORIES = ['Tools', 'Books', 'Electronics', 'Kitchen', 'Sports', 'Clothing', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

// ── Auth validators ─────────────────────────────────────────────────────────

exports.registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters')
    .escape(),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Mobile number is required')
    .matches(/^\+?[0-9]{7,15}$/).withMessage('Please provide a valid mobile number (7–15 digits)'),
];

exports.loginValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

// ── Item validators ─────────────────────────────────────────────────────────

exports.createItemValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters')
    .escape(),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters')
    .escape(),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('condition')
    .notEmpty().withMessage('Condition is required')
    .isIn(CONDITIONS).withMessage(`Condition must be one of: ${CONDITIONS.join(', ')}`),
  body('imageUrl')
    .optional({ checkFalsy: true })
    .isURL().withMessage('Image URL must be a valid URL')
    .isLength({ max: 500 }).withMessage('Image URL cannot exceed 500 characters'),
  body('location')
    .trim()
    .notEmpty().withMessage('Location is required')
    .isLength({ min: 3, max: 100 }).withMessage('Location must be between 3 and 100 characters')
    .escape(),
];

exports.updateItemValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters')
    .escape(),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters')
    .escape(),
  body('category')
    .optional()
    .isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('condition')
    .optional()
    .isIn(CONDITIONS).withMessage(`Condition must be one of: ${CONDITIONS.join(', ')}`),
  body('imageUrl')
    .optional({ checkFalsy: true })
    .isURL().withMessage('Image URL must be a valid URL'),
  body('location')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('Location must be between 3 and 100 characters')
    .escape(),
];

// ── Request validators ───────────────────────────────────────────────────────

exports.createRequestValidator = [
  body('itemId')
    .notEmpty().withMessage('Item ID is required')
    .isMongoId().withMessage('Invalid item ID format'),
  body('message')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Message cannot exceed 300 characters')
    .escape(),
];
