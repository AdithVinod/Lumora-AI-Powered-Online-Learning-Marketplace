import { useCallback, useEffect, useRef, useState } from "react";
import { MessageSquareReply, Star } from "lucide-react";
import { fetchTutorReviews, replyToReview } from "./reviewsApi";
import { Stars } from "../student/Stars";

const LIMIT = 10;
const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const select =
  "rounded-xl border border-[#E4E8DF] bg-white px-3 py-2 text-sm outline-none focus:border-[#168568]";
const fmt = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function ReplyBox({ review, onSaved }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(review.reply?.text || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    if (!text.trim()) return setError("Write a reply first");
    setSaving(true);
    setError("");
    try {
      const { reply } = await replyToReview(review._id, text);
      onSaved(review._id, reply);
      setOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your reply");
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <div className="mt-3">
        {review.reply?.text && (
          <div className="mb-2 rounded-xl border-l-4 border-[#168568] bg-[#E5F3EC] px-4 py-3 text-sm">
            <p className="mb-1 text-xs font-bold text-[#123C35]">
              Your reply · {fmt(review.reply.repliedAt)}
            </p>
            <p className="whitespace-pre-wrap">{review.reply.text}</p>
          </div>
        )}
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 text-sm font-semibold text-[#168568] hover:text-[#123C35]"
        >
          <MessageSquareReply size={15} />{" "}
          {review.reply?.text ? "Edit reply" : "Reply"}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="mt-3 space-y-2">
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="Write a public reply…"
        className="w-full rounded-xl border border-[#E4E8DF] px-3 py-2 text-sm outline-none focus:border-[#168568]"
      />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="flex items-center gap-2">
        <button
          disabled={saving}
          className="rounded-xl bg-[#168568] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123C35] disabled:opacity-60"
        >
          {saving ? "Saving…" : "Post reply"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-3 py-2 text-sm text-[#71817A]"
        >
          Cancel
        </button>
        <span className="ml-auto text-xs text-[#71817A]">
          {text.length}/1000
        </span>
      </div>
    </form>
  );
}

export default function TutorReviews() {
  const [reviews, setReviews] = useState([]);
  const [courses, setCourses] = useState([]);
  const [summary, setSummary] = useState({
    average: 0,
    count: 0,
    distribution: {},
  });
  const [meta, setMeta] = useState({ page: 1, total: 0, hasMore: false });
  const [course, setCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const load = useCallback(
    async (page, append) => {
      const id = ++requestId.current;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");
      try {
        const data = await fetchTutorReviews({ page, limit: LIMIT, course });
        if (id !== requestId.current) return;
        setCourses(data.courses);
        setSummary(data.summary);
        setReviews((prev) => {
          if (!append) return data.reviews;
          const seen = new Set(prev.map((r) => r._id));
          return [...prev, ...data.reviews.filter((r) => !seen.has(r._id))];
        });
        setMeta({ page: data.page, total: data.total, hasMore: data.hasMore });
      } catch (err) {
        if (id === requestId.current)
          setError(err.response?.data?.message || "Could not load reviews");
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [course],
  );

  useEffect(() => {
    load(1, false);
  }, [load]);

  const onReplySaved = (reviewId, reply) =>
    setReviews((list) =>
      list.map((r) => (r._id === reviewId ? { ...r, reply } : r)),
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#123C35]">
          Reviews
        </h1>
        <p className="text-[#71817A]">
          See what students say about your courses and reply to them.
        </p>
      </div>

      <div className={`${card} p-5`}>
        <div className="grid items-center gap-6 sm:grid-cols-[170px_1fr_auto]">
          <div className="text-center">
            <p className="font-display text-5xl font-bold text-[#123C35]">
              {summary.count ? summary.average.toFixed(1) : "–"}
            </p>
            <Stars value={summary.average} size={18} />
            <p className="mt-1 text-xs text-[#71817A]">
              {summary.count} {summary.count === 1 ? "review" : "reviews"}
            </p>
          </div>
          <div className="space-y-1.5">
            {[5, 4, 3, 2, 1].map((n) => (
              <div
                key={n}
                className="flex items-center gap-3 text-xs text-[#71817A]"
              >
                <span className="w-12 whitespace-nowrap">{n} star</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E5F3EC]">
                  <div
                    className="h-full rounded-full bg-[#D9A85B]"
                    style={{
                      width: summary.count
                        ? `${((summary.distribution[n] || 0) / summary.count) * 100}%`
                        : 0,
                    }}
                  />
                </div>
                <span className="w-6 text-right">
                  {summary.distribution[n] || 0}
                </span>
              </div>
            ))}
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
        ) : reviews.length === 0 ? (
          <div className="p-10 text-center text-[#71817A]">
            <Star className="mx-auto mb-2" />
            {course
              ? "No reviews for this course yet."
              : "No reviews yet. They will appear here once students rate your courses."}
          </div>
        ) : (
          <ul className="divide-y divide-[#E4E8DF]">
            {reviews.map((r) => (
              <li key={r._id} className="p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F6EBD4] font-bold text-[#7A5410]">
                    {r.student?.name?.charAt(0).toUpperCase() || "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">
                      {r.student?.name || "Student"}
                    </p>
                    <p className="truncate text-xs text-[#71817A]">
                      {r.course?.title}
                    </p>
                  </div>
                  <div className="text-right">
                    <Stars value={r.rating} size={15} />
                    <p className="text-xs text-[#71817A]">{fmt(r.createdAt)}</p>
                  </div>
                </div>
                {r.comment && (
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
                    {r.comment}
                  </p>
                )}
                <ReplyBox review={r} onSaved={onReplySaved} />
              </li>
            ))}
          </ul>
        )}

        {!loading && reviews.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E8DF] p-4 text-sm">
            <span className="text-[#71817A]">
              Showing {reviews.length} of {meta.total} reviews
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
