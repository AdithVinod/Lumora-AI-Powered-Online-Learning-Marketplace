import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import SmartImage from "../../components/SmartImage";
import { departments, sampleCourses } from "./sampleCourses";

const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

function CourseCard({ course }) {
  const discount = course.originalPrice
    ? Math.round((1 - course.price / course.originalPrice) * 100)
    : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-forest/10">
      <div className="aspect-video overflow-hidden bg-mint">
        <SmartImage
          src={`/landing/${course.image}`}
          alt={course.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-gold/20 px-2.5 py-1 text-xs font-semibold text-forest">
            {course.badge}
          </span>
          <span className="flex items-center gap-1 text-sm font-semibold text-ink">
            <Star size={14} className="fill-gold text-gold" />
            {course.rating}
            <span className="font-normal text-muted">
              ({course.reviews.toLocaleString("en-IN")})
            </span>
          </span>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold leading-snug text-forest">
          {course.title}
        </h3>
        <p className="mt-1 text-sm text-muted">
          {course.instructor} • {course.duration} • {course.lessons} lessons
        </p>

        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-ink">
                {rupees(course.price)}
              </span>
              {discount > 0 && (
                <span className="rounded-full bg-gold/20 px-2 py-0.5 text-xs font-semibold text-forest">
                  {discount}% OFF
                </span>
              )}
            </div>
            {discount > 0 && (
              <p className="text-xs text-muted line-through">
                {rupees(course.originalPrice)}
              </p>
            )}
          </div>
          {/* The course detail page arrives in the marketplace phase */}
          <Link
            to={`/courses/${course.slug}`}
            className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary"
          >
            View Course
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function CoursesSection() {
  const [active, setActive] = useState("all");
  const visible =
    active === "all"
      ? sampleCourses
      : sampleCourses.filter((c) => c.department === active);

  return (
    <>
      <div className="border-y border-line bg-mint/40">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-4">
          <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
            {departments.map((d) => (
              <button
                key={d.id}
                onClick={() => setActive(d.id)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  active === d.id
                    ? "border-forest bg-forest text-white"
                    : "border-line bg-surface text-ink hover:border-primary hover:bg-primary-light"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <a
            href="/#courses"
            className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:text-forest md:flex"
          >
            View all departments <ArrowRight size={14} />
          </a>
        </div>
      </div>

      <section
        id="courses"
        className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-forest md:text-4xl">
              Trending & Top Courses
            </h2>
            <p className="mt-2 text-muted">
              Top-rated programs across engineering, finance, design, and
              marketing with AI Tutor support.
            </p>
          </div>
          <Link
            to="/register"
            className="rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-forest transition hover:border-primary hover:bg-primary-light"
          >
            Explore Marketplace
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      </section>
    </>
  );
}
