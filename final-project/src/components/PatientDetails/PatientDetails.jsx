import {X,CircleDot} from "lucide-react";
import { formatArrival } from "../EmergencyCases/EmergencyCases";


function DetailCard({ label, value }) {
    return (
        <div className="rounded-lg bg-[#f5f8fa] p-3">
            <p className="mb-1.5 text-[9px] font-medium text-[#91a0b1]">{label}</p>
            <p className="text-[11px] font-semibold text-[#263950]">{value || "--"}</p>
        </div>
    );
}

export default function PatientDetails({patient,onClose}) {
    if (!patient) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy/35 backdrop-blur-[1px]" onClick={onClose}>
      <aside className="h-full w-full max-w-97.5 overflow-y-auto bg-white shadow-2xl animate-in slide-in-from-right duration-300" onClick={(e) => e.stopPropagation()}>
        <div className="border-b border-[#e9eef3] px-5 pb-5 pt-5">
            <div className="mb-4 flex items-center justify-between">
                <span className={`rounded px-2 py-1 text-[9px] font-bold ${patient.priority==="Critical"?"bg-red-50 text-red-600" :patient.priority==="High"? "bg-orange-50 text-orange-600":patient.priority==="Medium"?"bg-teal-50 text-teal-600" :"bg-slate-100 text-slate-500" }`} >
                    {patient.priority === "Critical"? "P1 . Critical":patient.priority === "High"?"P2 · Urgent" : "P3 · Stable"}
                </span>
                <button onClick={onClose} className="rounded-md border border-[#e1e8ee] p-1.5 text-[#8190a2] transition hover:bg-slate-100 hover:text-slate-700" aria-label="Close patient details" >
                    <X size={16} />
                </button>
            </div>
            <div className="flex items-center gap-3">
                <div>
                <h2 className="text-[14px] font-bold text-ink">
                    {patient.patientName}
                </h2>
                <p className="mt-1 text-[9px] text-[#8190a2]">
                    ER-{patient.id} · {patient.age} yrs · {patient.gender}
                </p>
                </div>
            </div>
        </div>
        <div className="space-y-5 p-5">
            <section>
                <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-[#f5f8fa] p-2.5">
                        <span className="mb-2 flex items-center gap-1 text-[#8190a2] text-[10px]">Heart rate</span>
                        <p className="text-[12px] font-bold text-[#263950]">104 bpm</p>
                        <span className="text-danger text-[9px]">High</span>
                    </div>
                    <div className="rounded-lg bg-[#f5f8fa] p-2.5">
                        <span className="mb-2 flex items-center gap-1 text-[#8190a2] text-[10px]">Blood pressure</span>
                        <p className="text-[12px] font-bold text-[#263950]">148/92</p>
                        <span className="text-danger text-[9px]">High</span>
                    </div>
                    <div className="rounded-lg bg-[#f5f8fa] p-2.5">
                        <span className="mb-2 flex items-center gap-1 text-[#8190a2] text-[10px]">SpO₂</span>
                        <p className="text-[12px] font-bold text-[#263950]">96 %</p>
                        <span className="text-success text-[9px]">Normal</span>
                    </div>
                </div>
            </section>
            <section>
                <h3 className="mb-3 text-[9px] font-semibold uppercase tracking-wider text-[#8190a2]">Case Overview</h3>
                <div className="grid grid-cols-2 gap-2">
                    <DetailCard label="Condition" value={patient.condition}/>
                    <DetailCard label="Arrival time" value={formatArrival(patient.arrivalTime)} />
                    <DetailCard label="Assigned doctor" value={patient.assignedDoctor} />
                    <DetailCard label="Current status" value={patient.status}/>
                </div>
            </section>
            <section>
                <h3 className="mb-4 text-[9px] font-semibold uppercase tracking-wider text-[#8190a2]">Care Timeline</h3>
                <div className="space-y-0">
                        <div className="flex flex-col">
                            <div className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <CircleDot size={15} className="text-success"/>
                                    <span className="min-h-9 w-px flex-1 bg-[#18a999]" />
                                </div>
                                <p className="text-[10px] text-[#91a0b1]"> {formatArrival(patient.arrivalTime)} </p>
                                <div>
                                    <p className="text-[10px] font-semibold text-[#263950]">Moved to treatment</p>
                                    <p className="mt-0.5 text-[8px] text-[#91a0b1]">Room 304 · {patient.bedNumber}</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <CircleDot size={15} className="text-success"/>
                                    <span className="min-h-9 w-px flex-1 bg-[#18a999]" />
                                </div>
                                <p className="text-[10px] text-[#91a0b1]"> {formatArrival(patient.arrivalTime)} </p>
                                <div>
                                    <p className="text-[10px] font-semibold text-[#263950]">Emergency entrance</p>
                                    <p className="mt-0.5 text-[8px] text-[#91a0b1]">Priority updated to P1</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <CircleDot size={15} className="text-success"/>
                                    <span className="min-h-9 w-px flex-1 bg-[#18a999]" />
                                </div>
                                <p className="text-[10px] text-[#91a0b1]"> {formatArrival(patient.arrivalTime)} </p>
                                <div className="pb-4">
                                    <p className="text-[10px] font-semibold text-[#263950]">Patient registered</p>
                                    <p className="mt-0.5 text-[8px] text-[#91a0b1]">Emergency entrance</p>
                                </div>
                            </div>
                        </div>
                </div>
            </section>

            <div className="flex gap-2 border-t border-[#e9eef3] pt-4">
                <button className="flex-1 rounded-md border border-[#dce4eb] bg-transparent py-3 text-[10px] font-semibold text-[#526176] transition hover:bg-success hover:text-white"> Update status</button>
                <button className="flex-1 rounded-md bg-[#087f70] py-3 text-[10px] font-semibold text-white transition hover:bg-[#06695d]">Open patient record</button>
            </div>
        </div>
      </aside>
    </div>
  );
}
