const { validationResult } = require('express-validator');

/**
 * Runs after express-validator chains.
 * Returns the first validation error as a 400 JSON response.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

module.exports = validate;
