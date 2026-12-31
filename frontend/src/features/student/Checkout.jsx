import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, Lock } from "lucide-react";
import { fetchCourseDetail } from "./courseApi";
import * as pay from "./paymentApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white p-6 shadow-sm";
const errorText = (e) =>
  e.response?.data?.message || e.message || "Something went wrong";

export default function Checkout() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const [data, setData] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState(null);
  const [error, setError] = useState("");
  const [couponError, setCouponError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchCourseDetail(courseId)
      .then(setData)
      .catch((e) => setError(errorText(e)));
    pay
      .fetchCoupons(courseId)
      .then(setCoupons)
      .catch(() => {});
  }, [courseId]);

  if (!data) return <p className="text-[#71817A]">{error || "Loading…"}</p>;
  const { course, enrolled } = data;
  if (enrolled || course.price === 0)
    return <Navigate to={`/student/courses/${courseId}`} replace />;

  const total = applied ? applied.finalAmount : course.price;
  const gst = Math.round((total * 18) / 118); // 18% already included in the price

  const apply = async (value) => {
    if (!value.trim()) return setCouponError("Enter a coupon code");
    setCouponError("");
    try {
      setApplied(await pay.applyCoupon({ courseId, code: value }));
      setCode("");
    } catch (e) {
      setApplied(null);
      setCouponError(errorText(e));
    }
  };

  const checkout = async () => {
    setBusy(true);
    setError("");
    try {
      const order = await pay.createOrder({ courseId, code: applied?.code });
      if (order.free)
        return navigate(`/student/receipt/${order.paymentId}`, {
          replace: true,
        });

      await pay.loadRazorpay();
      const window_ = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Lumora",
        description: order.courseTitle,
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone || "",
        },
        theme: { color: "#123C35" },
        handler: async (response) => {
          try {
            const { paymentId } = await pay.verifyPayment(response);
            navigate(`/student/receipt/${paymentId}`, { replace: true });
          } catch (e) {
            setError(
              `${errorText(e)}. If money was taken, note payment ID ${response.razorpay_payment_id}.`,
            );
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      window_.on("payment.failed", (r) => setError(r.error.description));
      window_.open();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        to={`/student/courses/${courseId}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#168568]"
      >
        <ArrowLeft size={16} /> Course details
      </Link>
      <h1 className="font-display text-3xl font-bold text-[#123C35]">
        Complete your enrollment
      </h1>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className={`${card} space-y-1`}>
            <h2 className="font-display mb-2 text-xl font-bold">
              Learner details
            </h2>
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-[#71817A]">{user.email}</p>
            {user.phone && (
              <p className="text-sm text-[#71817A]">{user.phone}</p>
            )}
            <Link
              to="/student/profile"
              className="text-sm font-semibold text-[#168568]"
            >
              Edit in profile
            </Link>
          </section>

          <section className={`${card} space-y-3`}>
            <h2 className="font-display text-xl font-bold">Offers for you</h2>
            {coupons.length === 0 && (
              <p className="text-sm text-[#71817A]">
                No offers are available for this course.
              </p>
            )}
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#168568] p-3"
              >
                <div>
                  <p className="font-bold">
                    {c.code}{" "}
                    <span className="text-[#168568]">
                      save {pay.money(c.discount)}
                    </span>
                  </p>
                  <p className="text-xs text-[#71817A]">{c.description}</p>
                </div>
                <button
                  onClick={() => apply(c.code)}
                  disabled={busy || applied?.code === c.code}
                  className="text-sm font-bold text-[#168568] disabled:text-[#71817A]"
                >
                  {applied?.code === c.code ? "Applied" : "Apply"}
                </button>
              </div>
            ))}
          </section>
        </div>

        <aside className={`${card} space-y-4`}>
          <h2 className="font-display text-xl font-bold">Order summary</h2>
          <div>
            <p className="font-bold">{course.title}</p>
            <p className="text-sm text-[#71817A]">
              By {course.tutor?.name} · Lifetime access
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              apply(code);
            }}
            className="flex gap-2"
          >
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={20}
              placeholder="Promo code"
              aria-label="Promo code"
              className="min-w-0 flex-1 rounded-xl border border-[#E4E8DF] px-3 py-2 text-sm outline-none focus:border-[#168568]"
            />
            <button
              disabled={busy}
              className="rounded-xl border border-[#168568] px-4 text-sm font-bold text-[#168568]"
            >
              Apply
            </button>
          </form>
          {couponError && (
            <p className="text-sm font-semibold text-red-600">{couponError}</p>
          )}

          <dl className="space-y-2 border-t border-[#E4E8DF] pt-4 text-sm">
            <div className="flex justify-between">
              <dt>Course price</dt>
              <dd>{pay.money(course.price)}</dd>
            </div>
            {applied && (
              <div className="flex justify-between text-[#168568]">
                <dt>
                  {applied.code}{" "}
                  <button
                    onClick={() => setApplied(null)}
                    disabled={busy}
                    className="text-xs underline"
                  >
                    Remove
                  </button>
                </dt>
                <dd>−{pay.money(applied.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#71817A]">
              <dt>GST (18% included)</dt>
              <dd>{pay.money(gst)}</dd>
            </div>
            <div className="flex justify-between border-t border-[#E4E8DF] pt-2 text-lg font-bold">
              <dt>Total due</dt>
              <dd>{pay.money(total)}</dd>
            </div>
          </dl>

          <button
            onClick={checkout}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123C35] px-4 py-3 font-bold text-white hover:bg-[#168568] disabled:opacity-60"
          >
            <Lock size={16} />
            {busy
              ? "Please wait…"
              : total < 1
                ? "Enroll for free"
                : `Pay ${pay.money(total)} with Razorpay`}
          </button>
        </aside>
      </div>
    </div>
  );
}
