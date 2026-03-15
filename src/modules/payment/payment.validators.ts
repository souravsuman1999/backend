import { body } from 'express-validator';

export const createOrderValidators = [
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be at least 1'),
  body('currency').optional().trim().isLength({ min: 3, max: 3 }),
  body('description').optional().trim(),
];

export const verifyPaymentValidators = [
  body('orderId').trim().notEmpty().withMessage('Order ID required'),
  body('paymentId').trim().notEmpty().withMessage('Payment ID required'),
  body('signature').trim().notEmpty().withMessage('Signature required'),
];
