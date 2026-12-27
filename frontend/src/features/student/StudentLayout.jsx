import { useDispatch, useSelector } from "react-redux";
import { NavLink, Outlet } from "react-router-dom";
import { LogOut } from "lucide-react";
import { logoutUser } from "../auth/authApi";
import UnreadBadge from "../chat/UnreadBadge";

const link = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-[#E5F3EC] text-[#123C35]" : "text-[#71817A] hover:bg-[#E5F3EC] hover:text-[#123C35]"}`;

export default function StudentLayout() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const name = user?.name || "Student";

  return (
    <div className="min-h-screen bg-[#F8F7F0] text-[#203A34]">
      <header className="sticky top-0 z-20 border-b border-[#E4E8DF] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 lg:px-8">
          <span className="font-display text-2xl font-bold text-[#123C35]">
            Lumora
          </span>
          <nav className="ml-4 flex gap-1" aria-label="Main">
            <NavLink to="/student" end className={link}>
              Browse
            </NavLink>
            <NavLink to="/student/learning" className={link}>
              My Learning
            </NavLink>
            <NavLink to="/student/doubts" className={link}>
              <span className="flex items-center gap-2">
                Doubts <UnreadBadge />
              </span>
            </NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm font-semibold sm:block">
              {name}
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#168568] font-bold text-white">
              {name.charAt(0).toUpperCase()}
            </span>
            <button
              onClick={() => dispatch(logoutUser())}
              aria-label="Log out"
              title="Log out"
              className="rounded-lg p-2 hover:bg-[#E5F3EC]"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
