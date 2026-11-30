/**
 * Validation Middleware Wrapper — Hemos Backend
 * ================================================
 * Wraps express-validator validation chains into a reusable middleware
 * that returns structured 422 errors when validation fails.
 *
 * Usage:
 *   const { body } = require('express-validator');
 *   const validate = require('../middleware/validate');
 *
 *   router.post(
 *     '/register',
 *     validate([
 *       body('email').isEmail().withMessage('Valid email is required'),
 *       body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
 *     ]),
 *     registerController
 *   );
 */

const { validationResult } = require('express-validator');

/**
 * Run an array of express-validator validation chains and, if any fail,
 * respond with a 422 containing every error message.
 *
 * @param {import('express-validator').ValidationChain[]} validations
 * @returns {import('express').RequestHandler}
 */
const validate = (validations) => {
  return async (req, res, next) => {
    // Execute all validation chains in parallel
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);

    if (errors.isEmpty()) {
      return next();
    }

    // Format errors into a flat array of { field, message } objects
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
    });
  };
};

module.exports = validate;
