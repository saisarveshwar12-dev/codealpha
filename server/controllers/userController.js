import User from '../models/User.js';
import AppError from '../utils/AppError.js';

const formatProfile = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  shippingAddress: user.shippingAddress || {
    address: '',
    city: '',
    state: '',
    pinCode: '',
  },
  createdAt: user.createdAt,
});

/**
 * @desc    Get user profile
 * @route   GET /api/users/profile
 * @access  Private
 */
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      success: true,
      user: formatProfile(user),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    const { name, phone, shippingAddress } = req.body;

    if (typeof name === 'string' && name.trim()) {
      user.name = name.trim();
    }

    if (typeof phone === 'string') {
      user.phone = phone.trim();
    }

    if (shippingAddress && typeof shippingAddress === 'object') {
      user.shippingAddress = {
        address:
          typeof shippingAddress.address === 'string'
            ? shippingAddress.address.trim()
            : user.shippingAddress?.address || '',
        city:
          typeof shippingAddress.city === 'string'
            ? shippingAddress.city.trim()
            : user.shippingAddress?.city || '',
        state:
          typeof shippingAddress.state === 'string'
            ? shippingAddress.state.trim()
            : user.shippingAddress?.state || '',
        pinCode:
          typeof shippingAddress.pinCode === 'string'
            ? shippingAddress.pinCode.trim()
            : user.shippingAddress?.pinCode || '',
      };
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: formatProfile(updatedUser),
    });
  } catch (err) {
    next(err);
  }
};
