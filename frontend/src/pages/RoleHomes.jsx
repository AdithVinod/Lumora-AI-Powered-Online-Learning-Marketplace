import { useSelector } from "react-redux";
import DashboardShell from "../components/DashboardShell";

function RoleHome({ roleLabel, subtitle, cards }) {
  const user = useSelector((state) => state.auth.user);
  return (
    <DashboardShell roleLabel={roleLabel}>
      <h1 className="font-display text-3xl font-bold text-forest">
        Welcome, {user.name.split(" ")[0]}
      </h1>
      <p className="mt-2 text-muted">{subtitle}</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-line bg-surface p-6 shadow-sm"
          >
            <p className="text-sm text-muted">{card.title}</p>
            <p className="mt-2 font-display text-3xl font-bold text-forest">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-muted">{card.note}</p>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}

export const StudentHome = () => (
  <RoleHome
    roleLabel="Student"
    subtitle="Your learning space. Courses and the AI tutor will appear here."
    cards={[
      {
        title: "Enrolled courses",
        value: "0",
        note: "Available with the course module",
      },
      {
        title: "Learning streak",
        value: "0 days",
        note: "Available with learner analytics",
      },
      {
        title: "AI tutor",
        value: "Soon",
        note: "Available with the AI module",
      },
    ]}
  />
);

export const TutorHome = () => (
  <RoleHome
    roleLabel="Instructor"
    subtitle="Your teaching space. Course creation and earnings will appear here."
    cards={[
      {
        title: "Published courses",
        value: "0",
        note: "Available with course management",
      },
      {
        title: "Total learners",
        value: "0",
        note: "Available with instructor analytics",
      },
      { title: "Revenue", value: "₹0", note: "Available with payments" },
    ]}
  />
);

export const AdminHome = () => (
  <RoleHome
    roleLabel="Admin"
    subtitle="Platform overview. User, course and payment management will appear here."
    cards={[
      {
        title: "Total users",
        value: "0",
        note: "Available with admin analytics",
      },
      {
        title: "Courses pending approval",
        value: "0",
        note: "Available with the approval workflow",
      },
      {
        title: "Marketplace revenue",
        value: "₹0",
        note: "Available with payments",
      },
    ]}
  />
);
