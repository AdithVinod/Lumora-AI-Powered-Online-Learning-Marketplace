import { useDispatch, useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import { LogOut } from "lucide-react";
import { logoutUser } from "../auth/authApi";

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
