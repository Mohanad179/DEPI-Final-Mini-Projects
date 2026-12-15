export const DEPARTMENTS = ["ICU", "Emergency", "General"];
export const ROLES = ["Doctor", "Nurse"];
export const SHIFTS = ["Morning", "Evening", "Night"];
export const STATUSES = ["On Duty", "Available", "Off Duty"];

export const AVATAR_COLORS = [
  "bg-[#4f7cac]",
  "bg-[#1e293b]",
  "bg-[#c97b74]",
  "bg-[#6d597a]",
  "bg-[#3d8b7d]",
  "bg-[#b58d3d]",
];

export const ROLE_BADGES = {
  Doctor: "bg-blue-50 text-blue-600",
  Nurse: "bg-purple-50 text-purple-600",
};

export const STATUS_DOTS = {
  "On Duty": "bg-emerald-500",
  Available: "bg-amber-400",
  "Off Duty": "bg-slate-400",
};

export const SHIFT_HOURS = {
  Morning: "07:00 – 15:00",
  Evening: "15:00 – 23:00",
  Night: "23:00 – 07:00",
};

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
}

export function getWeekDays(offsetWeeks = 0) {
  const today = new Date();
  const day = today.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday + offsetWeeks * 7);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d
        .toLocaleDateString("en-US", { weekday: "short" })
        .toUpperCase(),
      dateNum: d.getDate(),
      isWeekend: d.getDay() === 0 || d.getDay() === 6,
      fullDate: d,
    });
  }
  return days;
}
