import DataCard from "../DataCard/DataCard";
import MiniBars from "../MiniBars/MiniBars";
import {
  Dot, Activity, Heart, Wrench, TrendingUp, Clock, ChevronRight, ChevronDown,
} from 'lucide-react';
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

/* ====================== دوال مساعدة ====================== */

const ratio = (a, b) => (b ? a / b : 0)

// ---------- Emergency alerts ----------
const levels = {
  Critical: { code: 'P1', tag: 'CRITICAL', box: 'bg-red-500', time: 'text-red-500' },
  High: { code: 'P2', tag: 'URGENT', box: 'bg-amber-500', time: 'text-slate-800' },
}

const priorityOrder = { Critical: 0, High: 1 }

function formatTime(dateString) {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ---------- Patient arrivals chart ----------
const W = 800
const H = 240

const hourOf = (p) => new Date(p.arrivalTime).getHours()
const formatHour = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`
const clamp = (v, min, max) => Math.min(Math.max(v, min), max)

// بتحوّل النقط لمنحنى ناعم
function smoothPath(points) {
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] || p2
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = clamp(p1.y + (p2.y - p0.y) / 6, 0, H)
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = clamp(p2.y - (p3.y - p1.y) / 6, 0, H)
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`
  }
  return d
}

// ---------- Current shift ----------
const avatarColors = ['bg-sky-700', 'bg-slate-700', 'bg-red-400', 'bg-purple-400', 'bg-emerald-600']
const shiftOrder = ['Morning', 'Evening', 'Night']

