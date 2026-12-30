export const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  roles: user.roles,
  avatar: user.avatar,
  phone: user.phone,
  headline: user.headline,
  bio: user.bio,
});