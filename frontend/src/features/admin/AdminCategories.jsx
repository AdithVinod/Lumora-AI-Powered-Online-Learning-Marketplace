import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Plus,
  Search,
  Shapes,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  uploadCategoryImage,
} from "./categoryApi";
import CategoryModal from "./CategoryModal";

const card = "rounded-2xl border border-[#E4E8DF] bg-white shadow-sm";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | { category: obj | null }
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setCategories(await fetchCategories());
    } catch (err) {
      setError(err.response?.data?.message || "Could not load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? categories.filter((c) => c.name.toLowerCase().includes(q))
      : categories;
  }, [categories, search]);

  const activeCount = categories.filter((c) => c.isActive).length;

  // Throws if the text fields fail, so the modal can show the server's message.
  // An image failure after that does not undo the saved category.
  const save = async (payload, file) => {
    let saved = modal.category
      ? await updateCategory(modal.category._id, payload)
      : await createCategory(payload);

    let imageFailed = false;
    if (file) {
      try {
        saved = await uploadCategoryImage(saved._id, file);
      } catch {
        imageFailed = true;
      }
    }

    setCategories((list) => {
      const exists = list.some((c) => c._id === saved._id);
      const next = exists
        ? list.map((c) => (c._id === saved._id ? saved : c))
        : [...list, saved];
      return next.sort((a, b) => a.name.localeCompare(b.name));
    });
    if (imageFailed)
      setError(
        "Category saved, but the image upload failed. Edit the category to try again.",
      );
    setModal(null);
  };

  const toggleActive = async (c) => {
    try {
      const updated = await updateCategory(c._id, { isActive: !c.isActive });
      setCategories((list) =>
        list.map((x) => (x._id === updated._id ? updated : x)),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update status");
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteCategory(toDelete._id);
      setCategories((list) => list.filter((c) => c._id !== toDelete._id));
      setToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete category");
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#123C35]">
            Category Management
          </h1>
          <p className="text-[#71817A]">
            Organize the marketplace branches that courses and tutors belong to.
          </p>
        </div>
        <button
          onClick={() => setModal({ category: null })}
          className="flex items-center gap-2 rounded-xl bg-[#123C35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#168568]"
        >
          <Plus size={18} /> Add Category
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total categories", categories.length, "text-[#123C35]"],
          ["Active", activeCount, "text-[#168568]"],
          ["Hidden", categories.length - activeCount, "text-[#71817A]"],
        ].map(([label, value, color]) => (
          <div key={label} className={`${card} p-5`}>
            <p className="text-sm font-semibold text-[#71817A]">{label}</p>
            <p className={`mt-1 text-3xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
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
        <div className="flex items-center gap-2 border-b border-[#E4E8DF] p-4">
          <Search size={18} className="text-[#71817A]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories…"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {loading ? (
          <p className="p-10 text-center text-[#71817A]">Loading…</p>
        ) : visible.length === 0 ? (
          <div className="p-10 text-center text-[#71817A]">
            <Shapes className="mx-auto mb-2" />
            {categories.length === 0
              ? "No categories yet. Add your first one."
              : "No categories match your search."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#F8F7F0] text-[#71817A]">
                <tr>
                  {["Category", "Description", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((c) => (
                  <tr key={c._id} className="border-t border-[#E4E8DF]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {c.image?.url ? (
                          <img
                            src={c.image.url}
                            alt=""
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#E5F3EC] text-[#168568]">
                            <Shapes size={18} />
                          </span>
                        )}
                        <span className="font-bold">{c.name}</span>
                      </div>
                    </td>
                    <td className="max-w-xs truncate px-4 text-[#71817A]">
                      {c.description || "—"}
                    </td>
                    <td className="px-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${c.isActive ? "bg-[#DCEBE3] text-[#123C35]" : "bg-gray-100 text-gray-600"}`}
                      >
                        {c.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4">
                      <div className="flex gap-1">
                        <button
                          onClick={() => toggleActive(c)}
                          title={c.isActive ? "Hide" : "Show"}
                          aria-label={
                            c.isActive ? "Hide category" : "Show category"
                          }
                          className="rounded-lg p-2 hover:bg-[#E5F3EC]"
                        >
                          {c.isActive ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                        <button
                          onClick={() => setModal({ category: c })}
                          title="Edit"
                          aria-label="Edit category"
                          className="rounded-lg p-2 hover:bg-[#E5F3EC]"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setToDelete(c)}
                          title="Delete"
                          aria-label="Delete category"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <CategoryModal
          category={modal.category}
          onSubmit={save}
          onClose={() => setModal(null)}
        />
      )}

      {toDelete && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          onClick={() => setToDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="font-display text-xl font-bold text-[#123C35]">
              Delete category?
            </h2>
            <p className="text-sm text-[#71817A]">
              "{toDelete.name}" will be permanently removed. This cannot be
              undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setToDelete(null)}
                className="rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
