import jwt from 'jsonwebtoken';

/**
 * Generate a signed JWT for the given user ID.
 */
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'your_secret_key') {
    throw new Error('JWT_SECRET is not configured properly');
  }
  return jwt.sign({ id: userId }, secret, { expiresIn: '7d' });
};

export default generateToken;
