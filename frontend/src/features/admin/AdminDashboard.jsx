import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BookOpen, Clock, GraduationCap, Users } from "lucide-react";
import { fetchDashboard } from "./adminDashboardApi";

const card = "rounded-2xl border border-[#E4E8DF] bg-white p-5 shadow-sm";
const axis = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "#71817A", fontSize: 12 },
};

// Fixed order, never cycled. Anything past the 4th category folds into "Other".
const COLORS = ["#168568", "#C98A2E", "#5B6FC4", "#B5527A"];
const OTHER = "#9AA8A2";

function Panel({ title, children, className = "" }) {
  return (
    <section className={`${card} ${className}`}>
      <h2 className="font-display mb-4 text-lg font-bold text-[#123C35]">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load the dashboard"),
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
  if (!data) return <p className="p-10 text-center text-[#71817A]">Loading…</p>;

  const { users, courses, signups, categories, pendingCourses } = data;

  const stats = [
    {
      label: "Total Users",
      value: users.total,
      note: `${users.students} students`,
      Icon: Users,
    },
    {
      label: "Tutors",
      value: users.tutors,
      note: "Teaching on Lumora",
      Icon: GraduationCap,
    },
    {
      label: "Published Courses",
      value: courses.approved,
      note: `${courses.rejected} rejected so far`,
      Icon: BookOpen,
    },
    {
      label: "Awaiting Approval",
      value: courses.pending,
      note: courses.pending ? "Needs your review" : "All caught up",
      Icon: Clock,
    },
  ];

  const top = categories
    .slice(0, 4)
    .map((c, i) => ({ ...c, color: COLORS[i] }));
  const rest = categories.slice(4).reduce((sum, c) => sum + c.count, 0);
  const slices = rest
    ? [...top, { name: "Other", count: rest, color: OTHER }]
    : top;
  const totalPublished = slices.reduce((sum, c) => sum + c.count, 0);

  const reviewed = courses.approved + courses.pending + courses.rejected;
  const breakdown = [
    ["Approved", courses.approved, "bg-[#168568]"],
    ["Pending", courses.pending, "bg-[#C98A2E]"],
    ["Rejected", courses.rejected, "bg-[#B5527A]"],
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#123C35] to-[#168568] p-6 text-white lg:p-8">
        <h1 className="font-display text-3xl font-bold">Platform Overview</h1>
        <p className="mt-1 text-white/80">
          Monitor users, courses and approvals across Lumora.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, note, Icon }) => (
          <div
            key={label}
            className={`${card} transition hover:-translate-y-0.5 hover:shadow-md`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#71817A]">{label}</p>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E5F3EC] text-[#168568]">
                <Icon size={18} />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold">
              {value.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-[#71817A]">{note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="New users per month" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={signups}>
              <CartesianGrid stroke="#E4E8DF" vertical={false} />
              <XAxis dataKey="month" {...axis} />
              <YAxis width={35} allowDecimals={false} {...axis} />
              <Tooltip />
              <Area
                dataKey="users"
                name="New users"
                type="monotone"
                stroke="#168568"
                strokeWidth={2}
                fill="#168568"
                fillOpacity={0.12}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Published courses by category">
          {slices.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#71817A]">
              No published courses yet.
            </p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={slices}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    stroke="#fff"
                    strokeWidth={2}
                  >
                    {slices.map((c) => (
                      <Cell key={c.name} fill={c.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-3 space-y-2 text-sm">
                {slices.map((c) => (
                  <li key={c.name} className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{ background: c.color }}
                    />
                    <span className="truncate">{c.name}</span>
                    <span className="ml-auto font-bold">
                      {c.count}{" "}
                      <span className="font-normal text-[#71817A]">
                        ({Math.round((c.count / totalPublished) * 100)}%)
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Course approvals queue" className="xl:col-span-2">
          {pendingCourses.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#71817A]">
              No courses are waiting for review.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-[#F8F7F0] text-[#71817A]">
                  <tr>
                    {["Course", "Tutor", "Price"].map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pendingCourses.map((c) => (
                    <tr key={c._id} className="border-t border-[#E4E8DF]">
                      <td className="px-3 py-3">
                        <p className="font-bold">{c.title}</p>
                        <p className="text-xs text-[#71817A]">
                          {c.category?.name}
                        </p>
                      </td>
                      <td className="px-3">{c.tutor?.name}</td>
                      <td className="px-3">
                        ₹{Number(c.price).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Link
            to="/admin/approvals"
            className="mt-4 inline-block text-sm font-semibold text-[#168568] hover:underline"
          >
            {courses.pending > 0
              ? `Review all ${courses.pending} submissions →`
              : "Open Course Approvals →"}
          </Link>
        </Panel>

        <Panel title="Review outcomes">
          {reviewed === 0 ? (
            <p className="py-6 text-center text-sm text-[#71817A]">
              No submitted courses yet.
            </p>
          ) : (
            <ul className="space-y-4">
              {breakdown.map(([label, count, bar]) => (
                <li key={label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-semibold">{label}</span>
                    <span>
                      {count}{" "}
                      <span className="text-[#71817A]">
                        ({Math.round((count / reviewed) * 100)}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#E5F3EC]">
                    <div
                      className={`h-full rounded-full ${bar}`}
                      style={{ width: `${(count / reviewed) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
