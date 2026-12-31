import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { logoutUser } from "../features/auth/authApi";
import UnreadBadge from "../features/chat/UnreadBadge";
import Avatar from "./Avatar";

// Items without `to` show "Soon". Add the path when the page is built.
const MENUS = {
  student: [
    [
      { label: "My learning", to: "/student/learning" },
      { label: "Wishlist", to: "/student/wishlist" },
    ],
    [{ label: "Messages", to: "/student/doubts", unread: true }],
    [
      { label: "Account settings", to: "/student/profile" },
      { label: "Purchase history", to: "/student/purchases" },
    ],
  ],
  tutor: [
    [
      { label: "Dashboard", to: "/tutor" },
      { label: "My courses", to: "/tutor/courses" },
    ],
    [{ label: "Messages", to: "/tutor/doubts", unread: true }],
    [{ label: "Account settings", to: "/tutor/profile" }],
  ],
  admin: [
    [{ label: "Dashboard", to: "/admin" }],
    [{ label: "Account settings", to: "/admin/settings" }],
  ],
};

const item = "flex w-full items-center justify-between px-5 py-2.5 text-sm";

export default function ProfileMenu({ role }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = () => setOpen(false);

  // Tapping outside or pressing Escape closes the menu (touch and keyboard)
  useEffect(() => {
    const onDown = (e) => !ref.current?.contains(e.target) && close();
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!user) return null;

  // A tutor who is browsing as a student gets a shortcut to the tutor side
  const groups = [...MENUS[role]];
  if (role === "student" && user.roles.includes("tutor")) {
    groups.splice(1, 0, [{ label: "Tutor dashboard", to: "/tutor" }]);
  }

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && close()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-label="Account menu"
        className="block rounded-full"
      >
        <Avatar user={user} />
      </button>

      {open && (
        // pt-2 keeps the hover area unbroken between the avatar and the panel
        <div className="absolute right-0 top-full z-50 w-64 pt-2">
          <div className="max-h-[80vh] overflow-y-auto rounded-2xl border border-[#E4E8DF] bg-white text-[#203A34] shadow-xl">
            <div className="flex items-center gap-3 border-b border-[#E4E8DF] p-4">
              <Avatar user={user} className="h-14 w-14 text-xl" />
              <div className="min-w-0">
                <p className="truncate font-bold">{user.name}</p>
                <p className="truncate text-xs text-[#71817A]">{user.email}</p>
              </div>
            </div>

            {groups.map((group, i) => (
              <div key={i} className="border-b border-[#E4E8DF] py-1">
                {group.map(({ label, to, unread }) =>
                  to ? (
                    <Link
                      key={label}
                      to={to}
                      onClick={close}
                      className={`${item} hover:bg-[#E5F3EC] hover:text-[#123C35]`}
                    >
                      {label}
                      {unread && <UnreadBadge />}
                    </Link>
                  ) : (
                    <span key={label} className={`${item} text-[#71817A]/60`}>
                      {label}
                      <span className="text-[10px] uppercase">Soon</span>
                    </span>
                  ),
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => dispatch(logoutUser())}
              className={`${item} py-3 hover:bg-[#E5F3EC]`}
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
