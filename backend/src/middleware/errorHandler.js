export const errorHandler = (err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }
  console.error(err);
  res.status(err.statusCode || 500).json({
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message,
  });
};