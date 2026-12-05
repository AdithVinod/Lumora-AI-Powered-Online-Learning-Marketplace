import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Menu, Search, X } from "lucide-react";
import { homeFor } from "../utils/homeFor";
import Logo from "./Logo";

const links = [
  { href: "/#courses", label: "Explore Courses" },
  { href: "/#ai", label: "AI Learning" },
];

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const [open, setOpen] = useState(false);

  const linkClass =
    "text-sm font-medium text-ink transition hover:text-primary";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3.5">
        <Logo />

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </a>
          ))}
          <Link to="/teach/login" className={linkClass}>
            Teach on Lumora
          </Link>
        </nav>

        {/* Visual only for now; wired to course search in the marketplace phase */}
        <div className="relative ml-auto hidden max-w-xs flex-1 lg:block">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            placeholder="Search MERN, RAG, System Design…"
            className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="ml-auto hidden items-center gap-3 md:flex lg:ml-0">
          {user ? (
            <Link
              to={homeFor(user)}
              className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-2 text-sm font-semibold text-primary hover:text-forest"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary"
              >
                Start Learning
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          className="ml-auto text-forest md:hidden"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="space-y-3 border-t border-line bg-ivory px-6 py-4 md:hidden">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block ${linkClass}`}
            >
              {l.label}
            </a>
          ))}
          <Link to="/teach/login" className={`block ${linkClass}`}>
            Teach on Lumora
          </Link>
          <div className="flex gap-3 pt-2">
            {user ? (
              <Link
                to={homeFor(user)}
                className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-forest"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white"
                >
                  Start Learning
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
