import { NavLink, Outlet } from "react-router-dom";
import UnreadBadge from "../chat/UnreadBadge";
import Logo from "../../components/Logo";
import ProfileMenu from "../../components/ProfileMenu";

const link = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-[#E5F3EC] text-[#123C35]" : "text-[#71817A] hover:bg-[#E5F3EC] hover:text-[#123C35]"}`;

export default function StudentLayout() {
  return (
    <div className="min-h-screen bg-[#F8F7F0] text-[#203A34]">
      <header className="sticky top-0 z-20 border-b border-[#E4E8DF] bg-white/90 backdrop-blur">
        <div className="flex w-full items-center gap-3 px-4 py-3 lg:px-8">
          <Logo />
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
            <span className="rounded-full bg-[#D9A85B] px-3 py-1 text-xs font-semibold text-[#123C35]">
              Student
            </span>
            <ProfileMenu role="student" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
