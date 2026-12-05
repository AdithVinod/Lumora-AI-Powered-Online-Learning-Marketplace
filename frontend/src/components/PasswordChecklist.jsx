import { Check, Circle } from "lucide-react";
import { passwordRules } from "../utils/validation";

export default function PasswordChecklist({ value = "" }) {
  return (
    <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
      {passwordRules.map((rule) => {
        const ok = rule.test(value);
        return (
          <li
            key={rule.id}
            className={`flex items-center gap-1.5 text-xs ${ok ? "text-primary" : "text-muted"}`}
          >
            {ok ? <Check size={14} /> : <Circle size={14} />}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}
