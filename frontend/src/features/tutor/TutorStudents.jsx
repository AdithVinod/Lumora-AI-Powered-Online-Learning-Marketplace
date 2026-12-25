import { useCallback, useEffect, useRef, useState } from "react";
import { Search, Users } from "lucide-react";
import { fetchMyStudents } from "./studentsApi";

const LIMIT = 10;
const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const select =
  "rounded-xl border border-[#E4E8DF] bg-white px-3 py-2 text-sm outline-none focus:border-[#168568]";

const lastActive = (date) => {
  const days = Math.floor((Date.now() - new Date(date)) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function Avatar({ user }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt=""
        referrerPolicy="no-referrer"
        className="h-10 w-10 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#F6EBD4] font-bold text-[#7A5410]">
      {user.name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function TutorStudents() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, hasMore: false });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [course, setCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);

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
        const data = await fetchMyStudents({
          page,
          limit: LIMIT,
          search: debouncedSearch,
          course,
        });
        if (id !== requestId.current) return;
        setCourses(data.courses);
        setStudents((prev) => {
          if (!append) return data.students;
          const seen = new Set(prev.map((s) => s._id));
          return [...prev, ...data.students.filter((s) => !seen.has(s._id))];
        });
        setMeta({ page: data.page, total: data.total, hasMore: data.hasMore });
      } catch (err) {
        if (id === requestId.current)
          setError(err.response?.data?.message || "Could not load students");
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [debouncedSearch, course],
  );

  useEffect(() => {
    load(1, false);
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          Students
        </h1>
        <p className="text-[#71817A]">
          See who is enrolled in your courses and how far they have got.
        </p>
      </div>

      <div className={`${card} p-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#E4E8DF] px-3 py-2">
            <Search size={18} className="text-[#71817A]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students by name or email…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className={select}
            aria-label="Filter by course"
          >
            <option value="">All courses</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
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
        ) : students.length === 0 ? (
          <div className="p-10 text-center text-[#71817A]">
            <Users className="mx-auto mb-2" />
            {debouncedSearch || course
              ? "No students match your filters."
              : "No one has enrolled in your courses yet."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-[#F8F7F0] text-[#71817A]">
                <tr>
                  {[
                    "Learner",
                    "Enrolled course",
                    "Completion",
                    "Quiz avg",
                    "Last active",
                  ].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id} className="border-t border-[#E4E8DF]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar user={s.student} />
                        <div className="min-w-0">
                          <p className="font-bold">{s.student.name}</p>
                          <p className="truncate text-xs text-[#71817A]">
                            {s.student.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4">{s.course.title}</td>
                    <td className="px-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-[#DCEBE3]">
                          <div
                            className="h-full rounded-full bg-[#168568]"
                            style={{ width: `${s.percent}%` }}
                          />
                        </div>
                        <span className="w-10 text-xs font-bold text-[#123C35]">
                          {s.percent}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4">
                      {s.quizAverage === null ? (
                        <span className="text-[#71817A]">–</span>
                      ) : (
                        <span
                          title={`${s.quizAttempts} attempt(s)`}
                          className="font-bold text-[#123C35]"
                        >
                          {s.quizAverage}%
                        </span>
                      )}
                    </td>
                    <td className="px-4 text-[#71817A]">
                      {lastActive(s.lastActiveAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && students.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E8DF] p-4 text-sm">
            <span className="text-[#71817A]">
              Showing {students.length} of {meta.total} students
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
    </div>
  );
}
