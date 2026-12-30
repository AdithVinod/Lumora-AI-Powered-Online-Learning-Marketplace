import { useState } from "react";
import { Heart } from "lucide-react";
import { addToWishlist, removeFromWishlist } from "./wishlistApi";

export default function WishlistButton({
  courseId,
  initial = false,
  onChange,
  className = "",
}) {
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    const next = !saved;
    setSaved(next); // show the change at once, undo if the request fails
    setBusy(true);
    try {
      await (next ? addToWishlist(courseId) : removeFromWishlist(courseId));
      onChange?.(next);
    } catch {
      setSaved(!next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={`grid h-9 w-9 place-items-center rounded-full border border-[#E4E8DF] bg-white shadow-sm hover:bg-[#E5F3EC] ${className}`}
    >
      <Heart
        size={18}
        className={saved ? "fill-red-500 text-red-500" : "text-[#123C35]"}
      />
    </button>
  );
}
