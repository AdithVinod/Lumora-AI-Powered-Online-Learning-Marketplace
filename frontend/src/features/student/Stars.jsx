import { useState } from "react";
import { Star } from "lucide-react";

// Read-only stars. Partial values are rounded to the nearest half for a clean look.
export function Stars({ value = 0, size = 16 }) {
  return (
    <span
      className="inline-flex"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          className={
            n <= Math.round(value)
              ? "fill-[#D9A85B] text-[#D9A85B]"
              : "text-[#D5DDD6]"
          }
        />
      ))}
    </span>
  );
}

// Small "★ 4.6 (12)" line for course cards
export function RatingLine({ average, count }) {
  if (!count) return <span className="text-xs text-[#71817A]">New</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-[#71817A]">
      <Star size={13} className="fill-[#D9A85B] text-[#D9A85B]" />
      <b className="text-[#203A34]">{Number(average).toFixed(1)}</b>({count})
    </span>
  );
}

// Clickable stars for the review form
export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="inline-flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          aria-pressed={value === n}
          className="rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#168568]"
        >
          <Star
            size={30}
            className={
              n <= shown ? "fill-[#D9A85B] text-[#D9A85B]" : "text-[#D5DDD6]"
            }
          />
        </button>
      ))}
    </div>
  );
}
