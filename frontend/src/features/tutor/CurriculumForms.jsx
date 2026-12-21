import { useState } from "react";
import { X } from "lucide-react";
import LessonMedia from "./LessonMedia";

const input =
  "w-full rounded-xl border border-[#E4E8DF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#168568] focus:ring-2 focus:ring-[#DCEBE3]";
const primary =
  "rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#168568] disabled:opacity-60";
const secondary =
  "rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold";

// Runs a save function and shows the server's message if it fails
function useSave(onSave) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const submit = async (value) => {
    setSaving(true);
    setError("");
    try {
      await onSave(value);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save");
      setSaving(false);
    }
  };
  return { saving, error, submit };
}

export function ModuleModal({ section, onSave, onClose }) {
  const [title, setTitle] = useState(section?.title ?? "");
  const { saving, error, submit } = useSave(onSave);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(title.trim());
        }}
        className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 className="font-display text-xl font-bold text-[#123C35]">
          {section ? "Rename module" : "Add a module"}
        </h2>
        <input
          autoFocus
          required
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Project setup and configuration"
          className={input}
        />
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={secondary}>
            Cancel
          </button>
          <button disabled={saving || !title.trim()} className={primary}>
            {saving ? "Saving…" : "Save module"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function LessonDrawer({ lesson, onSave, onClose, onMediaChange }) {
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: lesson?.title ?? "",
    summary: lesson?.summary ?? "",
    notes: lesson?.notes ?? "",
    assignment: lesson?.assignment ?? "",
    isPreview: lesson?.isPreview ?? false,
  });
  const { saving, error, submit } = useSave(onSave);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const field = (key, label, rows, max, placeholder) => (
    <label className="block space-y-1.5">
      <span className="text-sm font-bold text-[#203A34]">{label}</span>
      <textarea
        rows={rows}
        maxLength={max}
        value={form[key]}
        onChange={set(key)}
        placeholder={placeholder}
        className={input}
      />
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit({ ...form, title: form.title.trim() });
        }}
        className="flex h-full w-full max-w-xl flex-col bg-[#F8F7F0] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#E4E8DF] bg-white px-6 py-4">
          <h2 className="font-display text-xl font-bold text-[#123C35]">
            {lesson ? "Edit lesson" : "New lesson"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <label className="block space-y-1.5">
            <span className="text-sm font-bold text-[#203A34]">
              Lesson title
            </span>
            <input
              autoFocus
              required
              maxLength={100}
              value={form.title}
              onChange={set("title")}
              className={input}
            />
          </label>
          {field("summary", "Summary", 3, 1000, "What will students learn?")}
          {field("notes", "Notes", 6, 10000, "Key points students can revise")}
          {field(
            "assignment",
            "Assignment",
            4,
            5000,
            "Task instructions (optional)",
          )}

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[#E4E8DF] bg-white p-4">
            <span>
              <span className="block text-sm font-bold">
                Allow free preview
              </span>
              <span className="text-xs text-[#71817A]">
                Visitors can watch this lesson before buying
              </span>
            </span>
            <input
              type="checkbox"
              checked={form.isPreview}
              onChange={(e) =>
                setForm({ ...form, isPreview: e.target.checked })
              }
              className="h-5 w-5 accent-[#168568]"
            />
          </label>

          {lesson ? (
            <LessonMedia
              lessonId={lesson._id}
              onChanged={onMediaChange}
              onBusy={setUploading}
            />
          ) : (
            <p className="rounded-xl bg-[#FBF1DC] px-4 py-3 text-sm text-[#7A5410]">
              Save the lesson first, then edit it to upload a video and PDFs.
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#E4E8DF] bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            className={secondary}
          >
            Cancel
          </button>
          <button
            disabled={saving || uploading || !form.title.trim()}
            className={primary}
          >
            {saving ? "Saving…" : "Save lesson"}
          </button>
        </div>
      </form>
    </div>
  );
}
