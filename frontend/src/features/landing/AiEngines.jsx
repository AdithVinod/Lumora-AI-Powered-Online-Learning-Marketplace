import { Bot, ClipboardCheck, Compass, Route } from "lucide-react";

const engines = [
  {
    icon: Bot,
    title: "Context-Aware AI Tutor",
    text: "Answers questions with citations from lesson transcripts and course PDFs.",
  },
  {
    icon: ClipboardCheck,
    title: "AI Quiz & Adaptive Engine",
    text: "Generates MCQs and short-answer checks tuned to your weak topics.",
  },
  {
    icon: Route,
    title: "AI Learning Roadmap",
    text: "Turns career goals into weekly milestones mapped to real Lumora courses.",
  },
  {
    icon: Compass,
    title: "Hybrid Recommendations",
    text: "Suggests next courses based on enrollments and demonstrated skill gaps.",
  },
];

export default function AiEngines() {
  return (
    <section id="ai" className="scroll-mt-20 bg-mint/40">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            The Lumora difference
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-forest md:text-4xl">
            Five AI engines built into every course
          </h2>
          <p className="mt-4 text-ink/80">
            Lumora goes beyond video playback. Every enrolled course connects
            your PDFs, transcripts, and quiz history to an integrated learning
            intelligence layer.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-3">
          {engines.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="group rounded-2xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg hover:shadow-forest/10"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary transition group-hover:bg-primary group-hover:text-white">
                <Icon size={22} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-forest">
                {title}
              </h3>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
