import { useState } from "react";
import axios from "axios";
import { BedDouble, X } from "lucide-react";
import PatientDetails from "../PatientDetails/PatientDetails";
import { PATIENTS_URL } from "../../data/API";
import { styles } from "./BedCard";

function normalize(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export default function BedModal({ bed, onClose, onDelete,onUpdateStatus}) {
  const [patientRecord, setPatientRecord] = useState(null);
  const [isLoadingRecord, setIsLoadingRecord] = useState(false);
  const [recordError, setRecordError] = useState("");
  const s = styles[bed.status] ?? styles.Maintenance;
  const initials = bed.patientName
    ?.split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  async function viewPatientRecord() {
    setIsLoadingRecord(true);
    setRecordError("");

    try {
      const response = await axios.get(PATIENTS_URL);
      const record = response.data.find(
        (patient) =>
          patient.bedNumber === bed.bedNumber ||
          normalize(patient.patientName) === normalize(bed.patientName)
      );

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
  async function handleDeletePatient(id) {
    await onDelete(id, patientRecord?.bedNumber);
  }

  async function handleUpdateStatus(id, newStatus) {
    await onUpdateStatus( id, newStatus, patientRecord?.bedNumber);
  }
  return (
    <>
      <div
        onClick={onClose}
        className="bed-modal-backdrop fixed inset-0 z-50 flex justify-end bg-black/40"
      >
        <aside
          onClick={(e) => e.stopPropagation()}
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
              className="cursor-pointer rounded-lg border border-gray-200 p-2 text-slate-700 hover:bg-gray-50"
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
              <button
                onClick={viewPatientRecord}
                disabled={isLoadingRecord}
                className="mt-auto rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-wait disabled:opacity-70"
              >
                {isLoadingRecord ? "Loading record..." : "View Patient Record"}
              </button>
              {recordError && (
                <p role="alert" className="mt-2 text-center text-sm text-red-600">
                  {recordError}
                </p>
              )}
            </>
          )}
        </aside>
      </div>
      <PatientDetails
        patient={patientRecord}
        onClose={() => setPatientRecord(null)}
        onDelete={handleDeletePatient}
        onUpdateStatus={handleUpdateStatus}
      />
    </>
  );
}