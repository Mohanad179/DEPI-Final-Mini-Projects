import axios from "axios";
import { Activity, Clock, Dot, TrendingUp } from "lucide-react";
import { useState, useEffect } from "react";
import DataCard from "../DataCard/DataCard";
import MiniBars from "../MiniBars/MiniBars";
// import BedCard from "./BedCard";

export default function BedManagementSection() {
  const ratio = (a, b) => (b ? a / b : 0);

  const [stats, setStats] = useState(null);
  const [beds, setBeds] = useState([]);
  // const [floor, setFloor] = useState(3);
  // const [department, setDepartment] = useState("All");
  // const [status, setStatus] = useState("All");

  const total = stats?.totalHospitalBeds;
  const occupiedRatio = ratio(stats?.occupiedBeds, total);
  const otherRatio = ratio(stats?.otherBeds, total);

  const occupiedPercent = stats ? (occupiedRatio * 100).toFixed(1) + "%" : "";
  const otherPercent = stats ? (otherRatio * 100).toFixed(1) + "%" : "";


  async function getStats() {
    try {
      let response = await axios.get(
        "https://6b09df9f6a4ecd58b00804b5.mockapi.io/statistics",
      );
      setStats(response.data[0]);
    } catch (error) {
      console.log(error);
    }
  }

  async function getBeds() {
    try {
      let response = await axios.get(
        "https://6b09d76f6a4ecd58b007fde5.mockapi.io/beds",
      );
      setBeds(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getStats();
    getBeds();
  }, []);

  return (
    <>
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        Bed Management
      </h2>

      <p className="mt-2 flex items-center text-sm text-gray-500">
        <Dot size={20} color="green" className="shrink-0" />
        The right bed. The right care. Real-time capacity at a glance
      </p>

      {/* stats card  */}

      {/* main content grid  */}
      <div className="mt-6 grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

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
              <MiniBars ratio={otherRatio} on="bg-teal-300" off="bg-teal-100" />
            </div>
          </div>
        </div>

      </div>
      {/* main content grid ending  */}
    </>
  );
}
