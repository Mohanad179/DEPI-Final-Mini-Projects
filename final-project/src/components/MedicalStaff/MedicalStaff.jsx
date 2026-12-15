import axios from "axios";
import { useEffect, useState } from "react";
import { AlertCircle, Check, Dot, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { STAFF_URL } from "../../data/API";
import StaffCard from "./StaffCard";
import ShiftScheduleBoard from "./ShiftScheduleBoard";
import StaffModal from "./StaffModal";
import { DEPARTMENTS, ROLES, STATUSES } from "./staffStyles";

export default function MedicalStaffSection() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [department, setDepartment] = useState("All");
  const [role, setRole] = useState("All");
  const [availability, setAvailability] = useState("All");

  const [modal, setModal] = useState({
    open: false,
    mode: "add",
    member: null,
  });

  useEffect(() => {
    let active = true;
    axios
      .get(STAFF_URL)
      .then(({ data }) => {
        if (!active) return;
        setStaff(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load medical staff:", err);
        setError("Failed to load medical staff");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function retryGetStaff() {
    setLoading(true);
    axios
      .get(STAFF_URL)
      .then(({ data }) => {
        setStaff(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        console.error("Failed to load medical staff:", err);
        setError("Failed to load medical staff");
      })
      .finally(() => setLoading(false));
  }

  async function handleSave(values, existingMember) {
    try {
      if (existingMember) {
        if (existingMember.id) {
          const { data } = await axios.put(
            `${STAFF_URL}/${existingMember.id}`,
            { ...existingMember, ...values },
          );
          setStaff((prev) =>
            prev.map((m) => (m.id === existingMember.id ? data : m)),
          );
        } else {
          setStaff((prev) =>
            prev.map((m) =>
              m === existingMember ? { ...existingMember, ...values } : m,
            ),
          );
        }
        toast.success("Staff profile updated");
      } else {
        const { data } = await axios.post(STAFF_URL, values);
        setStaff((prev) => [data, ...prev]);
        toast.success("Staff member added");
      }
      return true;
    } catch (err) {
      console.error("Failed to save staff member:", err);
      toast.error("Failed to save changes");
      return false;
    }
  }

  async function handleDelete(member) {
    if (!member?.id) return;
    try {
      await axios.delete(`${STAFF_URL}/${member.id}`);
      setStaff((prev) => prev.filter((m) => m.id !== member.id));
      toast.success("Staff member removed");
      setModal({ open: false, mode: "add", member: null });
    } catch (err) {
      console.error("Failed to remove staff member:", err);
      toast.error("Failed to remove staff member");
    }
  }

  const filteredStaff = staff.filter((m) => {
    const matchDept = department === "All" || m.department === department;
    const matchRole = role === "All" || m.role === role;
    const matchStatus = availability === "All" || m.status === availability;
    return matchDept && matchRole && matchStatus;
  });

  const onDutyCount = staff.filter((m) => m.status === "On Duty").length;
  const doctorsCount = staff.filter((m) => m.role === "Doctor").length;
  const nursesCount = staff.filter((m) => m.role === "Nurse").length;
  const availableCount = staff.filter((m) => m.status === "Available").length;
  const offDutyCount = staff.filter((m) => m.status === "Off Duty").length;

  const coveragePercent = staff.length
    ? Math.round((onDutyCount / staff.length) * 100)
    : 0;
  const allCovered = DEPARTMENTS.every((d) =>
    staff.some((m) => m.department === d && m.status !== "Off Duty"),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Medical Staff
          </h2>
          <p className="mt-1.5 flex items-center text-sm text-gray-500">
            <Dot size={20} color="green" className="shrink-0" />
            Manage clinical teams, availability, and shift coverage
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModal({ open: true, mode: "add", member: null })}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-teal/90"
        >
          <Plus size={16} />
          Add staff member
        </button>
      </div>

      <div className="flex flex-col gap-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div
            className="flex size-16 shrink-0 items-center justify-center rounded-full p-1"
            style={{
              background: `conic-gradient(#18a6a0 ${coveragePercent}%, #e7edf2 ${coveragePercent}% 100%)`,
            }}
          >
            <div className="flex size-full flex-col items-center justify-center rounded-full bg-white">
              <span className="text-base font-bold leading-none text-slate-900">
                {onDutyCount}
              </span>
              <span className="mt-0.5 text-[9px] text-gray-400">on duty</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Current shift coverage
            </h3>
            <p className="text-xs text-gray-500">Today, 7:00 AM – 7:00 PM</p>
            <span
              className={`mt-2 inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-medium ${
                allCovered
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              <Check size={12} />
              {allCovered
                ? "All departments adequately covered"
                : "Some departments need coverage"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-gray-100 sm:grid-cols-4 lg:min-w-[420px]">
          <div className="px-4 text-center">
            <p className="text-xl font-bold text-slate-900">{doctorsCount}</p>
            <p className="mt-0.5 text-xs text-gray-400">Doctors</p>
          </div>
          <div className="px-4 text-center">
            <p className="text-xl font-bold text-slate-900">{nursesCount}</p>
            <p className="mt-0.5 text-xs text-gray-400">Nurses</p>
          </div>
          <div className="px-4 text-center">
            <p className="text-xl font-bold text-slate-900">{availableCount}</p>
            <p className="mt-0.5 text-xs text-gray-400">Available</p>
          </div>
          <div className="px-4 text-center">
            <p className="text-xl font-bold text-slate-900">{offDutyCount}</p>
            <p className="mt-0.5 text-xs text-gray-400">Off duty</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Clinical team
          </h3>
          <p className="text-xs text-gray-500">
            Staff assigned to the current shift
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            aria-label="Filter by department"
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-teal"
          >
            <option value="All">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            aria-label="Filter by role"
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-teal"
          >
            <option value="All">All roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            aria-label="Filter by availability"
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-teal"
          >
            <option value="All">All availability</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-2xl border border-gray-100 bg-white p-5"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-white p-10 text-center">
          <AlertCircle size={26} className="text-red-500" />
          <p className="text-sm font-medium text-slate-700">{error}</p>
          <button
            type="button"
            onClick={retryGetStaff}
            className="rounded-xl bg-navy px-4 py-2 text-xs font-medium text-white hover:bg-navy/90"
          >
            Retry
          </button>
        </div>
      ) : filteredStaff.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No staff members match the selected filters
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredStaff.map((member, index) => (
            <StaffCard
              key={member.id ?? `${member.name}-${index}`}
              member={member}
              index={index}
              onViewProfile={(selected) =>
                setModal({ open: true, mode: "edit", member: selected })
              }
            />
          ))}
        </div>
      )}

      <ShiftScheduleBoard staffCount={staff.length} />

      {modal.open && (
        <StaffModal
          mode={modal.mode}
          member={modal.member}
          onClose={() => setModal({ open: false, mode: "add", member: null })}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
