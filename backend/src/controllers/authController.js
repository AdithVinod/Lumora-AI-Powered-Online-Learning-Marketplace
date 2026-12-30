import User from '../models/User.js';
import { generateAccessToken } from '../utils/generateToken.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';
import { issueRefreshToken, clearRefreshCookie, hashToken } from '../utils/refreshToken.js';
import crypto from 'crypto';
import { sendEmail } from '../utils/sendEmail.js';
import { OAuth2Client } from 'google-auth-library';

// Only these roles can be chosen at sign-up. Admins are created by the seed script.
const SIGNUP_ROLES = ['student', 'tutor'];

const isText = (v) => typeof v === 'string' && v.trim() !== '';

// Keep this in sync with passwordRules in the frontend validation.js
export const isStrongPassword = (p) =>
  p.length >= 8 &&
  p.length <= 64 &&
  /[a-z]/.test(p) &&
  /[A-Z]/.test(p) &&
  /\d/.test(p) &&
  /[^A-Za-z0-9]/.test(p);

export const PASSWORD_MESSAGE =
  'Password must be 8 to 64 characters and include a lowercase letter, an uppercase letter, a number and a special character';

// Same rule as nameSchema in the frontend validation.js
export const NAME_PATTERN = /^[A-Za-z][A-Za-z\s.'-]*$/;

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body ?? {};

    if (!isText(name) || !isText(email) || !isText(password)) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: PASSWORD_MESSAGE });
    }
    if (!NAME_PATTERN.test(name.trim())) {
      return res
        .status(400)
        .json({ message: "Name can contain only letters, spaces, . ' and -" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      roles: [SIGNUP_ROLES.includes(role) ? role : 'student'],
    });

    await issueRefreshToken(user, res);

    res.status(201).json({
      token: generateAccessToken(user),
      user: sanitizeUser(user),
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(err.errors)[0].message });
    }
    if (err.code === 11000) {
      // Two sign-ups with the same email at the same moment
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (!isText(email) || !isText(password)) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    const isValid = user && user.password && (await user.matchPassword(password));
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended' });
    }

    await issueRefreshToken(user, res);

    res.json({
      token: generateAccessToken(user),
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};

export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({ message: 'No refresh token', code: 'NO_REFRESH' });
    }

    const user = await User.findOne({
      refreshTokenHash: hashToken(token),
      refreshTokenExpires: { $gt: new Date() },
    });

    if (!user) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: 'Session expired, please log in', code: 'REFRESH_INVALID' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended' });
    }

    await issueRefreshToken(user, res); // rotation
    res.json({ token: generateAccessToken(user), user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      await User.updateOne(
        { refreshTokenHash: hashToken(token) },
        { $unset: { refreshTokenHash: 1, refreshTokenExpires: 1 } }
      );
    }
    clearRefreshCookie(res);
    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const generic = { message: 'If an account exists for that email, a reset link has been sent.' };

    const email = req.body?.email;
    if (!isText(email)) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || user.roles.includes('admin') || user.status === 'suspended') {
      return res.json(generic);
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    await User.updateOne(
      { _id: user._id },
      {
        resetPasswordToken: hashToken(rawToken),
        resetPasswordExpires: new Date(Date.now() + 15 * 60 * 1000),
      }
    );

    const link = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;
    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your Lumora password',
        html: `<p>Hi ${user.name},</p>
               <p>Click the link below to reset your password. It expires in 15 minutes.</p>
               <p><a href="${link}">Reset password</a></p>
               <p>If you didn't request this, you can ignore this email.</p>`,
      });
    } catch (mailErr) {
      console.error('Reset email failed:', mailErr.message);
      await User.updateOne(
        { _id: user._id },
        { $unset: { resetPasswordToken: 1, resetPasswordExpires: 1 } }
      );
    }

    res.json(generic);
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body ?? {};
    if (!isText(password) || !isStrongPassword(password)) {
      return res.status(400).json({ message: PASSWORD_MESSAGE });
    }

    const user = await User.findOne({
      resetPasswordToken: hashToken(req.params.token),
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Reset link is invalid or has expired' });
    }

    user.password = password; // the pre-save hook hashes it
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.refreshTokenHash = undefined; // sign out of all sessions
    user.refreshTokenExpires = undefined;
    await user.save();

    clearRefreshCookie(res);
    res.json({ message: 'Password reset successful. Please log in.' });
  } catch (err) {
    next(err);
  }
};

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleAuth = async (req, res, next) => {
  try {
    const { credential, role } = req.body ?? {};

    if (!isText(credential)) {
      return res.status(400).json({ message: 'Google credential is required' });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({ message: 'Invalid Google credential' });
    }

    if (!payload.email_verified) {
      return res.status(401).json({ message: 'Google email is not verified' });
    }

    const { sub: googleId, email, name, picture } = payload;

    let user = await User.findOne({ $or: [{ googleId }, { email: email.toLowerCase() }] });
    let isNewUser = false;

    if (user) {
      if (user.roles.includes('admin')) {
        return res.status(403).json({ message: 'Admins must log in with email and password' });
      }
      if (!user.googleId) {
        user.googleId = googleId;
        if (!user.avatar && picture) user.avatar = picture;
        await user.save();
      }
    } else {
      user = await User.create({
        name: (name || email.split('@')[0]).slice(0, 50),
        email,
        googleId,
        avatar: picture || '',
        roles: [SIGNUP_ROLES.includes(role) ? role : 'student'],
      });
      isNewUser = true;
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended' });
    }

    await issueRefreshToken(user, res);
    res.status(isNewUser ? 201 : 200).json({
      token: generateAccessToken(user),
      user: sanitizeUser(user),
      isNewUser,
    });
  } catch (err) {
    next(err);
  }
};