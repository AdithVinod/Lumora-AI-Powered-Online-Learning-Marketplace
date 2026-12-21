import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardList,
  FileText,
  Layers,
  Pencil,
  PlayCircle,
  Plus,
  StickyNote,
  Trash2,
} from "lucide-react";
import * as api from "./curriculumApi";
import { LessonDrawer, ModuleModal } from "./CurriculumForms";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";
const primary =
  "flex items-center gap-2 rounded-xl bg-[#123C35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#168568]";
const iconButton =
  "rounded-lg p-2 text-[#71817A] hover:bg-[#E5F3EC] hover:text-[#123C35]";
const dangerButton =
  "rounded-lg p-2 text-[#71817A] hover:bg-red-50 hover:text-red-600";

const STATUS = {
  draft: ["Draft", "bg-gray-100 text-gray-700"],
  pending: ["Under review", "bg-[#FBF1DC] text-[#7A5410]"],
  approved: ["Approved", "bg-[#DCEBE3] text-[#123C35]"],
  rejected: ["Rejected", "bg-red-50 text-red-700"],
};

export default function CurriculumBuilder() {
  const { courseId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [moduleModal, setModuleModal] = useState(null); // { section }
  const [drawer, setDrawer] = useState(null); // { sectionId, lesson }
  const [removing, setRemoving] = useState(null); // { type, item }
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api.fetchCurriculum(courseId));
    } catch (err) {
      setError(err.response?.data?.message || "Could not load the curriculum");
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) {
    return (
      <div className={`${card} p-10 text-center text-[#71817A]`}>
        {error || "Loading…"}
        {error && (
          <Link
            to="/tutor/courses"
            className="mt-3 block font-semibold text-[#168568]"
          >
            Back to My Courses
          </Link>
        )}
      </div>
    );
  }

  const { course, sections } = data;
  const [label, badge] = STATUS[course.status];
  const locked = course.status === "pending";
  const lessons = sections.flatMap((s) => s.lessons);
  const numberOf = new Map(lessons.map((l, i) => [l._id, i + 1]));

  const saveModule = async (title) => {
    const { section } = moduleModal;
    if (section) await api.renameSection(section._id, title);
    else await api.addSection(courseId, title);
    setModuleModal(null);
    load();
  };

  const saveLesson = async (payload) => {
    const { sectionId, lesson } = drawer;
    if (lesson) await api.updateLesson(lesson._id, payload);
    else await api.addLesson(sectionId, payload);
    setDrawer(null);
    load();
  };

  const remove = async () => {
    setActing(true);
    setError("");
    try {
      if (removing.type === "module")
        await api.deleteSection(removing.item._id);
      else await api.deleteLesson(removing.item._id);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete");
    } finally {
      setActing(false);
      setRemoving(null);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/tutor/courses"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#168568]"
      >
        <ArrowLeft size={16} /> My Courses
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#123C35]">
            Curriculum Builder
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="text-[#71817A]">{course.title}</p>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${badge}`}
            >
              {label}
            </span>
          </div>
          <p className="mt-2 text-sm text-[#71817A]">
            {sections.length} modules · {lessons.length} lessons ·{" "}
            {lessons.filter((l) => l.isPreview).length} free preview(s)
          </p>
        </div>
        {!locked && (
          <button
            onClick={() => setModuleModal({ section: null })}
            className={primary}
          >
            <Plus size={18} /> Add module
          </button>
        )}
      </div>

      {locked && (
        <p className="rounded-xl bg-[#FBF1DC] px-4 py-3 text-sm text-[#7A5410]">
          This course is under review, so the curriculum is read-only.
        </p>
      )}
      {course.status === "approved" && (
        <p className="rounded-xl bg-[#FBF1DC] px-4 py-3 text-sm text-[#7A5410]">
          This course is live. Any change sends it back to the admin for
          approval.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {sections.length === 0 && (
        <div className={`${card} p-12 text-center`}>
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-[#E5F3EC] text-[#168568]">
            <Layers />
          </span>
          <p className="font-display text-xl font-bold text-[#123C35]">
            Start with your first module
          </p>
          <p className="text-sm text-[#71817A]">
            Modules group your lessons into clear steps for students.
          </p>
        </div>
      )}

      {sections.map((section, index) => (
        <section key={section._id} className={`${card} overflow-hidden`}>
          <header className="flex flex-wrap items-center gap-3 border-b border-[#E4E8DF] bg-[#E5F3EC] px-4 py-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#123C35] text-sm font-bold text-white">
              {index + 1}
            </span>
            <h2 className="min-w-0 flex-1 font-display text-lg font-bold text-[#123C35]">
              {section.title}
            </h2>
            {!locked && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    setDrawer({ sectionId: section._id, lesson: null })
                  }
                  className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#168568] hover:bg-white"
                >
                  <Plus size={16} /> Add lesson
                </button>
                <button
                  onClick={() => setModuleModal({ section })}
                  className={iconButton}
                  aria-label="Rename module"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => setRemoving({ type: "module", item: section })}
                  className={dangerButton}
                  aria-label="Delete module"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </header>

          {section.lessons.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-[#71817A]">
              No lessons yet.
            </p>
          ) : (
            <ul className="divide-y divide-[#E4E8DF]">
              {section.lessons.map((lesson) => (
                <li
                  key={lesson._id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <PlayCircle size={20} className="shrink-0 text-[#168568]" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">
                      {numberOf.get(lesson._id)}. {lesson.title}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71817A]">
                      {!lesson.video?.publicId && (
                        <span className="text-[#7A5410]">No video yet</span>
                      )}
                      {lesson.resources?.length > 0 && (
                        <span className="flex items-center gap-1">
                          <FileText size={12} /> {lesson.resources.length} PDF
                        </span>
                      )}
                      {lesson.notes && (
                        <span className="flex items-center gap-1">
                          <StickyNote size={12} /> Notes
                        </span>
                      )}
                      {lesson.assignment && (
                        <span className="flex items-center gap-1">
                          <ClipboardList size={12} /> Assignment
                        </span>
                      )}
                    </p>
                  </div>
                  {lesson.isPreview && (
                    <span className="shrink-0 rounded-full bg-[#F6EBD4] px-2.5 py-1 text-xs font-bold text-[#7A5410]">
                      Free preview
                    </span>
                  )}
                  {!locked && (
                    <div className="flex shrink-0">
                      <button
                        onClick={() =>
                          setDrawer({ sectionId: section._id, lesson })
                        }
                        className={iconButton}
                        aria-label="Edit lesson"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() =>
                          setRemoving({ type: "lesson", item: lesson })
                        }
                        className={dangerButton}
                        aria-label="Delete lesson"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      {moduleModal && (
        <ModuleModal
          section={moduleModal.section}
          onSave={saveModule}
          onClose={() => setModuleModal(null)}
        />
      )}
      {drawer && (
        <LessonDrawer
          lesson={drawer.lesson}
          onSave={saveLesson}
          onClose={() => setDrawer(null)}
          onMediaChange={load}
        />
      )}

      {removing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-display text-xl font-bold text-[#123C35]">
              Delete {removing.type}?
            </h2>
            <p className="text-sm text-[#71817A]">
              "{removing.item.title}"
              {removing.type === "module" ? " and all its lessons" : ""} will be
              permanently deleted.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRemoving(null)}
                className="rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={remove}
                disabled={acting}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {acting ? "Please wait…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
