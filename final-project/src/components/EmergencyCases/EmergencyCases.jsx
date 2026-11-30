import { useEffect, useState } from "react";
import axios from "axios";
import { Search,Plus, MoreHorizontal, ChevronLeft, ChevronRight,AlertCircle,ListFilter} from "lucide-react";
import PatientDetails from "../PatientDetails/PatientDetails";

const PAGE_SIZE = 6;

const priorityInfo = {
    Critical: {label: "P1",style: "bg-red-50 text-red-600",avater:"bg-[#D27370]"},
    High: {label: "P2",style: "bg-orange-50 text-orange-600",avater:"bg-[#B98745]"},
    Medium: {label: "P3",style: "bg-teal-50 text-teal-600",avater:"bg-[#4D9B87]"},
    Low: {label: "P4",style: "bg-slate-100 text-slate-500",avater:"bg-[#58769A]"}
};

const statusStyles = {
  "In Treatment": "bg-blue-50 text-blue-700",
  Waiting: "bg-amber-50 text-amber-700",
  Discharged: "bg-emerald-50 text-emerald-700",
};

function getInitials(name = "") {
    return name.trim().split(" ").slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}

 export function formatArrival(date) {
    if (!date) return "--";

    const arrival = new Date(date);

    if (Number.isNaN(arrival.getTime())) return "--";

    return arrival.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

// Waiting Time
function getWaitingTime(date) {
    if (!date) return "--";

    const arrival = new Date(date);

    if (Number.isNaN(arrival.getTime())) return "--";

    const minutes = Math.max( 0, Math.floor((Date.now() - arrival.getTime()) / 60000));

    if (minutes < 60) {
        return `${String(minutes).padStart(2, "0")} min`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours < 24) {
        return `${hours}h ${String(remainingMinutes).padStart(2, "0")}m`;
    }

    const days = Math.floor(hours / 24);

    return `${days}d ${hours % 24}h`;
}

export default function EmergencyCasesSection() {
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [priority, setPriority] = useState("all");
    const [status, setStatus] = useState("all");
    const [page, setPage] = useState(1);

    async function getPatients(){
      try {
        let response = await axios.get('https://6b09df9f6a4ecd58b00804b5.mockapi.io/patients');
        setPatients(response.data);
      } catch (error) {
        console.log(error);
        setError("Failed to fetch emergency cases");
      }
    }

    useEffect(() => {
        getPatients();
    }, []);

    const filteredPatients = patients.filter((patient) => {
        const searchValue = search.toLowerCase().trim();
        const matchesSearch =
            !searchValue || patient.patientName?.toLowerCase().includes(searchValue) ||
            String(patient.id || "").toLowerCase().includes(searchValue) || patient.condition?.toLowerCase().includes(searchValue);
        
        const matchesPriority = priority === "all" || priorityInfo[patient.priority]?.label === priority;
        const matchesStatus = status === "all" || patient.status === status;
        
        return matchesSearch && matchesPriority && matchesStatus;
    });

    useEffect(() => {
        setPage(1);
    }, [search, priority, status]);

    // pagination
    const totalPages = Math.max(1,Math.ceil(filteredPatients.length / PAGE_SIZE));
    const startIndex = (page - 1) * PAGE_SIZE;
    const currentPatients = filteredPatients.slice(startIndex,startIndex + PAGE_SIZE);

  // average waiting time
    const waitingPatients = patients.filter((patient) => patient.status === "Waiting");
    const averageWaitTime = waitingPatients.length
        ? Math.round(
            waitingPatients.reduce((total, patient) => {
                const arrival = new Date(patient.arrivalTime);
                if (Number.isNaN(arrival.getTime())) return total;
                return (
                    total + Math.max(0, (Date.now() - arrival.getTime()) / 60000)
                );
                }, 0) / waitingPatients.length
            )
            : 0;
    const treatedToday = patients.filter((patient) => {
        if (patient.status !== "Discharged" || !patient.arrivalTime) {
            return false;
        }
        return new Date(patient.arrivalTime).toDateString() === new Date().toDateString();
    }).length;

    const clearFilters = () => {
        setSearch("");
        setPriority("all");
        setStatus("all");
        setPage(1);
    };

    return (
        <div className="min-h-screen bg-bg font-sans text-ink">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-[20px] font-bold tracking-tight text-ink">Emergency Cases</h1>
                    <div className="mt-1.5 flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#18b7a4] shadow-[0_0_0_3px_rgba(24,166,160,0.10)]" />
                        <p className="text-[10px] font-medium text-[#8190a2]">Triage, prioritize, and coordinate emergency patient care</p>
                    </div>
                </div>
                <button type="button" className="flex h-7.75 items-center gap-1.5 rounded-md bg-[#087f70] px-3 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#06695d] active:scale-95">
                    <Plus size={13} strokeWidth={2.5} />Register patient
                </button>
            </div>
            <div className="mb-3 overflow-hidden rounded-[10px] bg-navy shadow-sm">
                <div className="flex flex-col sm:flex-row">
                    <div className="flex flex-1 items-center gap-2.5 border-b border-white/10 bg-[#1c2b40] px-4 py-3.5 sm:border-b-0 sm:border-r h-20">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e35c68] shadow-[0_0_0_3px_rgba(227,92,104,0.12)]" />
                        <div>
                        <p className="text-[11px] font-bold text-white">
                            {patients.filter((patient) => patient.priority === "Critical").length} critical patients
                        </p>
                        <p className="mt-0.5 text-[8px] text-slate-400">Require immediate attention</p>
                        </div>
                    </div>
                    <div className="flex flex-1 items-center justify-center gap-2.5 px-3 py-3.5 self-stretch border-r border-white/10 h-20">
                        <span className="text-[13px] font-bold leading-none text-white">
                            {patients.filter((patient) => patient.status !== "Discharged").length}
                        </span>
                        <span className="whitesspanace-nowrap text-[10px] text-slate-400">Active cases</span>
                    </div>
                    <div className="flex flex-1 items-center justify-center gap-2.5 px-3 py-3.5 self-stretch border-r border-white/10 h-20">
                        <span className="text-[13px] font-bold leading-none text-white">
                            {averageWaitTime < 60? `${averageWaitTime}m` : `${Math.floor(averageWaitTime / 60)}h`}
                        </span>
                        <span className=" whitesspanace-nowrap text-[10px] text-slate-400">Avg. wait time</span>
                    </div>
                    <div className="flex flex-1 items-center justify-center gap-2.5 px-3 py-3.5 h-20">
                        <span className="text-[13px] font-bold leading-none text-white">
                            {treatedToday}
                        </span>
                        <span className="whitesspanace-nowrap text-[10px] text-slate-400">Treated today</span>
                    </div>
                </div>
            </div>
            <div className="overflow-hidden rounded-[11px] border border-[#dfe6ed] bg-white shadow-[0_2px_8px_rgba(16,29,53,0.025)]">
                <div className="flex flex-col gap-2.5 border-b border-line p-3 sm:flex-row sm:items-center">
                    <div className="relative min-w-0 flex-1">
                        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#91a0b1]" />
                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient name, ID, or condition..." className="h-8.5 w-full rounded-md border border-[#dce4eb] bg-white pl-8 pr-3 text-[10px] text-ink outline-none placeholder:text-[#a4afbc] transition focus:border-teal focus:ring-2 focus:ring-teal/10" />
                    </div>
                    <div className="w-full sm:w-23.5">
                        <div className="relative">
                            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="h-8.5 w-full appearance-none rounded-md border border-[#dce4eb] bg-white pl-3 pr-8 text-[10px] text-[#526176] outline-none transition hover:border-teal focus:border-teal focus:ring-2 focus:ring-teal/10">
                                <option value="all">All priorities</option>
                                <option value="P1">P1</option>
                                <option value="P2">P2</option>
                                <option value="P3">P3</option>
                                <option value="P4">P4</option>
                            </select>
                            <ChevronRight size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rotate-90 text-[#8290a1]"/>
                        </div>
                    </div>
                    <div className="w-full sm:w-23.5">
                        <div className="relative">
                            <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-8.5 w-full appearance-none rounded-md border border-[#dce4eb] bg-white pl-3 pr-8 text-[10px] text-[#526176] outline-none transition hover:border-teal focus:border-teal focus:ring-2 focus:ring-teal/10">
                                <option value="all">All statuses</option>
                                <option value="In treatment">In treatment</option>
                                <option value="Observation">Observation</option>
                                <option value="Waiting">Waiting</option>
                                <option value="Discharged">Discharged</option>
                            </select>
                            <ChevronRight size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rotate-90 text-[#8290a1]"/>
                        </div>
                    </div>
                    <button type="button" onClick={clearFilters} title="Clear filters" className="flex h-8.5 w-full items-center justify-center rounded-md border border-[#dce4eb] text-[#64758a] transition hover:border-teal hover:bg-[#f0faf9] hover:text-[#087f70] sm:w-8.75"> <ListFilter size={14} /></button>
                </div>
                <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-200 border-collapse text-left">
                        <thead>
                            <tr className="h-6.25 border-b border-line bg-[#fafbfd]">
                                {["PRIORITY","PATIENT","ARRIVAL","CONDITION","ASSIGNED DOCTOR","STATUS","WAITING","",].map((heading, index) => (
                                <th key={index} className="px-3 text-[9px] font-semibold tracking-[0.04em] text-[#7b899b]">{heading}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                        {error ? (
                            <tr>
                                <td colSpan="8" className="h-40 text-center">
                                    <div className="flex flex-col items-center gap-2 text-red-500">
                                    <AlertCircle size={20} />
                                    <span className="text-[11px]">{error}</span>
                                    </div>
                                </td>
                            </tr>
                        ) : currentPatients.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="h-40 text-center">
                                    <div className="flex flex-col items-center gap-2 text-[#91a0b1]">
                                        <Search size={20} />
                                        <p className="text-[11px]">No emergency cases found</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            currentPatients.map((patient) => (
                            <tr key={patient.id} onClick={() => setSelectedPatient(patient)} className="h-14 border-b border-[#e9eef3] transition-colors hover:bg-[#f8fbfc] cursor-pointer">
                                <td className="px-3">
                                    <span className={`inline-flex min-w-8 items-center justify-center gap-1 rounded px-1.5 py-2 text-[9px] font-bold ${priorityInfo[patient.priority]?.style ||"bg-slate-100 text-slate-500"}`}>
                                    <span className="h-1 w-1 rounded-full bg-current" />{priorityInfo[patient.priority]?.label || patient.priority}</span>
                                </td>
                                <td className="px-3">
                                    <div className="flex items-center gap-2">
                                        <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[7px] font-bold text-white ${priorityInfo[patient.priority]?.avater}`}>
                                            {getInitials(patient.patientName)}
                                        </div>
                                        <div className="min-w-0">
                                        <p className="max-w-32.5 truncate text-[11px] font-semibold text-ink">{patient.patientName}</p>
                                        <p className="mt-0.5 text-[9px] text-[#91a0b1]">{patient.age} yrs · {patient.gender}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-3">
                                <p className="text-[11px] font-semibold text-[#263950]">{formatArrival(patient.arrivalTime)}</p>
                                <p className="mt-0.5 text-[9px] text-[#9aa7b5]">
                                    {patient.arrivalTime
                                    ? new Date(
                                        patient.arrivalTime
                                        ).toLocaleDateString("en-GB", {
                                        day: "2-digit",
                                        month: "short",
                                        })
                                    : "--"}
                                </p>
                                </td>
                                <td className="px-3">
                                    <p className="max-w-33.75 truncate text-[11px] font-medium text-[#263950]">{patient.condition}</p>
                                </td>
                                <td className="px-3">
                                    <div className="flex items-center gap-1.5">
                                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#38516d] text-[7px] font-bold text-white">{getInitials(patient.assignedDoctor)}</div>
                                        <span className="whitespace-nowrap text-[11px] text-[#43546a]">{patient.assignedDoctor || "Not assigned"}</span>
                                    </div>
                                </td>
                                <td className="px-3">
                                    <span className={`inline-flex whitespace-nowrap rounded px-1.5 py-1 text-[10px] font-semibold ${ statusStyles[patient.status] || "bg-slate-100 text-slate-600" }`}>
                                        {patient.status}
                                    </span>
                                </td>
                                <td className="px-3">
                                    <span className={`whitespace-nowrap text-[10px] font-semibold ${ getWaitingTime(patient.arrivalTime).includes("min") && Number.parseInt( getWaitingTime(patient.arrivalTime) ) < 15 ? "text-red-500": "text-[#526176]" }`}>
                                        {getWaitingTime(patient.arrivalTime)}
                                    </span>
                                </td>
                                <td className="px-3">
                                    <button type="button" title="View patient details" className="rounded p-1 text-[#8190a2] transition hover:bg-[#edf3f6] hover:text-[#087f70]">
                                        <MoreHorizontal size={16} />
                                    </button>
                                </td>
                            </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-col items-center justify-between gap-3 px-3 py-2.5 sm:flex-row">
                    <p className="text-[10px] text-[#8b99aa]">Showing{" "}
                        <span className="font-semibold text-[#53657a]">
                            {filteredPatients.length === 0 ? 0 : startIndex + 1}{" - "}{Math.min(startIndex + PAGE_SIZE,filteredPatients.length)}
                        </span>
                        {" "}of{" "}
                        <span className="font-semibold text-[#53657a]">{filteredPatients.length}</span>{" "}
                        emergency cases
                    </p>
                    <div className="flex items-center gap-1">
                        <button disabled={page === 1}onClick={() =>setPage((prev) => Math.max(1, prev - 1))} className="flex h-5.25 items-center gap-1 rounded border border-[#e1e8ee] px-2 text-[10px] text-[#65758a] transition hover:bg-bg disabled:cursor-not-allowed disabled:opacity-40">
                            <ChevronLeft size={10} />Previous
                        </button>
                        {
                        Array.from({ length: totalPages },(_, index) => index + 1)
                        .filter( (number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1)
                        .map((number, index, array) => (
                            <span key={number} className="flex items-center gap-1" >
                                {index > 0 && array[index - 1] !== number - 1 && (
                                    <span className="px-0.5 text-[10px] text-[#91a0b1]">
                                        ...
                                    </span>
                                )}
                                <button onClick={() => setPage(number)} className={`h-5.25 min-w-5.25 rounded px-1.5 text-[10px] font-semibold transition ${ page === number? "bg-[#087f70] text-white shadow-sm": "border border-[#e1e8ee] text-[#64758a] hover:bg-[#f1f6f7]" }`}>
                                    {number}
                                </button>
                            </span>
                        ))}
                        <button disabled={page === totalPages} onClick={() =>setPage((prev) =>Math.min(totalPages, prev + 1)) } className="flex h-5.25 items-center gap-1 rounded border border-[#e1e8ee] px-2 text-[10px] text-[#65758a] transition hover:bg-bg disabled:cursor-not-allowed disabled:opacity-40" >
                            Next
                            <ChevronRight size={10} />
                        </button>
                    </div>
                </div>
            </div>
            <PatientDetails patient={selectedPatient} onClose={() => setSelectedPatient(null)}/>
        </div>
    );
}