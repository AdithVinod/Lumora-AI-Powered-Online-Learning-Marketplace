import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardList,
  FileText,
  PlayCircle,
  StickyNote,
} from "lucide-react";
import { fetchLesson, fetchOutline, setLessonComplete } from "./learnApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";

const minutes = (seconds) =>
  seconds ? `${Math.max(1, Math.round(seconds / 60))} min` : "";

export default function LessonPlayer() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const [outline, setOutline] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOutline = useCallback(async () => {
    try {
      setOutline(await fetchOutline(courseId));
    } catch (err) {
      setError(err.response?.data?.message || "Could not load this course");
    }
  }, [courseId]);

  useEffect(() => {
    loadOutline();
  }, [loadOutline]);

  const flat = useMemo(
    () => outline?.sections.flatMap((s) => s.lessons) ?? [],
    [outline],
  );

  // Open the lesson in the URL, or the first unfinished one
  const currentId =
    lessonId ?? (flat.find((l) => !l.completed) ?? flat[0])?._id;

  useEffect(() => {
    if (!currentId) return;
    let stale = false;
    setLesson(null);
    fetchLesson(courseId, currentId)
      .then((data) => !stale && setLesson(data))
      .catch(
        (err) =>
          !stale &&
          setError(err.response?.data?.message || "Could not load this lesson"),
      );
    return () => {
      stale = true;
    };
  }, [courseId, currentId]);

  const go = (id) => navigate(`/student/learn/${courseId}/${id}`);

  const toggleDone = async () => {
    setSaving(true);
    setError("");
    const done = !lesson.completed;
    try {
      const result = await setLessonComplete(courseId, lesson._id, done);
      setLesson({ ...lesson, completed: done });
      setOutline((o) => ({
        ...o,
        percent: result.percent,
        completedAt: result.completedAt,
        sections: o.sections.map((s) => ({
          ...s,
          lessons: s.lessons.map((l) =>
            l._id === lesson._id ? { ...l, completed: done } : l,
          ),
        })),
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your progress");
    } finally {
      setSaving(false);
    }
  };

  if (!outline) {
    return (
      <div className={`${card} p-10 text-center text-[#71817A]`}>
        {error || "Loading…"}
        {error && (
          <Link
            to="/student/learning"
            className="mt-3 block font-semibold text-[#168568]"
          >
            Back to My Learning
          </Link>
        )}
      </div>
    );
  }

  const index = flat.findIndex((l) => l._id === currentId);
  const next = flat[index + 1];

  return (
    <div className="space-y-5">
      <Link
        to="/student/learning"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#168568]"
      >
        <ArrowLeft size={16} /> My Learning
      </Link>

      <div className={`${card} flex flex-wrap items-center gap-4 p-4`}>
        <h1 className="min-w-0 flex-1 font-display text-xl font-bold text-[#123C35] lg:text-2xl">
          {outline.course.title}
        </h1>
        <div className="w-full max-w-xs space-y-1">
          <div className="h-2 overflow-hidden rounded-full bg-[#DCEBE3]">
            <div
              className="h-full rounded-full bg-[#168568] transition-all"
              style={{ width: `${outline.percent}%` }}
            />
          </div>
          <p className="text-xs text-[#71817A]">
            {outline.percent}% complete
            {outline.completedAt && " · Course finished 🎉"}
          </p>
        </div>
        <Link
          to={`/student/doubts?course=${courseId}`}
          className="rounded-xl border border-[#168568] px-4 py-2 text-sm font-semibold text-[#168568] hover:bg-[#E5F3EC]"
        >
          Ask the tutor
        </Link>
        {outline.completedAt && (
          <Link
            to={`/student/learn/${courseId}/quiz`}
            className="rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#168568]"
          >
            Take the quiz
          </Link>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {flat.length === 0 ? (
        <div className={`${card} p-12 text-center text-[#71817A]`}>
          The tutor hasn't added any lessons yet. Check back soon.
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            {!lesson ? (
              <div
                className={`${card} aspect-video animate-pulse bg-[#E5F3EC]`}
              />
            ) : (
              <>
                {lesson.video ? (
                  <video
                    key={lesson._id}
                    src={lesson.video.url}
                    controls
                    controlsList="nodownload"
                    className="aspect-video w-full rounded-2xl bg-black"
                  />
                ) : (
                  <div className="grid aspect-video place-items-center rounded-2xl bg-[#E5F3EC] text-sm text-[#71817A]">
                    This lesson has no video. Read the material below.
                  </div>
                )}

                <div className={`${card} space-y-4 p-5`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#123C35]">
                        {lesson.title}
                      </h2>
                      {lesson.summary && (
                        <p className="mt-1 text-[#71817A]">{lesson.summary}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={toggleDone}
                        disabled={saving}
                        className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60 ${lesson.completed ? "border border-[#168568] text-[#168568] hover:bg-[#E5F3EC]" : "bg-[#123C35] text-white hover:bg-[#168568]"}`}
                      >
                        <CheckCircle2 size={16} />
                        {lesson.completed ? "Completed" : "Mark complete"}
                      </button>
                      {next && (
                        <button
                          onClick={() => go(next._id)}
                          className="flex items-center gap-1.5 rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold hover:bg-[#E5F3EC]"
                        >
                          Next <ArrowRight size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  {lesson.resources.length > 0 && (
                    <section className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#203A34]">
                        <FileText size={16} /> Resources
                      </h3>
                      {lesson.resources.map((r) => (
                        <a
                          key={r._id}
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-3 rounded-xl border border-[#E4E8DF] p-3 text-sm font-semibold hover:bg-[#E5F3EC]"
                        >
                          <FileText size={18} className="text-[#168568]" />
                          <span className="min-w-0 flex-1 truncate">
                            {r.name}
                          </span>
                          <span className="text-xs text-[#168568]">Open</span>
                        </a>
                      ))}
                    </section>
                  )}

                  {lesson.notes && (
                    <section className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#203A34]">
                        <StickyNote size={16} /> Notes
                      </h3>
                      <p className="whitespace-pre-wrap rounded-xl bg-[#F8F7F0] p-4 text-sm leading-relaxed">
                        {lesson.notes}
                      </p>
                    </section>
                  )}

                  {lesson.assignment && (
                    <section className="space-y-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#203A34]">
                        <ClipboardList size={16} /> Assignment
                      </h3>
                      <p className="whitespace-pre-wrap rounded-xl bg-[#FBF1DC] p-4 text-sm leading-relaxed text-[#5A3F0E]">
                        {lesson.assignment}
                      </p>
                    </section>
                  )}
                </div>
              </>
            )}
          </div>

          <aside className={`${card} overflow-hidden lg:sticky lg:top-24`}>
            <h2 className="border-b border-[#E4E8DF] px-4 py-3 font-display text-lg font-bold text-[#123C35]">
              Course content
            </h2>
            <div className="max-h-[70vh] overflow-y-auto">
              {outline.sections.map((section, i) => (
                <div key={section._id}>
                  <p className="bg-[#E5F3EC] px-4 py-2 text-sm font-bold text-[#123C35]">
                    {i + 1}. {section.title}
                  </p>
                  {section.lessons.map((l) => {
                    const active = l._id === currentId;
                    return (
                      <button
                        key={l._id}
                        onClick={() => go(l._id)}
                        aria-current={active ? "true" : undefined}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left text-sm hover:bg-[#F8F7F0] ${active ? "bg-[#F8F7F0] font-bold" : ""}`}
                      >
                        {l.completed ? (
                          <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0 text-[#168568]"
                          />
                        ) : active ? (
                          <PlayCircle
                            size={18}
                            className="mt-0.5 shrink-0 text-[#168568]"
                          />
                        ) : (
                          <Circle
                            size={18}
                            className="mt-0.5 shrink-0 text-[#B8C4BC]"
                          />
                        )}
                        <span className="min-w-0 flex-1">{l.title}</span>
                        <span className="shrink-0 text-xs text-[#71817A]">
                          {minutes(l.duration)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
