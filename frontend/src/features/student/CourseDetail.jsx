import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  Layers,
  Lock,
  PlayCircle,
  Users,
  Video,
  X,
} from "lucide-react";
import { fetchCourseDetail, fetchPreview } from "./courseApi";
import { enrollInCourse } from "./enrollmentApi";
import CourseReviews from "./CourseReviews";
import { Stars } from "./Stars";
import WishlistButton from "./WishlistButton";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";

const duration = (s) => {
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
};

export default function CourseDetail() {
  const { courseId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [player, setPlayer] = useState(null); // { title, url } | { loading: true }
  const [rating, setRating] = useState(null); // { average, count }, kept in step with the reviews list
  const onSummary = useCallback((s) => setRating(s), []);

  useEffect(() => {
    fetchCourseDetail(courseId)
      .then(setData)
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load this course"),
      );
  }, [courseId]);

  const enroll = async () => {
    setEnrolling(true);
    setError("");
    try {
      await enrollInCourse(courseId);
      setData((d) => ({ ...d, enrolled: true }));
    } catch (err) {
      setError(err.response?.data?.message || "Could not enroll");
      if (err.response?.status === 409)
        setData((d) => ({ ...d, enrolled: true }));
    } finally {
      setEnrolling(false);
    }
  };

  const openPreview = async (lesson) => {
    setPlayer({ title: lesson.title, loading: true });
    try {
      setPlayer(await fetchPreview(courseId, lesson._id));
    } catch (err) {
      setPlayer(null);
      setError(err.response?.data?.message || "Could not load the preview");
    }
  };

  if (!data) {
    return (
      <div className={`${card} p-10 text-center text-[#71817A]`}>
        {error || "Loading…"}
        {error && (
          <Link
            to="/student"
            className="mt-3 block font-semibold text-[#168568]"
          >
            Back to courses
          </Link>
        )}
      </div>
    );
  }

  const { course, enrolled, stats, sections, wishlisted } = data;
  const price =
    course.price === 0
      ? "Free"
      : `₹${Number(course.price).toLocaleString("en-IN")}`;
  const shownRating = rating ?? {
    average: course.ratingAverage || 0,
    count: course.ratingCount || 0,
  };
  const firstPreview = sections
    .flatMap((s) => s.lessons)
    .find((l) => l.preview);

  return (
    <div className="space-y-5">
      <Link
        to="/student"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#168568]"
      >
        <ArrowLeft size={16} /> All courses
      </Link>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className={`${card} overflow-hidden`}>
            {course.thumbnail?.url ? (
              <img
                src={course.thumbnail.url}
                alt=""
                className="aspect-video w-full object-cover"
              />
            ) : (
              <div className="aspect-video w-full bg-[#E5F3EC]" />
            )}
            <div className="space-y-3 p-6">
              <span className="rounded-full bg-[#E5F3EC] px-2.5 py-1 text-xs font-bold text-[#123C35]">
                {course.category.name}
              </span>
              <h1 className="font-display text-3xl font-bold text-[#123C35]">
                {course.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[#71817A]">
                <span className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#F6EBD4] text-xs font-bold text-[#7A5410]">
                    {course.tutor?.name?.charAt(0).toUpperCase()}
                  </span>
                  {course.tutor?.name}
                </span>
                {shownRating.count > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Stars value={shownRating.average} size={15} />
                    <b className="text-[#203A34]">
                      {Number(shownRating.average).toFixed(1)}
                    </b>
                    ({shownRating.count})
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Users size={15} /> {stats.students}{" "}
                  {stats.students === 1 ? "student" : "students"}
                </span>
              </div>
              <p className="whitespace-pre-wrap leading-relaxed">
                {course.description}
              </p>
            </div>
          </div>

          <section className={`${card} overflow-hidden`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-6 py-4">
              <h2 className="font-display text-xl font-bold text-[#123C35]">
                Course content
              </h2>
              <p className="text-sm text-[#71817A]">
                {stats.sections} modules · {stats.lessons} lessons
                {stats.seconds > 0 && ` · ${duration(stats.seconds)}`}
              </p>
            </div>
            {sections.length === 0 && (
              <p className="border-t border-[#E4E8DF] px-6 py-6 text-center text-sm text-[#71817A]">
                The tutor is still adding lessons.
              </p>
            )}
            {sections.map((section, i) => (
              <div key={section._id} className="border-t border-[#E4E8DF]">
                <p className="bg-[#E5F3EC] px-6 py-2.5 text-sm font-bold text-[#123C35]">
                  {i + 1}. {section.title}
                </p>
                {section.lessons.map((l) => (
                  <div
                    key={l._id}
                    className="flex items-center gap-3 px-6 py-3 text-sm"
                  >
                    {l.preview ? (
                      <PlayCircle
                        size={18}
                        className="shrink-0 text-[#168568]"
                      />
                    ) : (
                      <Lock size={16} className="shrink-0 text-[#B8C4BC]" />
                    )}
                    <span className="min-w-0 flex-1">{l.title}</span>
                    {l.preview && (
                      <button
                        onClick={() => openPreview(l)}
                        className="rounded-full bg-[#F6EBD4] px-3 py-1 text-xs font-bold text-[#7A5410] hover:bg-[#EBD9B3]"
                      >
                        Free preview
                      </button>
                    )}
                    {l.duration > 0 && (
                      <span className="text-xs text-[#71817A]">
                        {duration(l.duration)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </section>

          <CourseReviews
            courseId={course._id}
            enrolled={enrolled}
            onSummary={onSummary}
          />
        </div>

        <aside className={`${card} space-y-4 p-6 lg:sticky lg:top-24`}>
          <div className="flex items-center justify-between">
            <p className="font-display text-3xl font-bold text-[#123C35]">
              {price}
            </p>
            {!enrolled && (
              <WishlistButton
                key={course._id}
                courseId={course._id}
                initial={wishlisted}
              />
            )}
          </div>
          {enrolled ? (
            <Link
              to={`/student/learn/${course._id}`}
              className="block rounded-xl bg-[#168568] px-4 py-3 text-center font-semibold text-white hover:bg-[#123C35]"
            >
              Go to course
            </Link>
          ) : course.price > 0 ? (
            <Link
              to={`/student/checkout/${course._id}`}
              className="block rounded-xl bg-[#123C35] px-4 py-3 text-center font-semibold text-white hover:bg-[#168568]"
            >
              Buy now
            </Link>
          ) : (
            <button
              onClick={enroll}
              disabled={enrolling}
              className="w-full rounded-xl bg-[#123C35] px-4 py-3 font-semibold text-white hover:bg-[#168568] disabled:opacity-60"
            >
              {enrolling ? "Enrolling…" : "Enroll now"}
            </button>
          )}
          {firstPreview && !enrolled && (
            <button
              onClick={() => openPreview(firstPreview)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#168568] px-4 py-2.5 text-sm font-semibold text-[#168568] hover:bg-[#E5F3EC]"
            >
              <PlayCircle size={16} /> Watch a free preview
            </button>
          )}
          <ul className="space-y-2 border-t border-[#E4E8DF] pt-4 text-sm text-[#203A34]">
            <li className="flex items-center gap-2">
              <Layers size={16} className="text-[#168568]" /> {stats.sections}{" "}
              modules
            </li>
            <li className="flex items-center gap-2">
              <Video size={16} className="text-[#168568]" /> {stats.lessons}{" "}
              lessons
            </li>
            <li className="flex items-center gap-2">
              <FileText size={16} className="text-[#168568]" /> {stats.pdfs}{" "}
              downloadable PDFs
            </li>
          </ul>
        </aside>
      </div>

      {player && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
          onClick={() => setPlayer(null)}
        >
          <div
            className="w-full max-w-3xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-white">
              <p className="font-bold">{player.title}</p>
              <button
                onClick={() => setPlayer(null)}
                aria-label="Close preview"
              >
                <X />
              </button>
            </div>
            {player.url ? (
              <video
                src={player.url}
                controls
                autoPlay
                controlsList="nodownload"
                className="aspect-video w-full rounded-2xl bg-black"
              />
            ) : (
              <div className="grid aspect-video place-items-center rounded-2xl bg-black/60 text-white/80">
                Loading…
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
