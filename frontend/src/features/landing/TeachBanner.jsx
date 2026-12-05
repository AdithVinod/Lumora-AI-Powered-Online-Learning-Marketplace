import { Link } from "react-router-dom";
import SmartImage from "../../components/SmartImage";

export default function TeachBanner() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="relative overflow-hidden rounded-3xl bg-forest px-8 py-12 text-white md:px-14">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-primary/30 blur-3xl" />

        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex shrink-0">
              {["instructor-1.jpg", "instructor-2.jpg", "instructor-3.jpg"].map(
                (file) => (
                  <SmartImage
                    key={file}
                    src={`/landing/${file}`}
                    alt=""
                    className="-ml-4 h-14 w-14 rounded-full border-2 border-forest object-cover first:ml-0"
                  />
                ),
              )}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold md:text-3xl">
                Teach on Lumora with one account
              </h2>
              <p className="mt-2 max-w-xl text-mint/90">
                Switch seamlessly between Learner and Instructor modes. Build
                structured sections, upload videos and PDFs, and earn 85%
                revenue share.
              </p>
            </div>
          </div>

          <Link
            to="/teach/register"
            className="shrink-0 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-forest transition hover:bg-gold hover:text-forest"
          >
            Become an Instructor
          </Link>
        </div>
      </div>
    </section>
  );
}
