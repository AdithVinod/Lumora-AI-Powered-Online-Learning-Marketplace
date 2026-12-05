import { body } from 'express-validator';

export const landingChatRules = [
  body('messages').isArray({ min: 1, max: 10 }).withMessage('messages must be a list of 1-10 items'),
  body('messages.*.role').isIn(['user', 'assistant']).withMessage('Invalid role'),
  body('messages.*.content')
    .isString().trim()
    .isLength({ min: 1, max: 500 }).withMessage('Each message must be 1-500 characters'),
  body('messages')
    .custom((m) => Array.isArray(m) && m[m.length - 1]?.role === 'user')
    .withMessage('The last message must be from the user'),
];