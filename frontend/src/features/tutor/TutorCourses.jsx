import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  ClipboardList,
  ListTree,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import {
  fetchMyCategories,
  fetchMyCourses,
  createCourse,
  updateCourse,
  submitCourse,
  uploadThumbnail,
  deleteCourse,
} from "./tutorCourseApi";
import CourseModal from "./CourseModal";

const LIMIT = 6;
const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const select =
  "rounded-xl border border-[#E4E8DF] bg-white px-3 py-2 text-sm outline-none focus:border-[#168568]";

const STATUS = {
  draft: ["Draft", "bg-gray-100 text-gray-700"],
  pending: ["Under review", "bg-[#FBF1DC] text-[#7A5410]"],
  approved: ["Approved", "bg-[#DCEBE3] text-[#123C35]"],
  rejected: ["Rejected", "bg-red-50 text-red-700"],
};

export default function TutorCourses() {
  const [courses, setCourses] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, hasMore: false });
  const [categories, setCategories] = useState([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // { course: obj | null }
  const [confirm, setConfirm] = useState(null); // { type: "submit" | "delete", course }
  const [acting, setActing] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    fetchMyCategories()
      .then(setCategories)
      .catch(() => {})
      .finally(() => setCategoriesLoaded(true));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  // silent = refresh without the full-page "Loading…" flash
  const load = useCallback(
    async (page, append, silent = false) => {
      const id = ++requestId.current;
      if (append) setLoadingMore(true);
      else if (!silent) setLoading(true);
      setError("");
      try {
        const data = await fetchMyCourses({
          page,
          limit: LIMIT,
          search: debouncedSearch,
          status,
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
    [debouncedSearch, status],
  );

  useEffect(() => {
    load(1, false);
  }, [load]);

  // Throws if the text fields fail, so the modal can show the message.
  // An image failure afterwards does not undo the saved course.
  const save = async (payload, file) => {
    let saved = modal.course
      ? await updateCourse(modal.course._id, payload)
      : await createCourse(payload);

    let imageFailed = false;
    if (file) {
      try {
        saved = await uploadThumbnail(saved._id, file);
      } catch {
        imageFailed = true;
      }
    }
    setModal(null);
    if (imageFailed)
      setError(
        "Course saved, but the thumbnail upload failed. Edit the course to try again.",
      );
    load(1, false, true);
  };

  const runConfirm = async () => {
    setActing(true);
    try {
      if (confirm.type === "submit") await submitCourse(confirm.course._id);
      else await deleteCourse(confirm.course._id);
      load(1, false, true);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setActing(false);
      setConfirm(null);
    }
  };

  const noCategories = categoriesLoaded && categories.length === 0;
  const isDelete = confirm?.type === "delete";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#123C35]">
            My Courses
          </h1>
          <p className="text-[#71817A]">
            Create courses, add a thumbnail, then submit them for admin
            approval.
          </p>
        </div>
        <button
          onClick={() => setModal({ course: null })}
          disabled={noCategories}
          title={
            noCategories ? "An admin must create a category first" : undefined
          }
          className="flex items-center gap-2 rounded-xl bg-[#123C35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#168568] disabled:opacity-50"
        >
          <Plus size={18} /> New Course
        </button>
      </div>

      {noCategories && (
        <p className="rounded-xl bg-[#FBF1DC] px-4 py-3 text-sm text-[#7A5410]">
          No categories are available yet. Ask an admin to create one, then you
          can create courses.
        </p>
      )}

      <div className={`${card} p-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#E4E8DF] px-3 py-2">
            <Search size={18} className="text-[#71817A]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your courses…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={select}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {Object.entries(STATUS).map(([value, [label]]) => (
              <option key={value} value={value}>
                {label}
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

      {loading ? (
        <p className={`${card} p-10 text-center text-[#71817A]`}>Loading…</p>
      ) : courses.length === 0 ? (
        <div className={`${card} p-10 text-center text-[#71817A]`}>
          <BookOpen className="mx-auto mb-2" />
          {meta.total === 0 && !search && !status
            ? "You haven't created any courses yet."
            : "No courses match your filters."}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((c) => {
              const [label, badge] = STATUS[c.status];
              const editable = c.status !== "pending";
              const canSubmit = c.status === "draft" || c.status === "rejected";
              return (
                <article
                  key={c._id}
                  className={`${card} flex flex-col overflow-hidden`}
                >
                  {c.thumbnail?.url ? (
                    <img
                      src={c.thumbnail.url}
                      alt=""
                      className="aspect-video w-full object-cover"
                    />
                  ) : (
                    <div className="grid aspect-video w-full place-items-center bg-[#E5F3EC] text-sm text-[#71817A]">
                      No thumbnail yet
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold leading-snug">{c.title}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${badge}`}
                      >
                        {label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="rounded-full bg-[#E5F3EC] px-2.5 py-1 text-xs font-bold text-[#123C35]">
                        {c.category?.name}
                      </span>
                      <span className="font-bold text-[#168568]">
                        ₹{Number(c.price).toLocaleString("en-IN")}
                      </span>
                    </div>
                    {c.status === "rejected" && c.rejectionReason && (
                      <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                        <span className="font-bold">Admin feedback: </span>
                        {c.rejectionReason}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap gap-2 pt-1">
                      <Link
                        to={`/tutor/courses/${c._id}/curriculum`}
                        className="flex items-center gap-1.5 rounded-lg border border-[#168568] px-3 py-1.5 text-xs font-semibold text-[#168568] hover:bg-[#E5F3EC]"
                      >
                        <ListTree size={14} /> Curriculum
                      </Link>
                      <Link
                        to={`/tutor/courses/${c._id}/quiz`}
                        className="flex items-center gap-1.5 rounded-lg border border-[#168568] px-3 py-1.5 text-xs font-semibold text-[#168568] hover:bg-[#E5F3EC]"
                      >
                        <ClipboardList size={14} /> Quiz
                      </Link>
                      {editable && (
                        <button
                          onClick={() => setModal({ course: c })}
                          className="flex items-center gap-1.5 rounded-lg border border-[#E4E8DF] px-3 py-1.5 text-xs font-semibold hover:bg-[#E5F3EC]"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                      )}
                      {canSubmit && (
                        <button
                          onClick={() =>
                            setConfirm({ type: "submit", course: c })
                          }
                          disabled={!c.thumbnail?.url}
                          title={
                            !c.thumbnail?.url
                              ? "Add a thumbnail first"
                              : undefined
                          }
                          className="flex items-center gap-1.5 rounded-lg bg-[#123C35] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#168568] disabled:opacity-50"
                        >
                          <Send size={14} />{" "}
                          {c.status === "rejected" ? "Resubmit" : "Submit"}
                        </button>
                      )}
                      {canSubmit && (
                        <button
                          onClick={() =>
                            setConfirm({ type: "delete", course: c })
                          }
                          aria-label="Delete course"
                          className="ml-auto rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                      {c.status === "pending" && (
                        <span className="text-xs text-[#71817A]">
                          Waiting for admin review
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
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

      {modal && (
        <CourseModal
          course={modal.course}
          categories={categories}
          onSubmit={save}
          onClose={() => setModal(null)}
        />
      )}

      {confirm && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          onClick={() => setConfirm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="font-display text-xl font-bold text-[#123C35]">
              {isDelete ? "Delete course?" : "Submit for review?"}
            </h2>
            <p className="text-sm text-[#71817A]">
              {isDelete
                ? `"${confirm.course.title}" will be permanently deleted.`
                : `"${confirm.course.title}" will be locked while an admin reviews it.`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirm(null)}
                className="rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={runConfirm}
                disabled={acting}
                className={`rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${isDelete ? "bg-red-600" : "bg-[#123C35]"}`}
              >
                {acting ? "Please wait…" : isDelete ? "Delete" : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
