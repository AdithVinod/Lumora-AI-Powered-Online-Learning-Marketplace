import { useCallback, useEffect, useState } from "react";
import { MessageSquareReply, Pencil, Trash2 } from "lucide-react";
import { deleteReview, fetchCourseReviews, saveReview } from "./reviewsApi";
import { StarInput, Stars } from "./Stars";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const fmt = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function CourseReviews({ courseId, enrolled, onSummary }) {
  const [data, setData] = useState(null);
  const [list, setList] = useState([]);
  const [error, setError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await fetchCourseReviews(courseId, { page: 1 });
      setData(d);
      setList(d.reviews);
      onSummary?.(d.summary);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load reviews");
    }
  }, [courseId, onSummary]);

  useEffect(() => {
    load();
  }, [load]);

  const more = async () => {
    setLoadingMore(true);
    try {
      const d = await fetchCourseReviews(courseId, { page: data.page + 1 });
      setList((l) => [
        ...l,
        ...d.reviews.filter((r) => !l.some((x) => x._id === r._id)),
      ]);
      setData((cur) => ({ ...cur, page: d.page, hasMore: d.hasMore }));
    } catch (err) {
      setError(err.response?.data?.message || "Could not load more reviews");
    } finally {
      setLoadingMore(false);
    }
  };

  const startEdit = () => {
    setRating(data.mine?.rating || 0);
    setComment(data.mine?.comment || "");
    setError("");
    setEditing(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return setError("Please choose a star rating");
    setSaving(true);
    setError("");
    try {
      await saveReview(courseId, { rating, comment });
      setEditing(false);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your review");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete your review?")) return;
    try {
      await deleteReview(courseId);
      setEditing(false);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete your review");
    }
  };

  if (!data) {
    return (
      <section className={`${card} p-6 text-sm text-[#71817A]`}>
        {error || "Loading reviews…"}
      </section>
    );
  }

  const { summary, mine } = data;
  const showForm = enrolled && (editing || !mine);

  return (
    <section className={`${card} p-6`}>
      <h2 className="font-display text-xl font-bold text-[#123C35]">
        Student reviews
      </h2>

      {summary.count > 0 && (
        <div className="mt-4 grid items-center gap-6 sm:grid-cols-[150px_1fr]">
          <div className="text-center">
            <p className="font-display text-5xl font-bold text-[#123C35]">
              {summary.average.toFixed(1)}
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
                      width: `${(summary.distribution[n] / summary.count) * 100}%`,
                    }}
                  />
                </div>
                <span className="w-6 text-right">
                  {summary.distribution[n]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={submit}
          className="mt-5 space-y-3 rounded-2xl bg-[#F8F7F0] p-4"
        >
          <p className="text-sm font-bold text-[#123C35]">
            {mine ? "Edit your review" : "Rate this course"}
          </p>
          <StarInput value={rating} onChange={setRating} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="Share what you liked or what could be better (optional)"
            className="w-full rounded-xl border border-[#E4E8DF] bg-white px-3 py-2 text-sm outline-none focus:border-[#168568]"
          />
          <div className="flex items-center gap-2">
            <button
              disabled={saving}
              className="rounded-xl bg-[#168568] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123C35] disabled:opacity-60"
            >
              {saving ? "Saving…" : mine ? "Update review" : "Submit review"}
            </button>
            {mine && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-3 py-2 text-sm text-[#71817A]"
              >
                Cancel
              </button>
            )}
            <span className="ml-auto text-xs text-[#71817A]">
              {comment.length}/1000
            </span>
          </div>
        </form>
      )}

      {!enrolled && (
        <p className="mt-5 rounded-xl bg-[#F8F7F0] px-4 py-3 text-sm text-[#71817A]">
          Enroll in this course to leave a review.
        </p>
      )}

      {list.length === 0 ? (
        <p className="mt-5 text-center text-sm text-[#71817A]">
          No reviews yet. Be the first!
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-[#E4E8DF]">
          {list.map((r) => {
            return (
              <li key={r._id} className="py-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#E5F3EC] text-sm font-bold text-[#123C35]">
                    {r.student?.name?.charAt(0).toUpperCase() || "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">
                      {r.student?.name || "Student"}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-[#71817A]">
                      <Stars value={r.rating} size={13} /> {fmt(r.createdAt)}
                    </div>
                  </div>
                </div>
                {r.comment && (
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                    {r.comment}
                  </p>
                )}
                {r.reply?.text && (
                  <div className="mt-3 rounded-xl border-l-4 border-[#168568] bg-[#E5F3EC] px-4 py-3 text-sm">
                    <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#123C35]">
                      <MessageSquareReply size={14} /> Reply from the tutor
                    </p>
                    <p className="whitespace-pre-wrap">{r.reply.text}</p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {data.hasMore && (
        <button
          onClick={more}
          disabled={loadingMore}
          className="mt-3 w-full rounded-xl border border-[#E4E8DF] py-2 text-sm font-semibold text-[#168568] hover:bg-[#E5F3EC] disabled:opacity-60"
        >
          {loadingMore ? "Loading…" : "View more reviews"}
        </button>
      )}

      {enrolled && mine && !editing && (
        <div className="mt-4 flex items-center gap-4 rounded-xl bg-[#F8F7F0] px-4 py-3 text-sm">
          <span className="flex-1">
            Your rating: <Stars value={mine.rating} size={14} />
          </span>
          <button
            onClick={startEdit}
            className="flex items-center gap-1 font-semibold text-[#168568]"
          >
            <Pencil size={14} /> Edit
          </button>
          <button
            onClick={remove}
            className="flex items-center gap-1 font-semibold text-red-600"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </section>
  );
}
