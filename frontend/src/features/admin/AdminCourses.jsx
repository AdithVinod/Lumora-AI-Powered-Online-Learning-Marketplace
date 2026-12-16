import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { fetchAdminCourses } from "./adminCourseApi";
import { fetchCategories } from "./categoryApi";
import CourseDetail, { STATUS } from "./CourseDetail";

const LIMIT = 5;
const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const select =
  "rounded-xl border border-[#E4E8DF] bg-white px-3 py-2 text-sm outline-none focus:border-[#168568]";

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, hasMore: false });
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const requestId = useRef(0);

  useEffect(() => {
    fetchCategories()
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
        const data = await fetchAdminCourses({
          page,
          limit: LIMIT,
          search: debouncedSearch,
          status,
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
    [debouncedSearch, status, category],
  );

  useEffect(() => {
    load(1, false);
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          Course Management
        </h1>
        <p className="text-[#71817A]">
          Every course that has been submitted for review. Drafts stay private
          to their tutor.
        </p>
      </div>

      <div className={`${card} p-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#E4E8DF] px-3 py-2">
            <Search size={18} className="text-[#71817A]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by course title…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={select}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={select}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {Object.entries(STATUS).map(([v, [l]]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className={card}>
        {loading ? (
          <p className="p-10 text-center text-[#71817A]">Loading…</p>
        ) : courses.length === 0 ? (
          <div className="p-10 text-center text-[#71817A]">
            <BookOpen className="mx-auto mb-2" />
            No courses match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#F8F7F0] text-[#71817A]">
                <tr>
                  {["Course", "Tutor", "Category", "Price", "Status"].map(
                    (h) => (
                      <th key={h} className="px-4 py-3 font-semibold">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => {
                  const [label, badge] = STATUS[c.status];
                  return (
                    <tr
                      key={c._id}
                      onClick={() => setOpen(c)}
                      className="cursor-pointer border-t border-[#E4E8DF] hover:bg-[#F8F7F0]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {c.thumbnail?.url ? (
                            <img
                              src={c.thumbnail.url}
                              alt=""
                              className="h-10 w-16 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="h-10 w-16 rounded-lg bg-[#E5F3EC]" />
                          )}
                          <span className="font-bold">{c.title}</span>
                        </div>
                      </td>
                      <td className="px-4">{c.tutor?.name}</td>
                      <td className="px-4">{c.category?.name}</td>
                      <td className="px-4">
                        ₹{Number(c.price).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${badge}`}
                        >
                          {label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && courses.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E8DF] p-4 text-sm">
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
        )}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          onClick={() => setOpen(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <button
              onClick={() => setOpen(null)}
              aria-label="Close"
              className="mb-2 ml-auto block"
            >
              <X size={20} />
            </button>
            <CourseDetail course={open} />
          </div>
        </div>
      )}
    </div>
  );
}
