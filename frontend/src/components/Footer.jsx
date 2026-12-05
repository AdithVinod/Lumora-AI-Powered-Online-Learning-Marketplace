import { Link } from "react-router-dom";
import Logo from "./Logo";

const columns = [
  {
    title: "Platform",
    links: [
      { label: "Marketplace", href: "/#courses" },
      { label: "AI Learning", href: "/#ai" },
    ],
  },
  {
    title: "Teach",
    links: [
      { label: "Become an Instructor", to: "/teach/register" },
      { label: "Instructor login", to: "/teach/login" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", to: "/login" },
      { label: "Create account", to: "/register" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">
            Learn Today. Lead Tomorrow.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold text-forest">{col.title}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link
                      to={l.to}
                      className="text-muted transition hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  ) : (
                    <a
                      href={l.href}
                      className="text-muted transition hover:text-primary"
                    >
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © 2026 Lumora EdTech. All rights reserved.
      </div>
    </footer>
  );
}
