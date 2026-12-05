import crypto from 'crypto';
import User from '../models/User.js';

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
const isProd = process.env.NODE_ENV === 'production';

const baseCookie = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
  path: '/api/auth',
};

export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const issueRefreshToken = async (user, res) => {
  const token = crypto.randomBytes(40).toString('hex');

  await User.updateOne(
    { _id: user._id },
    {
      refreshTokenHash: hashToken(token),
      refreshTokenExpires: new Date(Date.now() + SEVEN_DAYS),
    }
  );

  res.cookie('refreshToken', token, { ...baseCookie, maxAge: SEVEN_DAYS });
};

export const clearRefreshCookie = (res) => res.clearCookie('refreshToken', baseCookie);