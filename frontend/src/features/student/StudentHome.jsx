import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { BookOpen, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { RatingLine } from "./Stars";
import { fetchCatalog, fetchCatalogCategories } from "./studentApi";
import { enrollInCourse } from "./enrollmentApi";
import WishlistButton from "./WishlistButton";

const LIMIT = 8;
const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";

export default function StudentHome() {
  const user = useSelector((s) => s.auth.user);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [courses, setCourses] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);
  const [enrollingId, setEnrollingId] = useState(null);

  const enroll = async (course) => {
    setEnrollingId(course._id);
    setError("");
    try {
      await enrollInCourse(course._id);
      setCourses((list) =>
        list.map((c) => (c._id === course._id ? { ...c, enrolled: true } : c)),
      );
    } catch (err) {
      const message = err.response?.data?.message || "Could not enroll";
      setError(message);
      // Already enrolled elsewhere: just show the right button
      if (err.response?.status === 409) {
        setCourses((list) =>
          list.map((c) =>
            c._id === course._id ? { ...c, enrolled: true } : c,
          ),
        );
      }
    } finally {
      setEnrollingId(null);
    }
  };

  useEffect(() => {
    fetchCatalogCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async (page, append) => {
      const id = ++requestId.current;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");
      try {
        const data = await fetchCatalog({
          page,
          limit: LIMIT,
          search: debouncedSearch,
          category,
        });
        if (id !== requestId.current) return;
        setCourses((prev) => {
          if (!append) return data.courses;
          const seen = new Set(prev.map((c) => c._id));
          return [...prev, ...data.courses.filter((c) => !seen.has(c._id))];
        });
        setMeta({ page: data.page, total: data.total, hasMore: data.hasMore });
      } catch (err) {
        if (id === requestId.current)
          setError(err.response?.data?.message || "Could not load courses");
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [debouncedSearch, category],
  );

  useEffect(() => {
    load(1, false);
  }, [load]);

  const chip = (active) =>
    `shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${active ? "bg-[#123C35] text-white" : "bg-white text-[#203A34] border border-[#E4E8DF] hover:border-[#168568]"}`;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#123C35] to-[#168568] p-6 text-white lg:p-10">
        <h1 className="font-display text-3xl font-bold lg:text-4xl">
          Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-white/80">
          Find your next course and keep learning.
        </p>
        <div className="mt-5 flex max-w-xl items-center gap-2 rounded-xl bg-white px-4 py-3 text-[#203A34]">
          <Search size={18} className="text-[#71817A]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses…"
            aria-label="Search courses"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setCategory("")}
          className={chip(category === "")}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            onClick={() => setCategory(c._id)}
            className={chip(category === c._id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {loading ? (
        <p className={`${card} p-10 text-center text-[#71817A]`}>Loading…</p>
      ) : courses.length === 0 ? (
        <div className={`${card} p-10 text-center text-[#71817A]`}>
          <BookOpen className="mx-auto mb-2" />
          {debouncedSearch || category
            ? "No courses match your search."
            : "No courses are published yet. Check back soon."}
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.map((c) => (
              <article
                key={c._id}
                className={`${card} relative flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md`}
              >
                <Link
                  to={`/student/courses/${c._id}`}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  {c.thumbnail?.url ? (
                    <img
                      src={c.thumbnail.url}
                      alt=""
                      className="aspect-video w-full object-cover"
                    />
                  ) : (
                    <div className="aspect-video w-full bg-[#E5F3EC]" />
                  )}
                </Link>
                {!c.enrolled && (
                  <WishlistButton
                    courseId={c._id}
                    initial={c.wishlisted}
                    className="absolute right-3 top-3"
                  />
                )}
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <span className="w-fit rounded-full bg-[#E5F3EC] px-2.5 py-1 text-xs font-bold text-[#123C35]">
                    {c.category?.name}
                  </span>
                  <h3 className="line-clamp-2 font-bold leading-snug">
                    <Link
                      to={`/student/courses/${c._id}`}
                      className="hover:text-[#168568]"
                    >
                      {c.title}
                    </Link>
                  </h3>
                  <RatingLine average={c.ratingAverage} count={c.ratingCount} />
                  <p className="line-clamp-2 text-sm text-[#71817A]">
                    {c.description}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="flex min-w-0 items-center gap-2 text-xs">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#F6EBD4] font-bold text-[#7A5410]">
                        {c.tutor?.name?.charAt(0).toUpperCase()}
                      </span>
                      <span className="truncate text-[#71817A]">
                        {c.tutor?.name}
                      </span>
                    </span>
                    <span className="font-bold text-[#168568]">
                      {c.price === 0
                        ? "Free"
                        : `₹${Number(c.price).toLocaleString("en-IN")}`}
                    </span>
                  </div>
                  {c.enrolled ? (
                    <Link
                      to="/student/learning"
                      className="mt-2 rounded-xl border border-[#168568] px-4 py-2 text-center text-sm font-semibold text-[#168568] hover:bg-[#E5F3EC]"
                    >
                      Go to My Learning
                    </Link>
                  ) : c.price > 0 ? (
                    <Link
                      to={`/student/checkout/${c._id}`}
                      className="mt-2 rounded-xl bg-[#123C35] px-4 py-2 text-center text-sm font-semibold text-white hover:bg-[#168568]"
                    >
                      Buy now
                    </Link>
                  ) : (
                    <button
                      onClick={() => enroll(c)}
                      disabled={enrollingId === c._id}
                      className="mt-2 rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#168568] disabled:opacity-60"
                    >
                      {enrollingId === c._id ? "Enrolling…" : "Enroll now"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[#71817A]">
              Showing {courses.length} of {meta.total} courses
            </span>
            {meta.hasMore && (
              <button
                onClick={() => load(meta.page + 1, true)}
                disabled={loadingMore}
                className="rounded-xl bg-[#123C35] px-4 py-2 font-semibold text-white disabled:opacity-60"
              >
                {loadingMore ? "Loading…" : "View more"}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
