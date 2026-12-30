export default function Avatar({ user, className = "h-9 w-9" }) {
  const base = `${className} shrink-0 rounded-full`;
  return user?.avatar ? (
    <img
      src={user.avatar}
      alt={user.name}
      referrerPolicy="no-referrer"
      className={`${base} object-cover`}
    />
  ) : (
    <span
      className={`${base} grid place-items-center bg-[#168568] font-bold text-white`}
    >
      {(user?.name || "U").charAt(0).toUpperCase()}
    </span>
  );
}
