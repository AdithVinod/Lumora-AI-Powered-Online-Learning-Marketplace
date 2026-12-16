import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { BookOpen, CheckCircle2, Clock, FileEdit, XCircle } from "lucide-react";
import { fetchMyCategories, fetchMyCourses } from "./tutorCourseApi";
import api from "../../api/axios";

const card = "rounded-2xl border border-[#E4E8DF] bg-white p-5 shadow-sm";

const STATUS = {
  draft: ["Draft", "bg-gray-100 text-gray-700"],
  pending: ["Under review", "bg-[#FBF1DC] text-[#7A5410]"],
  approved: ["Approved", "bg-[#DCEBE3] text-[#123C35]"],
  rejected: ["Rejected", "bg-red-50 text-red-700"],
};

export default function TutorDashboard() {
  const user = useSelector((s) => s.auth.user);
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/tutor/courses/stats").then((r) => r.data.stats),
      fetchMyCourses({ page: 1, limit: 4 }),
      fetchMyCategories(),
    ])
      .then(([s, list, cats]) => {
        setStats(s);
        setRecent(list.courses);
        setCategories(cats);
      })
      .catch((err) =>
        setError(
          err.response?.data?.message || "Could not load your dashboard",
        ),
      );
  }, []);

  if (error)
    return (
      <p
        role="alert"
        className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        {error}
      </p>
    );
  if (!stats)
    return <p className="p-10 text-center text-[#71817A]">Loading…</p>;

  const cards = [
    ["Approved", stats.approved, "Live on Lumora", CheckCircle2],
    ["Under review", stats.pending, "Waiting for an admin", Clock],
    ["Drafts", stats.draft, "Not submitted yet", FileEdit],
    [
      "Rejected",
      stats.rejected,
      stats.rejected ? "Needs your changes" : "None",
      XCircle,
    ],
  ];
  const total = stats.approved + stats.pending + stats.draft + stats.rejected;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#123C35] to-[#168568] p-6 text-white lg:p-8">
        <h1 className="font-display text-3xl font-bold">
          Welcome back, {user?.name?.split(" ")[0] || "Tutor"}
        </h1>
        <p className="mt-1 text-white/80">Here is where your courses stand.</p>
        <Link
          to="/tutor/courses"
          className="mt-4 inline-block rounded-xl bg-[#D9A85B] px-4 py-2 text-sm font-bold text-[#123C35] hover:brightness-95"
        >
          Manage my courses
        </Link>
      </div>

      {categories?.length === 0 && (
        <p className="rounded-xl bg-[#FBF1DC] px-4 py-3 text-sm text-[#7A5410]">
          You have no categories yet. Ask an admin to assign the categories you
          teach in, then you can create courses.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, note, Icon]) => (
          <div key={label} className={card}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#71817A]">{label}</p>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E5F3EC] text-[#168568]">
                <Icon size={18} />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold">{value}</p>
            <p className="mt-1 text-xs text-[#71817A]">{note}</p>
          </div>
        ))}
      </div>

      <section className={card}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#123C35]">
            Recently updated
          </h2>
          <Link
            to="/tutor/courses"
            className="text-sm font-semibold text-[#168568] hover:underline"
          >
            View all →
          </Link>
        </div>
        {total === 0 ? (
          <div className="py-8 text-center text-sm text-[#71817A]">
            <BookOpen className="mx-auto mb-2" />
            You haven't created any courses yet.
          </div>
        ) : (
          <ul className="divide-y divide-[#E4E8DF]">
            {recent.map((c) => {
              const [label, badge] = STATUS[c.status];
              return (
                <li key={c._id} className="flex items-center gap-3 py-3">
                  {c.thumbnail?.url ? (
                    <img
                      src={c.thumbnail.url}
                      alt=""
                      className="h-12 w-20 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="h-12 w-20 rounded-lg bg-[#E5F3EC]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{c.title}</p>
                    <p className="text-xs text-[#71817A]">{c.category?.name}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${badge}`}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
