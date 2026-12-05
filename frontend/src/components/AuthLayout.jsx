import { Link } from "react-router-dom";
import Logo from "./Logo";

const content = {
  learner: {
    badge: "AI-Powered Learning Marketplace",
    heading: "Learn Today. Lead Tomorrow.",
    text: "Courses from vetted instructors, plus an AI tutor that answers from your own course PDFs and transcripts.",
    points: [
      "Context-aware AI tutor",
      "Adaptive quizzes",
      "Personalized learning roadmaps",
    ],
  },
  tutor: {
    badge: "Teach on Lumora",
    heading: "Share what you know. Earn from it.",
    text: "Build structured courses, upload lessons and PDFs, and keep 85% of every sale.",
    points: [
      "Course builder with sections and lessons",
      "Sales and learner analytics",
      "Admin-approved publishing",
    ],
  },
};

export default function AuthLayout({ variant = "learner", image, children }) {
  const c = content[variant];

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand side */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-forest p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />

        {/* <Link to="/" className="relative font-display text-2xl font-bold">
          Lumora
        </Link> */}
        <Logo onDark textClass="text-white" className="relative" />

        <div className="relative max-w-md">
          <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-mint">
            {c.badge}
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold leading-tight">
            {c.heading}
          </h2>
          <p className="mt-4 text-mint/80">{c.text}</p>
          <ul className="mt-6 space-y-2 text-sm text-mint">
            {c.points.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          {image ? (
            <img
              src={image}
              alt=""
              className="mx-auto max-h-64 rounded-2xl object-contain"
            />
          ) : (
            <p className="text-xs text-mint/60">© 2026 Lumora EdTech</p>
          )}
        </div>
      </aside>

      {/* Form side */}
      <main className="flex flex-col items-center justify-center px-6 py-12">
        {/* <Link
          to="/"
          className="mb-8 font-display text-2xl font-bold text-forest lg:hidden"
        >
          Lumora
        </Link> */}
        <Logo className="mb-8 lg:hidden" />
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
