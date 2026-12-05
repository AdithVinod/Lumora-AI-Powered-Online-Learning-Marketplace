import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, no token', code: 'NO_TOKEN' });
    }

    const token = header.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const expired = err.name === 'TokenExpiredError';
      return res.status(401).json({
        message: expired ? 'Session expired' : 'Invalid token',
        code: expired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
      });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists', code: 'TOKEN_INVALID' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended' });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const authorize = (...allowedRoles) => (req, res, next) => {
  const hasRole = req.user.roles.some((role) => allowedRoles.includes(role));
  if (!hasRole) {
    return res.status(403).json({ message: 'You do not have permission to perform this action' });
  }
  next();
};