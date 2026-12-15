import axios from "axios";
import { Activity, Dot, Plus, SlidersHorizontal, Wrench } from "lucide-react";
import { useState, useEffect } from "react";
import DataCard from "../DataCard/DataCard";
import MiniBars from "../MiniBars/MiniBars";
import BedCard from "./BedCard";
import { styles } from "./bedStyles";
import { BEDS_URL, PATIENTS_URL, STATS_URL } from "../../data/API";
import BedModal from "./BedModal";
import toast from "react-hot-toast";

const DEPARTMENTS = ["ICU", "Emergency", "General"];
const STATUSES = ["Available", "Occupied", "Reserved", "Maintenance"];

export default function BedManagementSection() {
  const ratio = (a, b) => (b ? a / b : 0);

  const [stats, setStats] = useState(null);
  const [beds, setBeds] = useState([]);
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");
  const [selectedBed, setselectedBed] = useState(null);
  const [isBedsLoading, setIsBedsLoading] = useState(true);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [bedError, setBedError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [data, setData] = useState([]);

  async function getStats() {
    try {
      let response = await axios.get(STATS_URL);
      setStats(response.data[0]);
      setData(response.data);
      setStatsError("");
    } catch (error) {
      console.error("Failed to load bed statistics:", error);
      setStatsError("Failed to load bed statistics");
    } finally {
      setIsStatsLoading(false);
    }
  }

  async function getBeds() {
    try {
      let response = await axios.get(BEDS_URL);
      setBeds(response.data);
      setBedError("");
    } catch (error) {
      console.error("Failed to load beds:", error);
      setBedError("Failed to load beds");
    } finally {
      setIsBedsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([axios.get(STATS_URL), axios.get(BEDS_URL)])
      .then(([statsResponse, bedsResponse]) => {
        if (!active) return;
        setStats(statsResponse.data[0]);
        setData(statsResponse.data);
        setBeds(bedsResponse.data);
        setStatsError("");
        setBedError("");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Failed to load bed data:", error);
        setStatsError("Failed to load bed statistics");
        setBedError("Failed to load beds");
      })
      .finally(() => {
        if (!active) return;
        setIsStatsLoading(false);
        setIsBedsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function releaseBed(bedNumber) {
    if (!bedNumber) return false;
    const { data } = await axios.get(BEDS_URL);
    const bed = data.find((item) => item.bedNumber === bedNumber);
    if (bed) {
      await axios.put(`${BEDS_URL}/${bed.id}`, {
        ...bed,
        status: "Available",
        patientName: "",
        patientId: "",
      });
      return true;
    }
    return false;
  }
  async function deletePatient(id, bedNumber) {
    try {
      if (!id) throw new Error("Cannot delete a patient without a patient record ID");
      await axios.delete(`${PATIENTS_URL}/${id}`);
      await releaseBed(bedNumber);
      toast.success("Patient deleted successfully");
      await getBeds();
      await getStats();
      setselectedBed(null);
    } catch (error) {
      console.error("Failed to delete patient:", error);
      toast.error("Failed to delete patient");
    }
  }
  async function updatePatientStatus(id, newStatus, bedNumber) {
    try {
      await axios.put(`${PATIENTS_URL}/${id}`, { status: newStatus });
      if (newStatus === "Discharged") {
        await releaseBed(bedNumber);
      } else if (bedNumber) {
        const { data: latestBeds } = await axios.get(BEDS_URL);
        const bed = latestBeds.find((item) => item.bedNumber === bedNumber);
        if (bed?.status === "Reserved") {
          await axios.patch(`${BEDS_URL}/${bed.id}`, {
            status: "Occupied",
          });
        }
      }
      toast.success("Patient status updated successfully");
      await getBeds();
      await getStats();
      setselectedBed(null);
    } catch (error) {
      console.error("Failed to update patient status:", error);
      toast.error("Failed to update patient status");
    }
  }

  async function assignPatient(bed, status, form) {
    let created;
    try {
      const { data: latestBeds } = await axios.get(BEDS_URL);
      const latestBed = latestBeds.find(
        (item) => String(item.id) === String(bed.id),
      );
      if (!latestBed || latestBed.status !== "Available") {
        toast.error("This bed is no longer available");
        await getBeds();
        setselectedBed(null);
        return false;
      }

      const { data } = await axios.post(PATIENTS_URL, {
        ...form,
        patientName: form.patientName.trim(),
        condition: form.condition.trim(),
        age: Number(form.age),
        department: bed.department,
        bedNumber: bed.bedNumber,
        status,
        arrivalTime: new Date().toISOString(),
      });
      created = data;
      await axios.put(`${BEDS_URL}/${latestBed.id}`, {
        ...latestBed,
        status,
        patientName: form.patientName,
        patientId: data.id,
      });
      toast.success(
        status === "Occupied" ? "Patient assigned" : "Bed reserved",
      );
      await getBeds();
      await getStats();
      setselectedBed(null);
      return true;
    } catch (error) {
      console.error("Failed to assign patient:", error);
      if (created) {
        try {
          await axios.delete(`${PATIENTS_URL}/${created.id}`);
        } catch (rollbackError) {
          console.error("Failed to remove patient after bed update failure:", rollbackError);
          toast.error("The patient record could not be rolled back; check the records.");
        }
      }
      const apiMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to save";
      toast.error(apiMessage);
      return false;
    }
  }

  // first bed in a room = A, second = B, third = C, etc.
  const count = {};
  const lettered = beds.map((bed) => {
    count[bed.roomNumber] = (count[bed.roomNumber] || 0) + 1;
    return {
      ...bed,
      letter: String.fromCharCode(64 + count[bed.roomNumber]),
    };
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
            onClick={() => {
              const availableBed = beds.find(
                (bed) => bed.status === "Available",
              );
              if (availableBed) {
                setselectedBed({
                  ...availableBed,
                  letter:
                    lettered.find((bed) => bed.id === availableBed.id)
                      ?.letter ?? availableBed.bedNumber,
                });
              } else {
                toast.error("No available beds");
              }
            }}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#087f70] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#06695d] active:scale-95"
          >
            <Plus size={16} strokeWidth={2.5} />
            Add Reservation
          </button>
        </div>

        {/* stats cards */}
        <div className="mt-6 grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {statsError && (
            <p role="alert" className="col-span-full text-sm text-red-600">
              {statsError}
            </p>
          )}
          {isStatsLoading && (
            <p className="col-span-full text-sm text-gray-500">
              Loading statistics...
            </p>
          )}
          <div className="col-span-1 h-full min-w-0 md:col-span-2 xl:col-span-2">
            <DataCard stats={stats} />
          </div>

          {/* Occupied Beds */}
          {data.map((item) => (
            <div key={item.id} className="contents">
              {/* Occupied Beds */}
              <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md">
                <div className="flex justify-between items-center">
                  <div className="bg-orange-50 text-orange-600 p-3 rounded-xl">
                    <Activity size={23} />
                  </div>
                  <span className="text-orange-600 bg-orange-50 px-3 py-1 rounded-full text-xs font-semibold">
                    Occupancy
                  </span>
                </div>
                <p className="text-gray-500 text-sm mt-5">Occupied Beds</p>
                <div className="flex justify-between items-center mt-2">
                  <h2 className="text-3xl font-bold text-gray-800">
                    {item.occupiedBeds}
                  </h2>
                  <MiniBars
                    ratio={ratio(item.occupiedBeds, item.totalHospitalBeds)}
                    on="bg-amber-300"
                    off="bg-amber-100"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-3">
                  Currently occupied hospital beds
                </p>
              </div>

              {/* Reserved & Maintenance */}
              <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md">
                <div className="flex justify-between items-center">
                  <div className="bg-gray-100 text-gray-600 p-3 rounded-xl">
                    <Wrench size={23} />
                  </div>
                  <span className="text-gray-600 bg-gray-100 px-3 py-1 rounded-full text-xs font-semibold">
                    Unavailable
                  </span>
                </div>
                <p className="text-gray-500 text-sm mt-5">
                  Reserved & Maintenance
                </p>
                <div className="flex justify-between items-center mt-2">
                  <h2 className="text-3xl font-bold text-gray-800">
                    {item.otherBeds}
                  </h2>
                  <MiniBars
                    ratio={ratio(item.otherBeds, item.totalHospitalBeds)}
                    on="bg-slate-300"
                    off="bg-slate-100"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-3">
                  Reserved or under maintenance
                </p>
              </div>
            </div>
          ))}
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

          {bedError && (
            <p role="alert" className="mb-4 text-sm text-red-600">
              {bedError}
            </p>
          )}
          {isBedsLoading ? (
            <p className="text-sm text-gray-500">Loading beds...</p>
          ) : filteredBeds.length === 0 ? (
            <p className="rounded-xl border border-dashed border-gray-200 py-10 text-center text-sm text-gray-500">
              No beds match the selected filters
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
              {filteredBeds.map((bed) => (
                <BedCard
                  key={bed.id ?? bed.bedNumber}
                  bed={bed}
                  onClick={() => {
                    setselectedBed(bed);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedBed && (
        <BedModal
          key={selectedBed.id ?? selectedBed.bedNumber}
          bed={selectedBed}
          onClose={() => setselectedBed(null)}
          onDelete={deletePatient}
          onUpdateStatus={updatePatientStatus}
          onAssign={assignPatient}
        />
      )}
    </>
  );
}
