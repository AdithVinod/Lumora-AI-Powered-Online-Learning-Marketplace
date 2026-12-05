import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../features/auth/authApi";
import Logo from "./Logo";

export default function DashboardShell({ roleLabel, children }) {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          {/* <Link to="/" className="font-display text-xl font-bold text-forest">
            Lumora
          </Link> */}
          <Logo />
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-forest">
              {roleLabel}
            </span>
            <span className="hidden text-sm text-ink sm:inline">
              {user?.name}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-forest transition hover:bg-primary-light"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
