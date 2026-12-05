export const homeFor = (user, prefer) => {
  const { roles } = user;
  if (roles.includes('admin')) return '/admin';
  if (prefer === 'tutor' && roles.includes('tutor')) return '/tutor';
  if (roles.includes('student')) return '/student';
  if (roles.includes('tutor')) return '/tutor';
  return '/';
};