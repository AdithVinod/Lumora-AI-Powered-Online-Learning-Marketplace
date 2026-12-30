import User from '../models/User.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';
import { issueRefreshToken } from '../utils/refreshToken.js';
import { uploadBuffer, deleteImage } from '../utils/cloudinaryUpload.js';
import { isStrongPassword, PASSWORD_MESSAGE, NAME_PATTERN } from './authController.js';

const PHONE_PATTERN = /^[6-9]\d{9}$/;
const EDITABLE = ['name', 'phone', 'headline', 'bio'];

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    res.json({ user: sanitizeUser(user), hasPassword: Boolean(user.password) });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    // Only these fields are copied, so roles, email and status cannot be changed
    for (const field of EDITABLE) {
      const value = req.body?.[field];
      if (value === undefined) continue;
      if (typeof value !== 'string') {
        return res.status(400).json({ message: `Invalid ${field}` });
      }
      const text = value.trim();
      if (field === 'name' && !NAME_PATTERN.test(text)) {
        return res.status(400).json({ message: "Name can contain only letters, spaces, . ' and -" });
      }
      if (field === 'phone' && text && !PHONE_PATTERN.test(text)) {
        return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });
      }
      req.user[field] = text;
    }
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(err.errors)[0].message });
    }
    next(err);
  }
};

export const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose an image' });

    const oldId = req.user.avatarPublicId;
    const { url, publicId } = await uploadBuffer(req.file.buffer, 'avatars');
    req.user.avatar = url;
    req.user.avatarPublicId = publicId;
    await req.user.save();
    await deleteImage(oldId); // only after the new one is saved

    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
};

export const removeAvatar = async (req, res, next) => {
  try {
    const oldId = req.user.avatarPublicId;
    req.user.avatar = '';
    req.user.avatarPublicId = '';
    await req.user.save();
    await deleteImage(oldId);
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body ?? {};
    if (typeof newPassword !== 'string' || !isStrongPassword(newPassword)) {
      return res.status(400).json({ message: PASSWORD_MESSAGE });
    }

    const user = await User.findById(req.user._id).select('+password');
    // Google-only accounts have no password yet, so there is nothing to check
    if (user.password) {
      const ok = typeof currentPassword === 'string' && (await user.matchPassword(currentPassword));
      // 400, not 401: the user is still logged in
      if (!ok) return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword; // hashed by the pre-save hook
    await user.save();
    await issueRefreshToken(user, res); // new refresh token replaces the old one
    res.json({ message: 'Password updated' });
  } catch (err) {
    next(err);
  }
};