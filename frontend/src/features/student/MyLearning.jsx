import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, PlayCircle } from "lucide-react";
import { fetchMyEnrollments } from "./enrollmentApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";

export default function MyLearning() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyEnrollments()
      .then(setItems)
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load your courses"),
      );
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          My Learning
        </h1>
        <p className="text-[#71817A]">Pick up where you left off.</p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {!items && !error && (
        <p className={`${card} p-10 text-center text-[#71817A]`}>Loading…</p>
      )}

      {items?.length === 0 && (
        <div className={`${card} p-12 text-center`}>
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-[#E5F3EC] text-[#168568]">
            <BookOpen />
          </span>
          <p className="font-display text-xl font-bold text-[#123C35]">
            No courses yet
          </p>
          <p className="mb-4 text-sm text-[#71817A]">
            Enroll in a course and it will show up here.
          </p>
          <Link
            to="/student"
            className="rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#168568]"
          >
            Browse courses
          </Link>
        </div>
      )}

      {items?.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((e) => (
            <article
              key={e._id}
              className={`${card} flex flex-col overflow-hidden`}
            >
              {e.course.thumbnail?.url ? (
                <img
                  src={e.course.thumbnail.url}
                  alt=""
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="aspect-video w-full bg-[#E5F3EC]" />
              )}
              <div className="flex flex-1 flex-col gap-3 p-4">
                <span className="w-fit rounded-full bg-[#E5F3EC] px-2.5 py-1 text-xs font-bold text-[#123C35]">
                  {e.course.category?.name}
                </span>
                <h3 className="line-clamp-2 font-bold leading-snug">
                  {e.course.title}
                </h3>
                <p className="text-xs text-[#71817A]">{e.course.tutor?.name}</p>
                <div className="mt-auto space-y-2">
                  <div
                    role="progressbar"
                    aria-valuenow={e.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2 overflow-hidden rounded-full bg-[#DCEBE3]"
                  >
                    <div
                      className="h-full rounded-full bg-[#168568]"
                      style={{ width: `${e.percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#71817A]">
                    <span>
                      {e.completedCount} of {e.totalLessons} lessons
                    </span>
                    <span className="font-bold text-[#123C35]">
                      {e.percent}%
                    </span>
                  </div>
                  <Link
                    to={`/student/learn/${e.course._id}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#168568]"
                  >
                    <PlayCircle size={16} />{" "}
                    {e.percent === 100
                      ? "Review course"
                      : e.percent
                        ? "Continue"
                        : "Start"}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
