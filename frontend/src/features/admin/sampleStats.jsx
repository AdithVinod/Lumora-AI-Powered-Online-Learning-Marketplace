// SAMPLE DATA ONLY. Replace with an /api/admin/stats call once the data exists.
export const stats = [
  { label: "Total Users", value: "14,820", note: "312 verified instructors" },
  { label: "Published Courses", value: "486", note: "7 awaiting approval" },
  {
    label: "Monthly GMV",
    value: "₹42,80,000",
    note: "Platform fee (15%): ₹6,42,000",
  },
  {
    label: "Open Moderation",
    value: "4",
    note: "2 review flags • 2 refund requests",
  },
];

export const signups = [
  { month: "Jun", users: 1450 },
  { month: "Jul", users: 1820 },
  { month: "Aug", users: 2100 },
  { month: "Sep", users: 2380 },
  { month: "Oct", users: 2890 },
  { month: "Nov", users: 3320 },
];

export const gmv = [
  { month: "Jun", lakhs: 24.5 },
  { month: "Jul", lakhs: 28.1 },
  { month: "Aug", lakhs: 31.4 },
  { month: "Sep", lakhs: 34.9 },
  { month: "Oct", lakhs: 37.5 },
  { month: "Nov", lakhs: 42.8 },
];

export const categories = [
  { name: "Full-Stack Web", value: 42, color: "#168568" },
  { name: "AI & Machine Learning", value: 31, color: "#C98A2E" },
  { name: "System Design & Cloud", value: 27, color: "#5B6FC4" },
];

export const approvals = [
  {
    title: "LLM Evaluation & Guardrails",
    category: "AI & Machine Learning",
    tutor: "Dr. Aravind Mehta",
    content: "18 lessons • 6 PDFs",
    price: "₹2,199",
  },
  {
    title: "Kubernetes Production Patterns",
    category: "Cloud & DevOps",
    tutor: "Rohan Kulkarni",
    content: "26 lessons • 9 PDFs",
    price: "₹2,799",
  },
];

export const transactions = [
  {
    id: "pay_P9xK4mN2qL8v",
    detail: "Priya Sharma • MERN & RAG",
    amount: "₹2,499",
  },
  {
    id: "pay_P9xJ1bT7wZ3c",
    detail: "Karan Malhotra • Vector Search",
    amount: "₹1,499",
  },
];
