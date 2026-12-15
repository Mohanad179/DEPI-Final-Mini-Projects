import { useEffect, useState } from "react";
import axios from "axios";
import {
  Activity,
  AlertCircle,
  BedDouble,
  Clock,
  Dot,
  Heart,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import MiniBars from "../MiniBars/MiniBars";
import { BEDS_URL, PATIENTS_URL, STATS_URL } from "../../data/API";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const DEPARTMENTS = ["ICU", "Emergency", "General"];
const PRIORITIES = ["Critical", "High", "Medium", "Low"];
const STATUSES = [
  { label: "In Treatment", barClass: "bg-blue-500" },
  { label: "Waiting", barClass: "bg-amber-500" },
  { label: "Observation", barClass: "bg-purple-500" },
  { label: "Discharged", barClass: "bg-emerald-500" },
];
const TARGET_MINUTES = 15;

const ratio = (a, b) => (b ? a / b : 0);

function parseMinutes(value) {
  if (!value) return 0;
  const text = String(value);
  const minsMatch = text.match(/(\d+(?:\.\d+)?)\s*m/i);
  const secsMatch = text.match(/(\d+(?:\.\d+)?)\s*s/i);
  const mins = minsMatch ? Number(minsMatch[1]) : 0;
  const secs = secsMatch ? Number(secsMatch[1]) : 0;
  if (minsMatch || secsMatch) return mins + secs / 60;
  const numeric = Number.parseFloat(text);
  return Number.isNaN(numeric) ? 0 : numeric;
}

export default function AnalyticsSection() {
  const [stats, setStats] = useState(null);
  const [beds, setBeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState("");

  async function getStats() {
    return await axios
      .get(STATS_URL)
      .then((response) => {
        const list = Array.isArray(response.data) ? response.data : [];
        setStats(list[0] || null);
        setError("");
        return response;
      })
      .catch((err) => {
        console.error("Failed to load analytics statistics:", err);
        setError("Failed to load analytics statistics");
        return err;
      });
  }

  async function getBeds() {
    return await axios
      .get(BEDS_URL)
      .then((response) => {
        setBeds(Array.isArray(response.data) ? response.data : []);
        return response;
      })
      .catch((err) => {
        console.error("Failed to load analytics beds:", err);
        setError("Failed to load some analytics data");
        return err;
      });
  }

  async function getPatients() {
    return await axios
      .get(PATIENTS_URL)
      .then((response) => {
        setPatients(Array.isArray(response.data) ? response.data : []);
        return response;
      })
      .catch((err) => {
        console.error("Failed to load analytics patients:", err);
        setError("Failed to load some analytics data");
        return err;
      });
  }

  useEffect(() => {
    getStats();
    getBeds();
    getPatients();
  }, []);

  const occupancyPct = stats?.totalHospitalBeds
    ? (stats.occupiedBeds / stats.totalHospitalBeds) * 100
    : 0;
  const availabilityPct = stats?.totalHospitalBeds
    ? (stats.availableBeds / stats.totalHospitalBeds) * 100
    : 0;

  const responseMinutes = parseMinutes(stats?.avgResponseTime);
  const responseBarPct = Math.min(100, (responseMinutes / TARGET_MINUTES) * 100);
  const dischargedCount = patients.filter(
    (item) => item.status === "Discharged"
  ).length;

  const barChartData = {
    labels: DEPARTMENTS,
    datasets: [
      {
        label: "Available",
        data: DEPARTMENTS.map(
          (dept) =>
            beds.filter(
              (item) => item.department === dept && item.status === "Available"
            ).length
        ),
        backgroundColor: "#10b981",
        borderRadius: 6,
      },
      {
        label: "Occupied",
        data: DEPARTMENTS.map(
          (dept) =>
            beds.filter(
              (item) => item.department === dept && item.status === "Occupied"
            ).length
        ),
        backgroundColor: "#ef4444",
        borderRadius: 6,
      },
      {
        label: "Reserved & Maintenance",
        data: DEPARTMENTS.map(
          (dept) =>
            beds.filter(
              (item) =>
                item.department === dept &&
                (item.status === "Reserved" || item.status === "Maintenance")
            ).length
        ),
        backgroundColor: "#94a3b8",
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels: PRIORITIES,
    datasets: [
      {
        data: PRIORITIES.map(
          (level) => patients.filter((item) => item.priority === level).length
        ),
        backgroundColor: ["#ef4444", "#f97316", "#18a6a0", "#94a3b8"],
        borderWidth: 2,
      },
    ],
  };

  const summaryItems = [
    {
      label: "Patients Discharged",
      value: dischargedCount,
      icon: UserCheck,
      iconWrap: "bg-blue-50 text-blue-600",
    },
    {
      label: "New Admissions",
      value: stats ? stats.newAdmissions : 0,
      icon: UserPlus,
      iconWrap: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "New Beds Today",
      value: stats ? stats.newBedsToday : 0,
      icon: BedDouble,
      iconWrap: "bg-amber-50 text-amber-600",
    },
    {
      label: "Critical Patients",
      value: stats ? stats.criticalPatients : 0,
      icon: Heart,
      iconWrap: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen">
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        Analytics & Reports
      </h2>

      <p className="mt-2 flex items-center text-sm text-gray-500">
        <Dot size={20} color="green" className="shrink-0" />
        Operational performance and emergency care insights
        {stats?.date ? ` · ${stats.date}` : ""}
      </p>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-red-200 bg-white p-5 text-sm font-medium text-red-600 shadow-sm">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {stats && (
        <div className="mt-6 grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Activity size={23} />
              </div>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                Occupancy
              </span>
            </div>
            <p className="mt-5 text-sm text-gray-500">Occupancy Rate</p>
            <div className="mt-2 flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-800">
                {occupancyPct.toFixed(1)}%
              </h2>
              <MiniBars
                ratio={ratio(stats.occupiedBeds, stats.totalHospitalBeds)}
                on="bg-amber-300"
                off="bg-amber-100"
              />
            </div>
            <p className="mt-3 text-xs text-gray-400">
              {stats.occupiedBeds} of {stats.totalHospitalBeds} beds occupied
            </p>
          </div>

          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <BedDouble size={23} />
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                {availabilityPct.toFixed(1)}% Free
              </span>
            </div>
            <p className="mt-5 text-sm text-gray-500">Available Beds</p>
            <div className="mt-2 flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-800">
                {stats.availableBeds}
              </h2>
              <MiniBars
                ratio={ratio(stats.availableBeds, stats.totalHospitalBeds)}
                on="bg-teal-300"
                off="bg-teal-100"
              />
            </div>
            <p className="mt-3 text-xs text-gray-400">
              +{stats.newBedsToday} new beds today
            </p>
          </div>

          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <Heart size={23} />
              </div>
              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                Critical
              </span>
            </div>
            <p className="mt-5 text-sm text-gray-500">Critical Patients</p>
            <div className="mt-2 flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-800">
                {stats.criticalPatients}
              </h2>
              <MiniBars
                ratio={ratio(stats.criticalPatients, stats.occupiedBeds)}
                on="bg-red-300"
                off="bg-red-100"
              />
            </div>
            <p className="mt-3 text-xs text-gray-400">
              {stats.newAdmissions} new admissions
            </p>
          </div>

          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Clock size={23} />
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                Response
              </span>
            </div>
            <p className="mt-5 text-sm text-gray-500">Avg. Response Time</p>
            <div className="mt-2 flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-800">
                {stats.avgResponseTime}
              </h2>
              <MiniBars
                ratio={ratio(stats.otherBeds, stats.totalHospitalBeds)}
                on="bg-blue-300"
                off="bg-blue-100"
              />
            </div>
            <p className="mt-3 text-xs text-gray-400">
              {stats.otherBeds} reserved or under maintenance
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900">
              Department Bed Capacity
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Monitored rooms breakdown ({beds.length} beds)
            </p>
          </div>

          <div className="h-72 w-full">
            <Bar
              data={barChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top",
                    labels: {
                      usePointStyle: true,
                      pointStyle: "circle",
                    },
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      precision: 0,
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900">
              Emergency Cases Breakdown
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Triage priority and status distribution ({patients.length} cases)
            </p>
          </div>

          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
            <div className="mx-auto w-44">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: {
                        usePointStyle: true,
                        pointStyle: "circle",
                        padding: 12,
                        font: { size: 11 },
                      },
                    },
                  },
                }}
              />
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-800">
                Cases by Status
              </h4>
              {STATUSES.map(({ label, barClass }) => {
                const count = patients.filter(
                  (item) => item.status === label
                ).length;
                const pct = patients.length
                  ? (count / patients.length) * 100
                  : 0;

                return (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-medium text-slate-800">
                        {count} ({pct.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full ${barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Response Time Performance
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Average triage to physician evaluation vs 15-minute target
            </p>
          </div>
          <span className="text-xs font-medium text-gray-500">
            Target: {TARGET_MINUTES} min
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-4">
            <span className="w-32 shrink-0 text-sm font-medium text-slate-700">
              Hospital Average
            </span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal transition-all"
                style={{ width: `${responseBarPct}%` }}
              />
            </div>
            <span className="w-20 shrink-0 text-right text-sm font-semibold text-slate-900">
              {stats ? stats.avgResponseTime : "--"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Today&apos;s Summary
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            {stats?.date ? `Snapshot for ${stats.date}` : "Operational totals"}
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {summaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-4 rounded-xl border border-gray-100 bg-slate-50/50 p-4"
              >
                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${item.iconWrap}`}
                >
                  <Icon size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold leading-tight text-slate-900">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
