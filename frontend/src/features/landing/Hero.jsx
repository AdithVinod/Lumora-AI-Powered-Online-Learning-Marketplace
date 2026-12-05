import { Link } from "react-router-dom";
import { Bot, Route, Sparkles } from "lucide-react";
import SmartImage from "../../components/SmartImage";

// Placeholder numbers from the design; replaced with real counts later
const stats = [
  { value: "480+", label: "Vetted courses" },
  { value: "14.8k", label: "Active learners" },
  { value: "4.8 ★", label: "Avg course rating" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle,var(--color-line)_1px,transparent_1px)] [background-size:22px_22px] opacity-70" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-forest">
            <Sparkles size={14} className="text-gold" /> AI-Powered Learning
            Marketplace
          </span>
          <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] text-forest lg:text-6xl">
            Learn Today.
            <br />
            <span className="text-primary">Lead Tomorrow.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-ink/80">
            Master in-demand engineering, data, and design skills from vetted
            instructors, backed by a context-aware AI Tutor, adaptive quizzes,
            and personalized career roadmaps.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary"
            >
              <Route size={16} /> Build My AI Roadmap
            </Link>
            <a
              href="/#courses"
              className="rounded-lg border border-line bg-surface px-5 py-3 text-sm font-semibold text-forest transition hover:border-primary hover:bg-primary-light"
            >
              Browse Marketplace
            </a>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="font-display text-2xl font-bold text-forest">
                  {s.value}
                </dt>
                <dd className="mt-0.5 text-xs text-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-xl shadow-forest/10">
            <SmartImage
              src="/landing/hero.png"
              alt="Learner studying with the AI tutor"
              className="aspect-4/3 w-full object-cover"
            />
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/20 text-gold">
                  <Bot size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    AI Tutor • Lesson 4.2 Context Loaded
                  </p>
                  <p className="text-xs text-muted">
                    Ask questions directly from course PDFs & transcripts
                  </p>
                </div>
              </div>
              <span className="hidden rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary sm:inline">
                RAG Active
              </span>
            </div>
          </div>

          <div className="absolute -left-4 top-8 hidden rounded-xl border border-line bg-surface px-4 py-2.5 shadow-lg sm:block">
            <p className="text-xs text-muted">Quiz score</p>
            <p className="font-display text-xl font-bold text-primary">92%</p>
          </div>
          <div className="absolute -right-3 top-1/2 hidden rounded-xl border border-line bg-surface px-4 py-2.5 shadow-lg sm:block">
            <p className="text-xs text-muted">Weekly streak</p>
            <p className="font-display text-xl font-bold text-forest">
              6 days 🔥
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
