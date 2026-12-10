import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Users, BookOpen, IndianRupee, Flag } from "lucide-react";
import {
  stats,
  signups,
  gmv,
  categories,
  approvals,
  transactions,
} from "./sampleStats";

const ICONS = [Users, BookOpen, IndianRupee, Flag];
const card = "rounded-2xl border border-[#E4E8DF] bg-white p-5 shadow-sm";
const axis = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "#71817A", fontSize: 12 },
};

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
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#123C35] to-[#168568] p-6 text-white lg:p-8">
        <h1 className="font-display text-3xl font-bold">Platform Overview</h1>
        <p className="mt-1 text-white/80">
          Monitor marketplace health, course approvals and transaction volume.
        </p>
        <span className="mt-3 inline-block rounded-full bg-[#D9A85B] px-3 py-1 text-xs font-bold text-[#123C35]">
          Showing sample data
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, i) => {
          const Icon = ICONS[i];
          return (
            <div
              key={item.label}
              className={`${card} transition hover:-translate-y-0.5 hover:shadow-md`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#71817A]">
                  {item.label}
                </p>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E5F3EC] text-[#168568]">
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold">{item.value}</p>
              <p className="mt-1 text-xs text-[#71817A]">{item.note}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="New users per month" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={signups}>
              <CartesianGrid stroke="#E4E8DF" vertical={false} />
              <XAxis dataKey="month" {...axis} />
              <YAxis width={45} {...axis} />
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

        <Panel title="Enrollment by category">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={categories}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={80}
                stroke="#fff"
                strokeWidth={2}
              >
                {categories.map((c) => (
                  <Cell key={c.name} fill={c.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.name} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ background: c.color }}
                />
                {c.name}
                <span className="ml-auto font-bold">{c.value}%</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Course approvals queue">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#F8F7F0] text-[#71817A]">
              <tr>
                {[
                  "Course & Category",
                  "Instructor",
                  "Content",
                  "Price",
                  "Decision",
                ].map((h) => (
                  <th key={h} className="px-3 py-2 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {approvals.map((c) => (
                <tr key={c.title} className="border-t border-[#E4E8DF]">
                  <td className="px-3 py-3">
                    <p className="font-bold">{c.title}</p>
                    <p className="text-xs text-[#71817A]">{c.category}</p>
                  </td>
                  <td className="px-3">{c.tutor}</td>
                  <td className="px-3 text-[#71817A]">{c.content}</td>
                  <td className="px-3">{c.price}</td>
                  <td className="space-x-2 whitespace-nowrap px-3">
                    <button
                      disabled
                      title="Available after the approval API"
                      className="rounded-lg border border-[#E4E8DF] px-3 py-1.5 font-semibold opacity-60"
                    >
                      Reject
                    </button>
                    <button
                      disabled
                      title="Available after the approval API"
                      className="rounded-lg bg-[#123C35] px-3 py-1.5 font-semibold text-white opacity-60"
                    >
                      Approve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Monthly GMV (₹ lakhs)">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={gmv}>
              <CartesianGrid stroke="#E4E8DF" vertical={false} />
              <XAxis dataKey="month" {...axis} />
              <YAxis width={35} {...axis} />
              <Tooltip cursor={{ fill: "#E5F3EC" }} />
              <Bar
                dataKey="lakhs"
                name="GMV (lakhs)"
                fill="#168568"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Recent Razorpay transactions">
          <ul className="divide-y divide-[#E4E8DF]">
            {transactions.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm">{t.id}</p>
                  <p className="text-xs text-[#71817A]">{t.detail}</p>
                </div>
                <span className="font-bold text-[#168568]">{t.amount}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
