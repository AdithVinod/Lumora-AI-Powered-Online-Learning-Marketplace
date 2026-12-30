import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import * as couponApi from "./adminCouponApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white p-6 shadow-sm";
const input =
  "mt-1 w-full rounded-xl border border-[#E4E8DF] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#168568] focus:ring-2 focus:ring-[#168568]/20";
const button =
  "rounded-xl bg-[#123C35] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#168568] disabled:opacity-60";

const EMPTY = {
  code: "",
  description: "",
  type: "percent",
  value: "",
  maxDiscount: "",
  minPrice: "",
  startsAt: "",
  endsAt: "",
  usageLimit: "",
  perUserLimit: "1",
  firstPurchaseOnly: false,
};

const errorText = (err) =>
  err.response?.data?.message || "Something went wrong";
const day = (iso) => new Date(iso).toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

const validate = (f) => {
  if (!/^[A-Za-z0-9]{3,20}$/.test(f.code.trim()))
    return "Code must be 3 to 20 letters or numbers";
  if (!f.description.trim()) return "Description is required";
  if (!(Number(f.value) >= 1)) return "Value must be at least 1";
  if (f.type === "percent" && Number(f.value) > 100)
    return "Percentage cannot exceed 100";
  if ([f.maxDiscount, f.minPrice, f.usageLimit].some((v) => Number(v) < 0))
    return "Numbers cannot be negative";
  if (!(Number(f.perUserLimit) >= 1))
    return "Uses per student must be at least 1";
  if (!f.startsAt || !f.endsAt) return "Choose the start and end dates";
  if (f.endsAt < f.startsAt) return "End date cannot be before the start date";
  return "";
};

const statusOf = (c) => {
  const now = new Date();
  if (!c.isActive) return ["Inactive", "bg-gray-100 text-gray-600"];
  if (now > new Date(c.endsAt)) return ["Expired", "bg-red-50 text-red-700"];
  if (now < new Date(c.startsAt))
    return ["Scheduled", "bg-[#F6EBD4] text-[#7A5410]"];
  return ["Live", "bg-[#E5F3EC] text-[#168568]"];
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    () =>
      couponApi
        .fetchCoupons()
        .then(setCoupons)
        .catch((e) => setError(errorText(e))),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  const reset = () => {
    setForm(EMPTY);
    setEditing(null);
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate(form);
    if (problem) return setError(problem);

    const body = {
      ...form,
      value: Number(form.value),
      maxDiscount: form.type === "percent" ? Number(form.maxDiscount) : 0,
      minPrice: Number(form.minPrice),
      usageLimit: Number(form.usageLimit),
      perUserLimit: Number(form.perUserLimit),
      // Valid from the start of the first day to the end of the last day
      startsAt: new Date(`${form.startsAt}T00:00:00`).toISOString(),
      endsAt: new Date(`${form.endsAt}T23:59:59`).toISOString(),
    };

    setSaving(true);
    setError("");
    try {
      await (editing
        ? couponApi.updateCoupon(editing, body)
        : couponApi.createCoupon(body));
      reset();
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const edit = (c) => {
    setEditing(c._id);
    setError("");
    setForm({
      ...Object.fromEntries(
        Object.keys(EMPTY).map((k) => [k, c[k] ?? EMPTY[k]]),
      ),
      startsAt: day(c.startsAt),
      endsAt: day(c.endsAt),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const act = async (action) => {
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const remove = (c) => {
    if (window.confirm(`Delete coupon ${c.code}?`))
      act(() => couponApi.deleteCoupon(c._id));
  };

  const field = (key, label, props = {}) => (
    <label className="block text-sm font-semibold">
      {label}
      <input
        {...props}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className={input}
      />
    </label>
  );

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#123C35]">
        Coupons & offers
      </h1>

      <form onSubmit={submit} noValidate className={`${card} space-y-4`}>
        <h2 className="font-display text-xl font-bold">
          {editing ? "Edit coupon" : "New coupon"}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {field("code", "Code", { maxLength: 20, placeholder: "DIWALI25" })}
          <div className="sm:col-span-1 lg:col-span-3">
            {field("description", "Description", {
              maxLength: 150,
              placeholder: "Diwali offer: 25% off",
            })}
          </div>
          <label className="block text-sm font-semibold">
            Discount type
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className={input}
            >
              <option value="percent">Percentage</option>
              <option value="flat">Flat amount (₹)</option>
            </select>
          </label>
          {field(
            "value",
            form.type === "percent" ? "Percent off" : "Amount off (₹)",
            { type: "number", min: 1 },
          )}
          {form.type === "percent" &&
            field("maxDiscount", "Maximum discount (₹)", {
              type: "number",
              min: 0,
              placeholder: "No cap",
            })}
          {field("minPrice", "Minimum course price (₹)", {
            type: "number",
            min: 0,
            placeholder: "Any",
          })}
          {field("startsAt", "Starts on", { type: "date" })}
          {field("endsAt", "Ends on", { type: "date" })}
          {field("usageLimit", "Total uses", {
            type: "number",
            min: 0,
            placeholder: "Unlimited",
          })}
          {field("perUserLimit", "Uses per student", {
            type: "number",
            min: 1,
          })}
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={form.firstPurchaseOnly}
            onChange={(e) =>
              setForm({ ...form, firstPurchaseOnly: e.target.checked })
            }
          />
          First purchase only
        </label>
        {error && (
          <p role="alert" className="text-sm font-semibold text-red-600">
            {error}
          </p>
        )}
        <div className="flex gap-3">
          <button className={button} disabled={saving}>
            {editing ? "Save changes" : "Create coupon"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-[#E4E8DF] px-5 text-sm font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className={`${card} overflow-x-auto`}>
        {!coupons ? (
          <p className="text-[#71817A]">Loading…</p>
        ) : coupons.length === 0 ? (
          <p className="text-[#71817A]">No coupons yet.</p>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase text-[#71817A]">
              <tr>
                {["Code", "Discount", "Valid", "Used", "Status", "Actions"].map(
                  (h) => (
                    <th key={h} className="pb-3 pr-4">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => {
                const [label, style] = statusOf(c);
                return (
                  <tr key={c._id} className="border-t border-[#E4E8DF]">
                    <td className="py-3 pr-4">
                      <b>{c.code}</b>
                      <p className="text-xs text-[#71817A]">{c.description}</p>
                    </td>
                    <td className="pr-4">
                      {c.type === "percent" ? `${c.value}%` : `₹${c.value}`}
                      {c.firstPurchaseOnly && " · first purchase"}
                    </td>
                    <td className="pr-4">
                      {day(c.startsAt)} to {day(c.endsAt)}
                    </td>
                    <td className="pr-4">
                      {c.used}
                      {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                    </td>
                    <td className="pr-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${style}`}
                      >
                        {label}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => edit(c)}
                          aria-label={`Edit ${c.code}`}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() =>
                            act(() =>
                              couponApi.updateCoupon(c._id, {
                                isActive: !c.isActive,
                              }),
                            )
                          }
                          className="text-xs font-bold text-[#168568]"
                        >
                          {c.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          onClick={() => remove(c)}
                          aria-label={`Delete ${c.code}`}
                          className="text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
