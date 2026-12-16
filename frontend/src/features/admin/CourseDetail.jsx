// Read-only view of one course. Used by the approval panel and the management modal.
export const STATUS = {
  pending: ["Pending", "bg-[#FBF1DC] text-[#7A5410]"],
  approved: ["Approved", "bg-[#DCEBE3] text-[#123C35]"],
  rejected: ["Rejected", "bg-red-50 text-red-700"],
};

const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function CourseDetail({ course }) {
  const [label, badge] = STATUS[course.status] ?? ["", ""];
  return (
    <div className="space-y-4">
      {course.thumbnail?.url ? (
        <img
          src={course.thumbnail.url}
          alt=""
          className="aspect-video w-full rounded-xl object-cover"
        />
      ) : (
        <div className="grid aspect-video w-full place-items-center rounded-xl bg-[#E5F3EC] text-sm text-[#71817A]">
          No thumbnail
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-[#123C35]">
          {course.title}
        </h2>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${badge}`}
        >
          {label}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {[
          ["Tutor", course.tutor?.name],
          ["Category", course.category?.name],
          ["Price", `₹${Number(course.price).toLocaleString("en-IN")}`],
          ["Submitted", fmt(course.submittedAt)],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-semibold text-[#71817A]">{k}</dt>
            <dd className="font-bold">{v ?? "—"}</dd>
          </div>
        ))}
      </dl>

      <div>
        <h3 className="mb-1 text-xs font-semibold text-[#71817A]">
          Description
        </h3>
        <p className="whitespace-pre-line text-sm leading-relaxed">
          {course.description}
        </p>
      </div>

      {course.status === "rejected" && course.rejectionReason && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          <span className="font-bold">Rejection reason: </span>
          {course.rejectionReason}
        </p>
      )}
    </div>
  );
}
