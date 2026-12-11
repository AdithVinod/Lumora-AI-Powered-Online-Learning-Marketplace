import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Same rules as the backend schema. The backend still re-checks everything.
const validate = ({ name, description }) => {
  const errors = {};
  const n = name.trim();
  if (!n) errors.name = "Category name is required";
  else if (n.length < 2) errors.name = "Name must be at least 2 characters";
  else if (n.length > 50) errors.name = "Name cannot exceed 50 characters";
  if (description.trim().length > 300)
    errors.description = "Description cannot exceed 300 characters";
  return errors;
};

const input =
  "w-full rounded-xl border border-[#E4E8DF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#168568] focus:ring-2 focus:ring-[#168568]/20";

// One modal for both add and edit: `category` is null when adding.
export default function CategoryModal({ category, onSubmit, onClose }) {
  const [values, setValues] = useState({
    name: category?.name ?? "",
    description: category?.description ?? "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(category?.image?.url || "");
  const [imageError, setImageError] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // Free the temporary preview URL when it changes or the modal closes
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
    e.target.value = ""; // lets the same file be chosen again
    if (!picked) return;
    if (!IMAGE_TYPES.includes(picked.type)) {
      return setImageError("Only JPG, PNG or WEBP images are allowed");
    }
    if (picked.size > MAX_IMAGE_BYTES) {
      return setImageError("Image must be 2 MB or smaller");
    }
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
        { name: values.name.trim(), description: values.description.trim() },
        file,
      );
    } catch (err) {
      setServerError(err.response?.data?.message || "Something went wrong");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        noValidate
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#123C35]">
            {category ? "Edit category" : "Add category"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div>
          <span className="mb-1 block text-sm font-semibold">
            Image (optional)
          </span>
          <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-[#168568]/50 bg-[#F8F7F0] p-3 hover:bg-[#E5F3EC]">
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="h-16 w-16 rounded-lg object-cover"
              />
            ) : (
              <span className="grid h-16 w-16 place-items-center rounded-lg bg-white text-[#168568]">
                <ImagePlus />
              </span>
            )}
            <span className="text-sm">
              <span className="font-semibold text-[#123C35]">
                {preview ? "Change image" : "Choose an image"}
              </span>
              <span className="block text-xs text-[#71817A]">
                JPG, PNG or WEBP, up to 2 MB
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
          <label htmlFor="name" className="mb-1 block text-sm font-semibold">
            Name
          </label>
          <input
            id="name"
            name="name"
            value={values.name}
            onChange={change}
            className={input}
            autoFocus
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600">{errors.name}</p>
          )}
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
            rows={3}
            value={values.description}
            onChange={change}
            className={input}
          />
          <div className="mt-1 flex justify-between text-xs">
            <span className="text-red-600">{errors.description}</span>
            <span className="text-[#71817A]">
              {values.description.length}/300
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
            {saving ? "Saving…" : category ? "Save changes" : "Add category"}
          </button>
        </div>
      </form>
    </div>
  );
}
