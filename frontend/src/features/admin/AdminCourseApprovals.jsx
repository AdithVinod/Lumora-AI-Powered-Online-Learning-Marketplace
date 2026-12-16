import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { CheckCircle2, Gavel } from "lucide-react";
import {
  fetchAdminCourses,
  approveCourse,
  rejectCourse,
} from "./adminCourseApi";
import CourseDetail from "./CourseDetail";

const LIMIT = 5;
const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";

// Own component so the notes box resets whenever a different course is selected (via `key`)
function ReviewPanel({ course, onDone }) {
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [error, setError] = useState("");
  const [acting, setActing] = useState(false);

  const decide = async (type) => {
    setError("");
    if (type === "reject") {
      const r = reason.trim();
      if (r.length < 5)
        return setReasonError("Please give a reason (at least 5 characters)");
      if (r.length > 500)
        return setReasonError("Reason cannot exceed 500 characters");
    }
    setActing(true);
    try {
      if (type === "approve") await approveCourse(course._id);
      else await rejectCourse(course._id, reason.trim());
      onDone();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      setActing(false);
      if (err.response?.status === 409 || err.response?.status === 404)
        onDone(); // already reviewed elsewhere
    }
  };

  return (
    <div className={`${card} space-y-5 p-5`}>
      <CourseDetail course={course} />

      <div className="border-t border-[#E4E8DF] pt-4">
        <label htmlFor="notes" className="mb-1 block text-sm font-semibold">
          Feedback for the tutor{" "}
          <span className="font-normal text-[#71817A]">
            (required to reject)
          </span>
        </label>
        <textarea
          id="notes"
          rows={3}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setReasonError("");
          }}
          placeholder="What should the tutor fix before resubmitting?"
          className="w-full rounded-xl border border-[#E4E8DF] px-3 py-2.5 text-sm outline-none focus:border-[#168568] focus:ring-2 focus:ring-[#168568]/20"
        />
        <div className="mt-1 flex justify-between text-xs">
          <span className="text-red-600">{reasonError}</span>
          <span className="text-[#71817A]">{reason.length}/500</span>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        <button
          onClick={() => decide("reject")}
          disabled={acting}
          className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
        >
          Reject
        </button>
        <button
          onClick={() => decide("approve")}
          disabled={acting}
          className="rounded-xl bg-[#123C35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#168568] disabled:opacity-60"
        >
          {acting ? "Please wait…" : "Approve & Publish"}
        </button>
      </div>
    </div>
  );
}

export default function AdminCourseApprovals() {
  const { refreshStats } = useOutletContext();
  const [courses, setCourses] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, hasMore: false });
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const load = useCallback(async (page, append, silent = false) => {
    const id = ++requestId.current;
    if (append) setLoadingMore(true);
    else if (!silent) setLoading(true);
    setError("");
    try {
      const data = await fetchAdminCourses({
        status: "pending",
        page,
        limit: LIMIT,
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
        setError(err.response?.data?.message || "Could not load the queue");
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    load(1, false);
  }, [load]);

  // The open course, or the first in the queue when none (or a finished one) is selected
  const selected =
    courses.find((c) => c._id === selectedId) ?? courses[0] ?? null;

  const handleDone = () => {
    setSelectedId(null);
    load(1, false, true); // the queue is first come first served, so start again from the top
    refreshStats(); // update the sidebar badge
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          Course Approvals
        </h1>
        <p className="text-[#71817A]">
          Review submitted courses, oldest first. Approving publishes the
          course.
        </p>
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
      ) : !selected ? (
        <div className={`${card} p-10 text-center text-[#71817A]`}>
          <CheckCircle2 className="mx-auto mb-2 text-[#168568]" />
          All caught up. No courses are waiting for review.
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[340px_1fr]">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#71817A]">
              {meta.total} pending
            </p>
            {courses.map((c) => {
              const active = c._id === selected._id;
              return (
                <button
                  key={c._id}
                  onClick={() => setSelectedId(c._id)}
                  className={`${card} flex w-full items-center gap-3 p-3 text-left transition ${active ? "border-[#168568] ring-2 ring-[#168568]/20" : "hover:border-[#168568]/50"}`}
                >
                  {c.thumbnail?.url ? (
                    <img
                      src={c.thumbnail.url}
                      alt=""
                      className="h-14 w-20 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="grid h-14 w-20 shrink-0 place-items-center rounded-lg bg-[#E5F3EC] text-[#168568]">
                      <Gavel size={18} />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">
                      {c.title}
                    </span>
                    <span className="block truncate text-xs text-[#71817A]">
                      {c.tutor?.name} • {c.category?.name}
                    </span>
                    <span className="block text-xs font-semibold text-[#168568]">
                      ₹{Number(c.price).toLocaleString("en-IN")}
                    </span>
                  </span>
                </button>
              );
            })}
            {meta.hasMore && (
              <button
                onClick={() => load(meta.page + 1, true)}
                disabled={loadingMore}
                className="w-full rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {loadingMore ? "Loading…" : "View more"}
              </button>
            )}
          </div>

          <ReviewPanel
            key={selected._id}
            course={selected}
            onDone={handleDone}
          />
        </div>
      )}
    </div>
  );
}