function getInitials(name) {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

/* ============================ الكمبوننت ============================ */

export default function OverviewSection() {

  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [beds, setBeds] = useState([]);
  const [staff, setStaff] = useState([]);
  const [priorityFilter, setPriorityFilter] = useState('All');

  async function getStats() {
    try {
      let response = await axios.get(
        'https://6b09df9f6a4ecd58b00804b5.mockapi.io/statistics'
      );
      setStats(response.data[0]);
    } catch (error) {
      console.log(error);
    }
  }

  async function getPatients() {
    try {
      let response = await axios.get(
        'https://6b09df9f6a4ecd58b00804b5.mockapi.io/patients'
      );
      setPatients(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function getBeds() {
    try {
      let response = await axios.get(
        'https://6b09d76f6a4ecd58b007fde5.mockapi.io/beds'
      );
      setBeds(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function getStaff() {
    try {
      let response = await axios.get(
        'https://6b09d76f6a4ecd58b007fde5.mockapi.io/staff'
      );
      setStaff(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getStats();
    getPatients();
    getBeds();
    getStaff();
  }, []);

  /* ---------- الكروت (/statistics) ---------- */
  const total = stats?.totalHospitalBeds;
  const occupiedRatio = ratio(stats?.occupiedBeds, total);
  const otherRatio = ratio(stats?.otherBeds, total);
  const criticalRatio = ratio(stats?.criticalPatients, stats?.occupiedBeds);

  const occupiedPercent = stats ? (occupiedRatio * 100).toFixed(1) + '%' : '';
  const otherPercent = stats ? (otherRatio * 100).toFixed(1) + '%' : '';

  /* ---------- Emergency alerts (/patients) ---------- */
  const alerts = patients
    .filter((p) => (p.priority == 'Critical' || p.priority == 'High') && p.status != 'Discharged')
    .sort((a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority] ||
      new Date(a.arrivalTime) - new Date(b.arrivalTime)
    );

  /* ---------- الدونات (/statistics) ---------- */
  const segments = [
    { label: 'Available', value: stats?.availableBeds ?? 0, color: '#14b8a6' },
    { label: 'Occupied', value: stats?.occupiedBeds ?? 0, color: '#ef4444' },
    { label: 'Reserved & Maint.', value: stats?.otherBeds ?? 0, color: '#f59e0b' },
  ];

  const segmentsTotal = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let donutOffset = 0;

  /* ---------- الأقسام (/beds) ---------- */
  const departments = {};
  beds.forEach((bed) => {
    if (!departments[bed.department]) {
      departments[bed.department] = { used: 0, total: 0 };
    }
    departments[bed.department].total++;
    if (bed.status == 'Occupied') departments[bed.department].used++;
  });

  /* ---------- Patient arrivals (/patients) ---------- */
  const priorities = ['All', ...new Set(patients.map((p) => p.priority))];
  const chartPatients = patients.filter(
    (p) => priorityFilter == 'All' || p.priority == priorityFilter
  );

  const allHours = patients.map(hourOf);
  const firstHour = allHours.length ? Math.min(...allHours) : 0;
  const lastHour = allHours.length ? Math.max(...allHours) : 0;

  const hours = [];
  for (let h = firstHour; h <= lastHour; h++) hours.push(h);

  const counts = hours.map((h) => chartPatients.filter((p) => hourOf(p) == h).length);
  const maxCount = Math.max(...counts, 0);
  const yStep = Math.max(1, Math.ceil(maxCount / 4));
  const yMax = yStep * 4;
  const yTicks = [4, 3, 2, 1, 0].map((i) => i * yStep);
  const yOf = (v) => H - (v / yMax) * H;

  const points = counts.map((v, i) => ({
    x: (i / (hours.length - 1)) * W,
    y: yOf(v),
  }));
  const hasChart = points.length > 1;
  const linePath = hasChart ? smoothPath(points) : '';
  const areaPath = hasChart ? `${linePath} L ${W} ${H} L 0 ${H} Z` : '';
  const labelStep = hours.length > 8 ? 2 : 1;

  /* ---------- Current shift (/staff) ---------- */
  const onShift = staff.filter((s) => s.status != 'Off Duty');
  const doctors = onShift.filter((s) => s.role == 'Doctor').length;
  const nurses = onShift.filter((s) => s.role == 'Nurse').length;

  const shifts = [...new Set(staff.map((s) => s.shift))]
    .sort((a, b) => shiftOrder.indexOf(a) - shiftOrder.indexOf(b));

  return <>
    <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
      Emergency Overview
    </h2>

    <p className="mt-2 flex items-center text-sm text-gray-500">
      <Dot size={20} color="green" className="shrink-0" />
      Live operational status across St. Joseph Medical Center
    </p>

{/* ================= Stat cards ================= */}
    <div className="mt-6 grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">

      {/* Parent: DataCard (2 كروت) */}
      <div className="h-full min-w-0 col-span-1 md:col-span-2 xl:col-span-2">
        <DataCard stats={stats} />
      </div>

      {/* Occupied Beds */}
      <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
            <Activity size={20} />
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-teal-600">
            <TrendingUp size={14} />
            <p>{occupiedPercent}</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm text-gray-500">Occupied beds</p>

          <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
            <p className="text-3xl font-semibold text-slate-900">
              {stats?.occupiedBeds ?? '—'}
            </p>
            <MiniBars ratio={occupiedRatio} on="bg-amber-300" off="bg-amber-100" />
          </div>
        </div>
      </div>

      {/* Critical Patients */}
      <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
            <Heart size={20} />
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-teal-600">
            <TrendingUp size={14} />
            <p>{stats?.newAdmissions ?? 0} new</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm text-gray-500">Critical patients</p>

          <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
            <p className="text-3xl font-semibold text-slate-900">
              {stats?.criticalPatients ?? '—'}
            </p>
            <MiniBars ratio={criticalRatio} on="bg-red-300" off="bg-red-100" />
          </div>
        </div>
      </div>

      {/* Reserved & Maintenance */}
      <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:col-span-2 xl:col-span-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Wrench size={20} />
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-teal-600">
            <TrendingUp size={14} />
            <p>{otherPercent}</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm text-gray-500">Reserved & Maintenance</p>

          <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
            <p className="text-3xl font-semibold text-slate-900">
              {stats?.otherBeds ?? '—'}
            </p>
            <MiniBars ratio={otherRatio} on="bg-slate-300" off="bg-slate-100" />
          </div>
        </div>
      </div>

    </div>

    {/* ================= Alerts + Occupancy ================= */}
    <div className="mt-5 grid w-full grid-cols-1 gap-5 xl:grid-cols-5">

      {/* Emergency alerts (60%) */}
      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white shadow-sm xl:col-span-3">

        <div className="flex flex-wrap items-start justify-between gap-3 p-4 pb-4 sm:p-6 sm:pb-5">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 sm:text-xl">Emergency alerts</h3>
            <p className="mt-1 text-sm text-gray-500">Patients requiring immediate attention</p>
          </div>
          <span className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-500">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            {alerts.length} active
          </span>
        </div>

        {/* أول 3 مرضى بس */}
        {alerts.slice(0, 3).map((p) => {
          let level = levels[p.priority];
          return (
            <div
              key={p.patientName}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-gray-100 px-4 py-4 sm:px-6 lg:flex-nowrap"
            >
              <div className={`flex h-14 w-20 shrink-0 flex-col items-center justify-center rounded-lg text-white 2xl:w-24 ${level.box}`}>
                <span className="text-base font-bold leading-none">{level.code}</span>
                <span className="mt-1 text-[10px] font-semibold tracking-wider">{level.tag}</span>
              </div>

              <div className="min-w-0 flex-1 lg:w-40 lg:flex-none 2xl:w-48">
                <p className="truncate font-semibold text-slate-900">{p.patientName}</p>
                <p className="truncate text-xs text-gray-400">
                  {p.department} · {p.age} yrs · {p.gender}
                </p>
              </div>

              <ChevronRight size={18} className="shrink-0 text-gray-500 lg:order-last" />

              {/* على الموبايل سطر تاني، وعلى lg بيبقى جزء من نفس الصف */}
              <div className="flex w-full items-center justify-between gap-4 lg:contents">
                <div className="min-w-0 lg:flex-1">
                  <p className="text-xs text-gray-400">Condition</p>
                  <p className="truncate text-sm font-semibold text-slate-800">{p.condition}</p>
                </div>

                <div className="shrink-0 lg:w-24 2xl:w-28">
                  <p className="text-xs text-gray-400">Arrived</p>
                  <p className={`flex items-center gap-1 text-sm font-semibold ${level.time}`}>
                    <Clock size={14} />
                    {formatTime(p.arrivalTime)}
                  </p>
                </div>
              </div>
            </div>
          )
        })}

        {/* لينك صفحة كل الحالات */}
        <Link
          to="/cases"
          className="flex items-center justify-center gap-1 border-t border-gray-100 py-4 text-sm font-semibold text-teal-700 hover:text-teal-800"
        >
          View all emergency cases
          <ChevronRight size={16} />
        </Link>
      </section>

      {/* Bed occupancy (40%) */}
      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 xl:col-span-2">

        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 sm:text-xl">Bed occupancy</h3>
            <p className="mt-1 text-sm text-gray-500">Live capacity by department</p>
          </div>
          <span className="text-gray-400">···</span>
        </div>

        <div className="mt-6 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8">

          {/* Donut */}
          <div className="relative h-44 w-44 shrink-0">
            <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
              {segments.map((s) => {
                const len = (s.value / segmentsTotal) * circumference;
                const circle = (
                  <circle
                    key={s.label}
                    cx="90" cy="90" r={radius}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="14"
                    strokeDasharray={`${len} ${circumference - len}`}
                    strokeDashoffset={-donutOffset}
                  />
                );
                donutOffset += len;
                return circle;
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900">{occupiedPercent || '—'}</span>
              <span className="text-xs text-gray-400">occupied</span>
            </div>
          </div>

          {/* Legend */}
          <ul className="space-y-3 text-sm">
            {segments.map((s) => (
              <li key={s.label} className="flex items-center gap-2 text-gray-500">
                <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: s.color }} />
                <span className="w-32">{s.label}</span>
                <span className="font-semibold text-slate-900">{s.value}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Departments */}
        <div className="mt-8 space-y-4">
          {Object.entries(departments).map(([name, d]) => {
            const pct = Math.round((d.used / d.total) * 100);
            return (
              <div key={name} className="flex items-center gap-2 text-xs sm:gap-3">
                <span className="w-20 shrink-0 truncate font-semibold text-slate-900 sm:w-24">{name}</span>
                <span className="w-12 shrink-0 text-gray-400 sm:w-14">{d.used} / {d.total}</span>
                <div className="h-2 min-w-0 flex-1 rounded-full bg-gray-100">
                  <div
                    className={`h-2 rounded-full ${pct >= 85 ? 'bg-red-500' : 'bg-teal-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-9 shrink-0 text-right font-semibold text-slate-900 sm:w-10">{pct}%</span>
              </div>
            )
          })}
        </div>
      </section>

    </div>

    {/* ================= Patient arrivals + Current shift ================= */}
    <div className="mt-5 grid w-full grid-cols-1 gap-5 xl:grid-cols-5">

      {/* Patient arrivals (60%) */}
      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 xl:col-span-3">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 sm:text-xl">Patient arrivals</h3>
            <p className="mt-1 text-sm text-gray-500">
              Patients arriving per hour · {chartPatients.length} total
            </p>
          </div>

          <div className="relative w-full sm:w-auto">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-4 pr-10 text-sm text-slate-700 outline-none sm:w-auto"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p == 'All' ? 'All priorities' : p}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          {/* Y labels */}
          <div className="flex h-48 w-8 shrink-0 flex-col justify-between text-[11px] text-gray-400 sm:h-60">
            {yTicks.map((t) => <span key={t}>{t}</span>)}
          </div>

          {/* Chart */}
          <div className="relative h-48 min-w-0 flex-1 sm:h-60">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="arrivalsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
                </linearGradient>
              </defs>

              {yTicks.map((t) => (
                <line
                  key={t}
                  x1="0" x2={W} y1={yOf(t)} y2={yOf(t)}
                  stroke="#e5e7eb"
                  vectorEffect="non-scaling-stroke"
                />
              ))}

              {hasChart && (
                <>
                  <path d={areaPath} fill="url(#arrivalsFill)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#14b8a6"
                    strokeWidth="3"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              )}
            </svg>
          </div>
        </div>

        {/* X labels (على الموبايل بيظهر كل label تاني) */}
        <div className="relative ml-10 mt-2 h-4 text-[11px] text-gray-400">
          {hours.map((h, i) => i % labelStep == 0 && (
            <span
              key={h}
              className={`absolute -translate-x-1/2 whitespace-nowrap ${i % 2 == 1 ? 'hidden sm:block' : ''}`}
              style={{ left: `${(i / (hours.length - 1)) * 100}%` }}
            >
              {formatHour(h)}
            </span>
          ))}
        </div>
      </section>

      {/* Current shift (40%) */}
      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 xl:col-span-2">

        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 sm:text-xl">Current shift</h3>
            <p className="mt-1 text-sm text-gray-500">Clinical team on duty</p>
          </div>
          <Link to="/staff" className="shrink-0 text-sm font-semibold text-teal-700 hover:text-teal-800">
            View all
          </Link>
        </div>

        {/* Numbers */}
        <div className="mt-6 grid grid-cols-3 divide-x divide-gray-200 rounded-xl border border-gray-200 py-5 text-center sm:py-6">
          <div>
            <p className="text-xl font-bold text-slate-900 sm:text-2xl">{onShift.length}</p>
            <p className="mt-2 text-xs text-gray-400">On duty</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900 sm:text-2xl">{doctors}</p>
            <p className="mt-2 text-xs text-gray-400">Doctors</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900 sm:text-2xl">{nurses}</p>
            <p className="mt-2 text-xs text-gray-400">Nurses</p>
          </div>
        </div>

        {/* Avatars */}
        <div className="mt-6 flex -space-x-2 pl-1">
          {onShift.slice(0, 5).map((s, i) => (
            <div
              key={s.name}
              title={s.name}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-white ${avatarColors[i % avatarColors.length]}`}
            >
              {getInitials(s.name)}
            </div>
          ))}
          {onShift.length > 5 && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-slate-600 ring-2 ring-white">
              +{onShift.length - 5}
            </div>
          )}
        </div>

        {/* On duty by shift */}
        <div className="mt-6 rounded-xl bg-teal-50/60 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
              <Clock size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500">On duty by shift</p>
              <p className="truncate text-sm font-bold text-slate-900">{onShift.length} team members</p>
            </div>
          </div>

          <div className="mt-4 flex gap-2 sm:gap-3">
            {shifts.map((shift) => (
              <div key={shift} className="min-w-0 flex-1 rounded-lg bg-teal-100/70 py-2 text-center">
                <p className="text-lg font-bold text-teal-800">
                  {onShift.filter((s) => s.shift == shift).length}
                </p>
                <p className="truncate text-xs text-teal-700">{shift}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  </>
}