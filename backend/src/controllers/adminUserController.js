import mongoose from 'mongoose';
import User from '../models/User.js';

const ROLES = ['student', 'tutor', 'admin'];
const STATUSES = ['active', 'suspended'];

// Escape regex characters so searching "." or "(" can't break the query
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getUsers = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 5, 1), 50);
    const search = String(req.query.search ?? '').trim();
    const { role, status } = req.query;

    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    if (ROLES.includes(role)) filter.roles = role;
    if (STATUSES.includes(status)) filter.status = status;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('name email roles status avatar createdAt')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({ users, total, page, hasMore: page * limit < total });
  } catch (err) {
    next(err);
  }
};

export const setUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Status must be active or suspended' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Covers "admin suspends themselves" too, since they are an admin
    if (user.roles.includes('admin')) {
      return res.status(403).json({ message: 'Admin accounts cannot be suspended' });
    }

    user.status = status;
    if (status === 'suspended') {
      // Kill the refresh session so they can't get a new access token
      user.refreshTokenHash = undefined;
      user.refreshTokenExpires = undefined;
    }
    await user.save();

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
        status: user.status,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};