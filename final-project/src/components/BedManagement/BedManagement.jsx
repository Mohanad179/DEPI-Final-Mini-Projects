import axios from "axios";
import {
  Activity,
  Clock,
  Dot,
  Plus,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import { useState, useEffect } from "react";
import DataCard from "../DataCard/DataCard";
import MiniBars from "../MiniBars/MiniBars";
import BedCard, { styles } from "./BedCard";
import { BEDS_URL, STATS_URL } from "../../data/API";
import BedModal from "./BedModal";

const DEPARTMENTS = ["ICU", "Emergency", "General"];
const STATUSES = ["Available", "Occupied", "Reserved", "Maintenance"];

export default function BedManagementSection() {
  const ratio = (a, b) => (b ? a / b : 0);

  const [stats, setStats] = useState(null);
  const [beds, setBeds] = useState([]);
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");
  const [selectedBed, setselectedBed] = useState(null);

  const total = stats?.totalHospitalBeds;
  const occupiedRatio = ratio(stats?.occupiedBeds, total);
  const otherRatio = ratio(stats?.otherBeds, total);

  const occupiedPercent = stats ? (occupiedRatio * 100).toFixed(1) + "%" : "";
  const otherPercent = stats ? (otherRatio * 100).toFixed(1) + "%" : "";

  async function getStats() {
    try {
      let response = await axios.get(STATS_URL);
      setStats(response.data[0]);
    } catch (error) {
      console.log(error);
    }
  }

  async function getBeds() {
    try {
      let response = await axios.get(BEDS_URL);
      setBeds(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getStats();
    getBeds();
  }, []);

  // first bed in a room = A, second = B
  const count = {};
  const lettered = beds.map((bed) => {
    count[bed.roomNumber] = (count[bed.roomNumber] || 0) + 1;
    return { ...bed, letter: count[bed.roomNumber] === 1 ? "A" : "B" };
  });

  const filteredBeds = lettered.filter(
    (b) =>
      (department === "All" || b.department === department) &&
      (status === "All" || b.status === status),
  );

  return (
    <>
      <div className="min-h-screen">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Bed Management
            </h2>
            <p className="mt-2 flex items-center text-sm text-gray-500">
              <Dot size={20} color="green" className="shrink-0" />
              Live capacity and room allocation across all departments
            </p>
          </div>
          <button
            type="button"
            className="flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#087f70] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#06695d] active:scale-95"
          >
            <Plus size={16} strokeWidth={2.5} />
            Add Reservation
          </button>
        </div>

        {/* stats cards */}
        <div className="mt-6 grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="col-span-1 h-full min-w-0 md:col-span-2 xl:col-span-2">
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
                  {stats?.occupiedBeds ?? "—"}
                </p>
                <MiniBars
                  ratio={occupiedRatio}
                  on="bg-amber-300"
                  off="bg-amber-100"
                />
              </div>
            </div>
          </div>

          {/* Preparing & reserved */}
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Clock size={20} />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-teal-600">
                <TrendingUp size={14} />
                <p>{otherPercent}</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-sm text-gray-500">Preparing & reserved</p>
              <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                <p className="text-3xl font-semibold text-slate-900">
                  {stats?.otherBeds ?? "—"}
                </p>
                <MiniBars
                  ratio={otherRatio}
                  on="bg-teal-300"
                  off="bg-teal-100"
                />
              </div>
            </div>
          </div>
        </div>

        {/* filters */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <SlidersHorizontal size={16} />
              Filters
            </span>

            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="cursor-pointer h-10 rounded-lg border border-gray-200 px-3 text-xs"
            >
              <option value="All">All departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="cursor-pointer h-10 rounded-lg border border-gray-200 px-3 text-xs"
            >
              <option value="All">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>

            <button
              onClick={() => {
                setDepartment("All");
                setStatus("All");
              }}
              className="cursor-pointer text-xs font-medium text-teal-700 hover:underline"
            >
              Reset filters
            </button>
          </div>

          <ul className="flex flex-wrap items-center gap-4 text-[11px] text-gray-500">
            {STATUSES.map((s) => (
              <li key={s} className="flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${styles[s].dot}`} />
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* beds grid */}
        <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">All Beds</h3>
            <p className="text-xs text-gray-500">
              Showing {filteredBeds.length} of {beds.length} beds
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
            {filteredBeds.map((bed) => (
              <BedCard
                key={bed.bedNumber}
                bed={bed}
                onClick={() => {
                  setselectedBed(bed);
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {selectedBed && (
        <BedModal
          bed={selectedBed}
          onClose={() => {
            setselectedBed(null);
          }}
        />
      )}
    </>
  );
}
