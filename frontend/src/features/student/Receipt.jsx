import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { fetchPayment, money } from "./paymentApi";

export default function Receipt() {
  const { paymentId } = useParams();
  const [p, setP] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPayment(paymentId)
      .then(setP)
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load the receipt"),
      );
  }, [paymentId]);

  if (!p) return <p className="text-[#71817A]">{error || "Loading…"}</p>;

  const rows = [
    ["Course", p.course?.title],
    ["Payment ID", p.razorpayPaymentId || "No charge"],
    ["Order reference", p.razorpayOrderId || "No charge"],
    ["Course price", money(p.price)],
    [
      "Discount",
      p.discount
        ? `−${money(p.discount)}${p.coupon ? ` (${p.coupon.code})` : ""}`
        : money(0),
    ],
    ["Amount paid", money(p.amount)],
    ["Date", new Date(p.paidAt).toLocaleString("en-IN")],
  ];

  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <CheckCircle2 size={56} className="mx-auto text-[#168568]" />
      <h1 className="font-display text-3xl font-bold text-[#123C35]">
        Enrollment confirmed!
      </h1>
      <dl className="space-y-3 rounded-2xl border border-[#E4E8DF] bg-white p-6 text-left text-sm shadow-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-[#71817A]">{label}</dt>
            <dd className="break-all text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex justify-center gap-3 print:hidden">
        <Link
          to={`/student/learn/${p.course?._id}`}
          className="rounded-xl bg-[#123C35] px-5 py-3 text-sm font-bold text-white"
        >
          Start learning
        </Link>
        <button
          onClick={() => window.print()}
          className="rounded-xl border border-[#168568] px-5 py-3 text-sm font-bold text-[#168568]"
        >
          Print receipt
        </button>
      </div>
    </div>
  );
}
