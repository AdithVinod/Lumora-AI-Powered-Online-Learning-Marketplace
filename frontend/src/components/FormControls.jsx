import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export const inputClass = (hasError) =>
  `w-full rounded-lg border bg-surface px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:ring-2 focus:ring-primary/30 ${
    hasError ? "border-red-500" : "border-line focus:border-primary"
  }`;

export function Field({ id, label, error, action, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {action}
      </div>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export const PasswordInput = forwardRef(function PasswordInput(
  { hasError, ...props },
  ref,
) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        ref={ref}
        type={show ? "text" : "password"}
        className={`${inputClass(hasError)} pr-11`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
});
