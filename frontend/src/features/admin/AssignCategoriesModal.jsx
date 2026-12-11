import { useState } from "react";
import { X } from "lucide-react";

// Tick the categories this tutor may create courses in.
export default function AssignCategoriesModal({
  tutor,
  categories,
  onSave,
  onClose,
}) {
  const [selected, setSelected] = useState(
    () => new Set(tutor.categories.map((c) => c._id)),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      await onSave([...selected]);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#123C35]">
              Assign categories
            </h2>
            <p className="text-sm text-[#71817A]">
              {tutor.name} can create courses only in the ticked categories.
            </p>
          </div>
          <button onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {categories.length === 0 ? (
          <p className="rounded-xl bg-[#F8F7F0] p-4 text-sm text-[#71817A]">
            No categories exist yet. Create some in Category Management first.
          </p>
        ) : (
          <ul className="max-h-64 space-y-1 overflow-y-auto">
            {categories.map((c) => (
              <li key={c._id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-[#F8F7F0]">
                  <input
                    type="checkbox"
                    checked={selected.has(c._id)}
                    onChange={() => toggle(c._id)}
                    className="h-4 w-4 accent-[#168568]"
                  />
                  <span className="text-sm font-semibold">{c.name}</span>
                  {!c.isActive && (
                    <span className="ml-auto text-xs text-[#71817A]">
                      Hidden
                    </span>
                  )}
                </label>
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-[#71817A]">
            {selected.size} selected
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={submit}
              disabled={saving}
              className="rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
