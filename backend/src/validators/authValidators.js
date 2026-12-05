import { body } from 'express-validator';

// Shared password policy, used by both register and reset-password
const passwordRule = body('password')
  .isLength({ min: 8, max: 64 }).withMessage('Password must be 8-64 characters')
  .matches(/[a-z]/).withMessage('Password needs a lowercase letter')
  .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
  .matches(/\d/).withMessage('Password needs a number')
  .matches(/[^A-Za-z0-9]/).withMessage('Password needs a special character');

// Only reset-password asks the user to type the password twice
const confirmRule = body('confirmPassword')
  .custom((value, { req }) => value === req.body.password)
  .withMessage('Passwords do not match');

export const registerRules = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters')
    .matches(/^[A-Za-z][A-Za-z\s.'-]*$/)
    .withMessage('Name can contain only letters, spaces, . \' and -'),
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  passwordRule,
  body('role').optional().isIn(['student', 'tutor']).withMessage('Role must be student or tutor'),
];

export const loginRules = [
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotPasswordRules = [
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
];

export const resetPasswordRules = [passwordRule, confirmRule];

export const googleRules = [
  body('credential').isString().notEmpty().withMessage('Google credential is required'),
  body('role').optional().isIn(['student', 'tutor']).withMessage('Role must be student or tutor'),
];