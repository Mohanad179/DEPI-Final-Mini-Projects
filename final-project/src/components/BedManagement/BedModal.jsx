import { useEffect, useState } from "react";
import axios from "axios";
import { BedDouble, X } from "lucide-react";
import PatientDetails from "../PatientDetails/PatientDetails";
import { PATIENTS_URL, STAFF_URL } from "../../data/API";
import { styles } from "./bedStyles";
import { useForm } from "react-hook-form";

function normalize(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export default function BedModal({
  bed,
  onClose,
  onDelete,
  onUpdateStatus,
  onAssign,
}) {
  const [patientRecord, setPatientRecord] = useState(null);
  const [isLoadingRecord, setIsLoadingRecord] = useState(false);
  const [isDeletingPatient, setIsDeletingPatient] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [doctorsError, setDoctorsError] = useState("");
  const [mode, setMode] = useState(null); // "Occupied" | "Reserved" | null
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      patientName: "",
      age: "",
      gender: "Male",
      condition: "",
      priority: "Medium",
      assignedDoctor: "",
    },
  });

  async function onSubmit(values) {
    const ok = await onAssign(bed, mode, values);
    if (ok) {
      reset();
      setMode(null);
    }
  }

  function cancelForm() {
    reset();
    setMode(null);
  }
  const s = styles[bed.status] ?? styles.Maintenance;
  const initials = bed.patientName
    ?.split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  useEffect(() => {
    if (!mode) return;
    axios
      .get(STAFF_URL)
      .then(({ data }) =>
        setDoctors(
          data.filter(
            (s) =>
              s.role === "Doctor" &&
              normalize(s.department) === normalize(bed.department),
          ),
        ),
      )
      .catch(() => {
        setDoctors([]);
        setDoctorsError("Failed to load doctors");
      })
      .finally(() => setDoctorsLoading(false));
  }, [mode, bed.department]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  async function findPatientRecord() {
    const response = await axios.get(PATIENTS_URL);
    const patients = Array.isArray(response.data) ? response.data : [];
    const bedRecords = patients.filter(
      (patient) => String(patient.bedNumber) === String(bed.bedNumber),
    );

    return (
      patients.find(
        (patient) => String(patient.id) === String(bed.patientId),
      ) ??
      bedRecords.find(
        (patient) =>
          bed.patientName &&
          normalize(patient.patientName) === normalize(bed.patientName),
      ) ??
      bedRecords.find((patient) => patient.status !== "Discharged") ??
      bedRecords[0] ??
      patients.find(
        (patient) =>
          bed.patientName &&
          normalize(patient.patientName) === normalize(bed.patientName),
      )
    );
  }

  async function viewPatientRecord() {
    setIsLoadingRecord(true);
    setRecordError("");

    try {
      const record = await findPatientRecord();
      if (!record) {
        setRecordError(`No record found for ${bed.patientName}`);
        return;
      }
      setPatientRecord(record);
    } catch (error) {
      console.error("Failed to fetch patient record:", error);
      setRecordError("Failed to load patient record");
    } finally {
      setIsLoadingRecord(false);
    }
  }

  async function handleDeletePatient() {
    if (!window.confirm("Are you sure you want to delete this patient?")) {
      return;
    }

    setIsDeletingPatient(true);
    try {
      const record = patientRecord ?? (await findPatientRecord());
      if (!record) {
        setRecordError(`No record found for ${bed.patientName}`);
        return;
      }
      await onDelete(record.id, bed.bedNumber);
    } catch (error) {
      console.error("Failed to find patient record for deletion:", error);
      setRecordError("Failed to load patient record");
    } finally {
      setIsDeletingPatient(false);
    }
  }

  async function handleUpdateStatus(id, newStatus) {
    await onUpdateStatus(id, newStatus, patientRecord?.bedNumber);
  }
  return (
    <>
      <div
        onClick={onClose}
        className="bed-modal-backdrop fixed inset-0 z-50 flex justify-end bg-black/40"
      >
        <aside
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={`Bed ${bed.bedNumber} management`}
          className="bed-modal-panel flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-6 shadow-xl"
        >
          {/* header */}
          <div className="flex items-start justify-between border-b border-gray-200 pb-5">
            <div>
              <span
                className={`rounded-md px-2 py-1 text-[11px] font-medium ${s.badge}`}
              >
                {bed.status}
              </span>
              <h3 className="mt-3 text-2xl font-semibold text-slate-900">
                Room {bed.roomNumber} · Bed {bed.letter}
              </h3>
              <p className="mt-1 text-sm text-gray-500">{bed.department}</p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close bed details"
              className="cursor-pointer rounded-lg border border-gray-200 p-2 text-slate-700 transition-colors duration-150 ease-out hover:bg-gray-50"
            >
              <X size={18} />
            </button>
          </div>

          {/* bed id */}
          <div className="mt-6 flex items-center gap-4 rounded-2xl bg-teal-50 p-5 text-teal-700">
            <BedDouble size={36} />
            <div>
              <p className="text-[10px] uppercase tracking-wide text-gray-500">
                Bed ID
              </p>
              <p className="text-xl font-semibold text-slate-900">
                {bed.bedNumber}
              </p>
            </div>
          </div>

          {/* patient */}
          <p className="mt-6 text-xs uppercase tracking-wide text-gray-500">
            Current patient
          </p>
          {bed.patientName ? (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-gray-200 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-xs font-semibold text-red-600">
                {initials}
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {bed.patientName}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-gray-500">No patient assigned</p>
          )}

          {bed.patientName && (
            <>
              <div className="mt-auto flex gap-3">
                <button
                  onClick={viewPatientRecord}
                  disabled={isLoadingRecord}
                  className="flex-1 cursor-pointer rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-teal-800 disabled:cursor-wait disabled:opacity-70"
                >
                  {isLoadingRecord ? "Loading record..." : "View Patient Record"}
                </button>
                <button
                  onClick={handleDeletePatient}
                  disabled={isDeletingPatient}
                  className="flex-1 cursor-pointer rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-600 transition-colors duration-150 ease-out hover:bg-red-50 disabled:cursor-wait disabled:opacity-70"
                >
                  {isDeletingPatient ? "Deleting..." : "Delete Patient"}
                </button>
              </div>
              {recordError && (
                <p
                  role="alert"
                  className="mt-2 text-center text-sm text-red-600"
                >
                  {recordError}
                </p>
              )}
            </>
          )}

          {bed.status === "Available" && !mode && (
            <div className="mt-auto flex gap-3">
              <button
                onClick={() => {
                  setDoctorsLoading(true);
                  setDoctorsError("");
                  setMode("Occupied");
                }}
                className="flex-1 cursor-pointer rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-teal-800"
              >
                Assign Patient
              </button>
              <button
                onClick={() => {
                  setDoctorsLoading(true);
                  setDoctorsError("");
                  setMode("Reserved");
                }}
                className="flex-1 cursor-pointer rounded-xl border border-teal-700 py-3 text-sm font-semibold text-teal-700 transition-colors duration-150 ease-out hover:bg-teal-50"
              >
                Reserve
              </button>
            </div>
          )}

          {bed.status === "Available" && mode && (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-4 flex flex-col gap-3"
            >
              <div>
                <input
                  placeholder="Patient name"
                  className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  {...register("patientName", {
                    required: "Name is required",
                    validate: (v) => v.trim() !== "" || "Name is required",
                  })}
                />
                {errors.patientName && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.patientName.message}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="number"
                  placeholder="Age"
                  className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  {...register("age", {
                    required: "Age is required",
                    min: { value: 0, message: "Invalid age" },
                    max: { value: 120, message: "Invalid age" },
                    validate: (value) =>
                      Number.isInteger(Number(value)) ||
                      "Age must be a whole number",
                  })}
                />
                {errors.age && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.age.message}
                  </p>
                )}
              </div>

              <select
                className="rounded-lg border border-gray-200 p-2 text-sm"
                {...register("gender")}
              >
                <option>Male</option>
                <option>Female</option>
              </select>

              <div>
                <input
                  placeholder="Condition"
                  className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  {...register("condition", {
                    required: "Condition is required",
                    validate: (value) =>
                      value.trim() !== "" || "Condition is required",
                  })}
                />
                {errors.condition && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.condition.message}
                  </p>
                )}
              </div>

              <select
                className="rounded-lg border border-gray-200 p-2 text-sm"
                {...register("priority")}
              >
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>

              <div>
                <select
                  className="w-full rounded-lg border border-gray-200 p-2 text-sm"
                  {...register("assignedDoctor", {
                    required: "Doctor is required",
                  })}
                >
                  <option value="">
                    {doctorsLoading
                      ? "Loading doctors..."
                      : doctorsError
                        ? "Unable to load doctors"
                        : doctors.length
                          ? "Select doctor"
                          : "No doctors in this department"}
                  </option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {errors.assignedDoctor && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.assignedDoctor.message}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={cancelForm}
                  className="flex-1 cursor-pointer rounded-xl border border-gray-200 py-3 text-sm transition-colors duration-150 ease-out hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 cursor-pointer rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting
                    ? "Saving..."
                    : mode === "Occupied"
                      ? "Assign Patient"
                      : "Reserve Bed"}
                </button>
              </div>
            </form>
          )}
        </aside>
      </div>
      <PatientDetails
        patient={patientRecord}
        onClose={() => setPatientRecord(null)}
        onUpdateStatus={handleUpdateStatus}
        showDelete={false}
      />
    </>
  );
}
