import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Same rules as the Course model. The backend still re-checks everything.
const validate = ({ title, description, price, category }) => {
  const e = {};
  const t = title.trim();
  if (!t) e.title = "Title is required";
  else if (t.length < 3) e.title = "Title must be at least 3 characters";
  else if (t.length > 100) e.title = "Title cannot exceed 100 characters";

  const d = description.trim();
  if (!d) e.description = "Description is required";
  else if (d.length < 20)
    e.description = "Description must be at least 20 characters";
  else if (d.length > 2000)
    e.description = "Description cannot exceed 2000 characters";

  if (!category) e.category = "Please choose a category";

  if (price === "") e.price = "Price is required";
  else if (Number.isNaN(Number(price))) e.price = "Price must be a number";
  else if (Number(price) < 0) e.price = "Price cannot be negative";
  else if (Number(price) > 100000) e.price = "Price cannot exceed 1,00,000";
  return e;
};

const input =
  "w-full rounded-xl border border-[#E4E8DF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#168568] focus:ring-2 focus:ring-[#168568]/20";

// One modal for create and edit: `course` is null when creating.
export default function CourseModal({ course, categories, onSubmit, onClose }) {
  const [values, setValues] = useState({
    title: course?.title ?? "",
    description: course?.description ?? "",
    price: course ? String(course.price) : "",
    category: course?.category?._id ?? "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(course?.thumbnail?.url || "");
  const [imageError, setImageError] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // The course's current category may no longer be assigned to this tutor
  const options = [...categories];
  if (course && !options.some((c) => c._id === course.category._id)) {
    options.push({
      _id: course.category._id,
      name: `${course.category.name} (no longer assigned)`,
    });
  }

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const pickImage = (e) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    if (!IMAGE_TYPES.includes(picked.type))
      return setImageError("Only JPG, PNG or WEBP images are allowed");
    if (picked.size > MAX_IMAGE_BYTES)
      return setImageError("Image must be 2 MB or smaller");
    setImageError("");
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError("");
    try {
      await onSubmit(
        {
          title: values.title.trim(),
          description: values.description.trim(),
          price: Number(values.price),
          category: values.category,
        },
        file,
      );
    } catch (err) {
      setServerError(err.response?.data?.message || "Something went wrong");
      setSaving(false);
    }
  };

  const Err = ({ name }) =>
    errors[name] ? (
      <p className="mt-1 text-xs text-red-600">{errors[name]}</p>
    ) : null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        noValidate
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#123C35]">
            {course ? "Edit course" : "New course"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {course?.status === "approved" && (
          <p className="rounded-xl bg-[#FBF1DC] px-3 py-2 text-xs text-[#7A5410]">
            This course is live. Saving changes sends it back for admin
            approval.
          </p>
        )}

        <div>
          <span className="mb-1 block text-sm font-semibold">Thumbnail</span>
          <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-[#168568]/50 bg-[#F8F7F0] p-3 hover:bg-[#E5F3EC]">
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="h-16 w-28 rounded-lg object-cover"
              />
            ) : (
              <span className="grid h-16 w-28 place-items-center rounded-lg bg-white text-[#168568]">
                <ImagePlus />
              </span>
            )}
            <span className="text-sm">
              <span className="font-semibold text-[#123C35]">
                {preview ? "Change thumbnail" : "Choose a thumbnail"}
              </span>
              <span className="block text-xs text-[#71817A]">
                JPG, PNG or WEBP, up to 2 MB. Needed before you submit.
              </span>
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={pickImage}
              className="sr-only"
            />
          </label>
          {imageError && (
            <p className="mt-1 text-xs text-red-600">{imageError}</p>
          )}
        </div>

        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-semibold">
            Title
          </label>
          <input
            id="title"
            name="title"
            value={values.title}
            onChange={change}
            className={input}
            autoFocus
          />
          <Err name="title" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="category"
              className="mb-1 block text-sm font-semibold"
            >
              Category
            </label>
            <select
              id="category"
              name="category"
              value={values.category}
              onChange={change}
              className={input}
            >
              <option value="">Choose…</option>
              {options.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Err name="category" />
          </div>
          <div>
            <label htmlFor="price" className="mb-1 block text-sm font-semibold">
              Price (₹)
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="1"
              value={values.price}
              onChange={change}
              className={input}
            />
            <Err name="price" />
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-1 block text-sm font-semibold"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={values.description}
            onChange={change}
            className={input}
          />
          <div className="mt-1 flex justify-between text-xs">
            <span className="text-red-600">{errors.description}</span>
            <span className="text-[#71817A]">
              {values.description.length}/2000
            </span>
          </div>
        </div>

        {serverError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {serverError}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E4E8DF] px-4 py-2 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            disabled={saving}
            className="rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : course ? "Save changes" : "Create course"}
          </button>
        </div>
      </form>
    </div>
  );
}
