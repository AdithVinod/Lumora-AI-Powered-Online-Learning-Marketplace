import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, Outlet } from "react-router-dom";
import { fetchCourseStats } from "./adminCourseApi";
import {
  LayoutDashboard,
  Users,
  BadgeCheck,
  BookOpen,
  Gavel,
  Shapes,
  Flag,
  Banknote,
  Percent,
  ChartColumn,
  Megaphone,
  Settings,
  Menu,
  LogOut,
  X,
  Ticket,
} from "lucide-react";
import { logoutUser } from "../auth/authApi";
import Avatar from "../../components/Avatar";
import Logo from "../../components/Logo";

// Add `to` when a page is built. Items without it show "Soon".
const NAV = [
  { label: "Admin Dashboard", icon: LayoutDashboard, to: "/admin" },
  { label: "User Management", icon: Users, to: "/admin/users" },
  { label: "Instructor Management", icon: BadgeCheck, to: "/admin/tutors" },
  { label: "Course Management", icon: BookOpen, to: "/admin/courses" },

  {
    label: "Course Approvals",
    icon: Gavel,
    to: "/admin/approvals",
    badge: true,
  },
  { label: "Category Management", icon: Shapes, to: "/admin/categories" },
  { label: "Coupons & Offers", icon: Ticket, to: "/admin/coupons" },
  { label: "Reviews & Reports", icon: Flag },
  { label: "Transactions", icon: Banknote },
  { label: "Commission Settings", icon: Percent },
  { label: "Analytics", icon: ChartColumn },
  { label: "Notifications", icon: Megaphone },
  { label: "Admin Settings", icon: Settings, to: "/admin/settings" },
];

const base =
  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold";

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(0);

  // Pages call this after approving or rejecting to update the sidebar badge
  const refreshStats = useCallback(() => {
    fetchCourseStats()
      .then((s) => setPending(s.pending))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const name = user?.name || "Admin";

  return (
    <div className="min-h-screen bg-[#F8F7F0] text-[#203A34]">
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#123C35] p-4 text-white transition-transform lg:visible lg:translate-x-0 ${
          open ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between px-2">
          <span className="rounded-xl  px-3 py-1.5">
            <Logo textClass="text-white" />
          </span>
          {/* <span className="font-display text-2xl font-bold">Lumora</span> */}
          <span className="rounded-full bg-[#D9A85B] px-2.5 py-0.5 text-xs font-bold text-[#123C35]">
            Admin
          </span>
          <button
            className="lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {NAV.map(({ label, icon: Icon, to, badge }) =>
            to ? (
              <NavLink
                key={label}
                to={to}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `${base} ${isActive ? "bg-white text-[#123C35]" : "text-white/80 hover:bg-white/10"}`
                }
              >
                <Icon size={18} /> {label}
                {badge && pending > 0 && (
                  <span className="ml-auto rounded-full bg-[#D9A85B] px-2 py-0.5 text-xs font-bold text-[#123C35]">
                    {pending}
                  </span>
                )}
              </NavLink>
            ) : (
              <span
                key={label}
                className={`${base} cursor-default text-white/45`}
              >
                <Icon size={18} /> {label}
                <span className="ml-auto text-[10px] uppercase">Soon</span>
              </span>
            ),
          )}
        </nav>

        <div className="mt-3 flex items-center gap-3 border-t border-white/15 pt-4">
          <Avatar user={user} className="h-10 w-10" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{name}</p>
            <p className="text-xs text-white/60">Platform Administrator</p>
          </div>
          <button
            onClick={() => dispatch(logoutUser())}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#E4E8DF] bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <button
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>
          <p className="text-sm font-semibold text-[#71817A]">
            Admin workspace
          </p>
          <span className="ml-auto rounded-full bg-[#DCEBE3] px-3 py-1 text-xs font-bold text-[#123C35]">
            Commission: 15%
          </span>
        </header>
        <main className="p-4 lg:p-8">
          <Outlet context={{ refreshStats }} />
        </main>
      </div>
    </div>
  );
}
