import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchPayments, money } from "./paymentApi";

export default function PurchaseHistory() {
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPayments()
      .then(setPayments)
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load purchases"),
      );
  }, []);

  if (!payments) return <p className="text-[#71817A]">{error || "Loading…"}</p>;

  return (
    <div className="space-y-5">
      <h1 className="font-display text-3xl font-bold text-[#123C35]">
        Purchase history
      </h1>
      <div className="overflow-x-auto rounded-2xl border border-[#E4E8DF] bg-white p-6 shadow-sm">
        {payments.length === 0 ? (
          <p className="text-[#71817A]">No purchases yet.</p>
        ) : (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="text-xs uppercase text-[#71817A]">
              <tr>
                {["Course", "Date", "Amount", "Receipt"].map((h) => (
                  <th key={h} className="pb-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id} className="border-t border-[#E4E8DF]">
                  <td className="py-3 font-semibold">
                    {p.course?.title || "Removed course"}
                  </td>
                  <td>{new Date(p.paidAt).toLocaleDateString("en-IN")}</td>
                  <td>{money(p.amount)}</td>
                  <td>
                    <Link
                      to={`/student/receipt/${p._id}`}
                      className="font-bold text-[#168568]"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
