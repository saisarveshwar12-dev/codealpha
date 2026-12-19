import express from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('shippingAddress.name')
      .trim()
      .notEmpty()
      .withMessage('Customer name is required'),
    body('shippingAddress.email')
      .trim()
      .isEmail()
      .withMessage('Valid email is required'),
    body('shippingAddress.phone')
      .trim()
      .notEmpty()
      .withMessage('Phone number is required')
      .isLength({ min: 7, max: 20 })
      .withMessage('Please provide a valid phone number'),
    body('shippingAddress.address')
      .trim()
      .notEmpty()
      .withMessage('Street address is required'),
    body('shippingAddress.city')
      .trim()
      .notEmpty()
      .withMessage('City is required'),
    body('shippingAddress.state')
      .trim()
      .notEmpty()
      .withMessage('State is required'),
    body('shippingAddress.pinCode')
      .trim()
      .notEmpty()
      .withMessage('PIN code is required')
      .isLength({ min: 4, max: 12 })
      .withMessage('Please provide a valid PIN code'),
    body('paymentMethod')
      .optional()
      .isIn(['COD'])
      .withMessage('Only Cash on Delivery (COD) is supported'),
    validateRequest,
  ],
  createOrder
);

router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);

export default router;
