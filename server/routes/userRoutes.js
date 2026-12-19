import express from 'express';
import { body } from 'express-validator';
import { getUserProfile, updateUserProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getUserProfile);

router.put(
  '/profile',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters'),
    body('phone')
      .optional()
      .trim()
      .isLength({ max: 20 })
      .withMessage('Phone number cannot exceed 20 characters'),
    body('shippingAddress.pinCode')
      .optional()
      .trim()
      .isLength({ max: 12 })
      .withMessage('PIN code cannot exceed 12 characters'),
    validateRequest,
  ],
  updateUserProfile
);

export default router;
