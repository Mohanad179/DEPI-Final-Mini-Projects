import './Overview.css'
import DataCard from "../DataCard/DataCard";
import axios from "axios";
import { useEffect, useState } from "react";
import { Heart, Wrench, Activity, Dot, Clock, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Doughnut, Line } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler } from "chart.js";
import MiniBars from '../MiniBars/MiniBars';
import { PATIENTS_URL, STAFF_URL, STATS_URL } from "../../data/API";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler);
const ratio = (a, b) => (b ? a / b : 0)

// Extract the hour (0-23) from any arrivalTime format
function getHour(time) {
    if (!time) return null;
    const str = String(time).trim();

    // "10:30 AM" / "10 PM"
    const ampm = str.match(/(\d{1,2})(?::\d{2})?(?::\d{2})?\s*(AM|PM)/i);
    if (ampm) {
        let h = Number(ampm[1]);
        const p = ampm[2].toUpperCase();
        if (p === "PM" && h !== 12) h += 12;
        if (p === "AM" && h === 12) h = 0;
        return h;
    }

    // "14:30" or "2026-11-29T14:30:00"
    const h24 = str.match(/(?:T|\b)(\d{1,2}):\d{2}/);
    if (h24) {
        const h = Number(h24[1]);
        return h <= 23 ? h : null;
    }

    // fallback: any date string
    const d = new Date(str);
    return isNaN(d) ? null : d.getHours();
}

const formatHour = (h) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;

function formatTime(time) {
    if (!time) return "";
    const str = String(time).trim();
    if (/^\d{10,13}$/.test(str)) {
        const d = new Date(str.length === 10 ? Number(str) * 1000 : Number(str));
        return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    const ampm = str.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)/i);
    if (ampm) return `${Number(ampm[1])}:${ampm[2]} ${ampm[3].toUpperCase()}`;
    const h24 = str.match(/(?:T|\b)(\d{1,2}):(\d{2})/);
    if (h24) {
        const h = Number(h24[1]);
        return `${h % 12 || 12}:${h24[2]} ${h < 12 ? "AM" : "PM"}`;
    }
    return str;
}

export default function Beds() {

    let [data, setData] = useState([]);
    const [hasLoadError, setHasLoadError] = useState(false);
    let [Activepatients, setActivePatient] = useState([]);
    let [patients, setPatients] = useState([]);

    let [chartData, setChartData] = useState(null);
    let [ICU, setICU] = useState([]);
    let [Emergency, setEmergency] = useState([]);
    let [General, setGeneral] = useState([]);

    let [onduty, setDuty] = useState([]);
    let [doctor, setDoctor] = useState([]);
    let [nurse, setNurse] = useState([]);
    let [Morning, setMorning] = useState([]);
    let [Night, setNight] = useState([]);
    let [Evening, setEvening] = useState([]);

    const [admition, setAdmition] = useState(null);

    async function getStatictics() {
        return await axios.get(STATS_URL)
            .then((response) => {
                const statistics = Array.isArray(response.data) ? response.data
                    : [];
                setData(statistics);
                let item = statistics[0];
                if (item) {
                    setChartData({
                        labels: ["Available", "Occupied", "Reserved & Maintenance"],
                        datasets: [{
                            data: [item.availableBeds, item.occupiedBeds, item.otherBeds],
                            backgroundColor: ["gold", "red", "grey"],
                            hoverOffset: 4,
                            borderWidth: 2
                        }]
                    });
                }
                return response;
            })
            .catch((error) => {
                console.error("Failed to load overview statistics:", error);
                setHasLoadError(true);
                return error;
            });
    }

    async function getPatients() {
        return await axios.get(PATIENTS_URL)
            .then((response) => {

                const patientsData = Array.isArray(response.data)
                    ? response.data
                    : [];

                setPatients(patientsData);

                setICU(
                    patientsData.filter(
                        (item) => item.department === 'ICU'
                    )
                );

                setEmergency(
                    patientsData.filter(
                        (item) => item.department === 'Emergency'
                    )
                );

                setGeneral(
                    patientsData.filter(
                        (item) => item.department === 'General'
                    )
                );

                setActivePatient(
                    patientsData.filter(
                        (patient) => patient.status === "Waiting"
                    )
                );

                // Patient Admissions - grouped by hour
                const hourCounts = Array(24).fill(0);

                patientsData.forEach((patient) => {
                    const hour = getHour(patient.arrivalTime);
                    if (hour !== null) hourCounts[hour]++;
                });

                const activeHours = hourCounts
                    .map((count, hour) => (count > 0 ? hour : null))
                    .filter((h) => h !== null);

                if (activeHours.length) {
                    const start = Math.min(...activeHours);
                    const end = Math.max(...activeHours);
                    const hours = Array.from(
                        { length: end - start + 1 },
                        (_, i) => start + i
                    );

                    setAdmition({
                        labels: hours.map(formatHour),
                        datasets: [
                            {
                                label: "Patient Arrivals",
                                data: hours.map((h) => hourCounts[h]),
                                borderColor: "#0D9488",
                                backgroundColor: "rgba(13,148,136,0.1)",
                                fill: true,
                                tension: 0.4,
                                pointRadius: 4,
                                pointBackgroundColor: "#0D9488"
                            }
                        ]
                    });
                }

                return response;
            })
            .catch((error) => {
                console.error("Failed to load overview patients:", error);
                setHasLoadError(true);
                return error;
            });
    }

    async function getStaff() {
        return axios.get(STAFF_URL)
            .then((response) => {
                setDuty(response.data.filter((staff) => staff.status === "On Duty"));
                setDoctor(response.data.filter((staff) => staff.role === "Doctor"));
                setNurse(response.data.filter((staff) => staff.role === "Nurse"));
                setMorning(response.data.filter((staff) => staff.shift === "Morning"));
                setNight(response.data.filter((staff) => staff.shift === "Night"));
                setEvening(response.data.filter((staff) => staff.shift === "Evening"));
            })
            .catch((error) => {
                console.error("Failed to load overview staff:", error);
                setHasLoadError(true);
            });
    }

    useEffect(() => {
        getStatictics();
        getPatients();
        getStaff();
    }, []);

    return (
        <>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Emergency Overview
            </h2>

            <p className="mt-2 flex items-center text-sm text-gray-500">
                <Dot size={20} color="green" className="shrink-0" />
                Operational overview for St. Claire Medical Center
            </p>
            {hasLoadError && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                    Some dashboard data could not be loaded. Refresh to try again.
                </p>
            )}

            <div className="mt-6 grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
                <div className="h-full min-w-0 col-span-1 md:col-span-2 xl:col-span-2">
                    <DataCard stats={data[0]} />
                </div>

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
                            <p className="text-gray-500 text-sm mt-5">
                                Occupied Beds
                            </p>
                            <div className="flex justify-between items-center mt-2">
                                <h2 className="text-3xl font-bold text-gray-800">
                                    {item.occupiedBeds}
                                </h2>
                                <MiniBars ratio={ratio(item.occupiedBeds, item.totalHospitalBeds)} on="bg-amber-300" off="bg-amber-100" />
                            </div>
                            <p className="text-xs text-gray-400 mt-3">
                                Currently occupied hospital beds
                            </p>
                        </div>

                        {/* Critical Patients */}
                        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md">
                            <div className="flex justify-between items-center">
                                <div className="bg-red-50 text-red-600 p-3 rounded-xl">
                                    <Heart size={23} />
                                </div>
                                <span className="text-red-600 bg-red-50 px-3 py-1 rounded-full text-xs font-semibold">
                                    Critical
                                </span>
                            </div>
                            <p className="text-gray-500 text-sm mt-5">
                                Critical Patients
                            </p>
                            <div className="flex justify-between items-center mt-2">
                                <h2 className="text-3xl font-bold text-gray-800">
                                    {item.criticalPatients}
                                </h2>
                                <MiniBars ratio={ratio(item.criticalPatients, item.occupiedBeds)} on="bg-red-300" off="bg-red-100" />
                            </div>
                            <p className="text-xs text-gray-400 mt-3">
                                Patients requiring urgent attention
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
                               <MiniBars ratio={ratio(item.otherBeds, item.totalHospitalBeds)} on="bg-slate-300" off="bg-slate-100" />
                            </div>
                            <p className="text-xs text-gray-400 mt-3">
                                Reserved or under maintenance
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap gap-2 py-3">
                <div className="p-4 bg-white rounded w-full sm:w-[calc((100%-0.333rem)*2/3)] shadow-md hover:shadow-lg">
                    <div className="flex flex-wrap justify-between items-center gap-3 pb-4 mb-2 border-b border-gray-100">
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900 sm:text-xl">
                                Emergency Alerts
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Patients requiring immediate attention
                            </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-red-600 bg-red-50 border border-red-100 p-1.5 rounded-full text-xs font-semibold">
                            <Dot size={20} strokeWidth={8} />
                            <span>{Activepatients.length} Active</span>
                        </div>
                    </div>

                    {patients
                        .filter(
                            (patient) =>
                                patient.priority === "Critical" &&
                                patient.status !== "Discharged"
                        )
                        .slice(0, 3)
                        .map((patient) => (
                        <div key={patient.id}
                            className="flex items-center justify-between gap-4 py-4 pe-4 border-b border-gray-100 last:border-0">
                            <div className="flex h-14 w-20 shrink-0 flex-col items-center justify-center rounded-lg text-white bg-red-500">
                                <span className="text-base font-bold leading-none">
                                    P1
                                </span>
                                <span className="mt-1 text-[10px] font-semibold tracking-wider">
                                    CRITICAL
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="truncate font-semibold text-slate-900 text-sm">
                                    {patient.patientName}
                                </p>
                                <p className="truncate text-xs text-gray-400 mt-1">
                                    {patient.department} · {patient.age} yrs · {patient.gender}
                                </p>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-400 mb-1">
                                    Condition
                                </p>
                                <p className="truncate text-sm font-semibold text-slate-800">
                                    {patient.condition}
                                </p>
                            </div>
                            <div className="shrink-0">
                                <p className="text-xs text-gray-400 mb-1">
                                    Arrived
                                </p>
                                <p className="flex items-center gap-1 text-sm font-semibold text-red-500">
                                    <Clock size={16} />
                                    {formatTime(patient.arrivalTime)}
                                </p>
                            </div>
                            <ChevronRight size={10} className="text-gray-400 shrink-0" />
                        </div>
                    ))}

                    <div className="border-gray-100 mt-2">
                        <Link to="/cases"
                            className="flex items-center justify-center gap-2 py-4 text-sm font-semibold text-teal-700 hover:text-teal-900 rounded-lg">
                            View all emergency cases
                            <ChevronRight size={18} />
                        </Link>
                    </div>

                </div>

                <div className="w-full sm:w-[calc((100%-1rem)/3)] rounded-xl border border-gray-100 bg-white p-3 shadow-sm hover:shadow-md">
                    <h3 className="text-base font-semibold text-slate-900">
                        Bed occupancy
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        Live capacity by department
                    </p>
                    <div className="mt-3 flex flex-col items-center">
                        <div className="w-full Donut">
                            {chartData && (
                                <Doughnut data={chartData}
                                    options={{
                                        responsive: true, maintainAspectRatio: true,
                                        cutout: "0%", plugins: {
                                            legend: {
                                                position: "right",
                                                labels: {
                                                    usePointStyle: true, pointStyle: "circle", padding: 10, font: { size: 10 }
                                                }
                                            }
                                        }
                                    }}
                                />
                            )}
                        </div>

                        <div className="mt-3 w-full">
                            <h5 className="mb-2 text-sm font-semibold text-slate-800">
                                Patients by Department
                            </h5>
                            <div className="mb-2">
                                <div className="mb-1 flex justify-between text-xs">
                                    <span className="text-gray-600">ICU</span>
                                    <span className="font-medium text-slate-800">
                                        {patients.length
                                            ? ((ICU.length / patients.length) * 100).toFixed(1)
                                            : 0}%
                                    </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                    <div
                                        className="h-full rounded-full bg-red-500"
                                        style={{
                                            width: `${patients.length ? (ICU.length / patients.length) * 100 : 0}%`
                                        }}
                                    ></div>
                                </div>
                            </div>

                            <div className="mb-2">
                                <div className="mb-1 flex justify-between text-xs">
                                    <span className="text-gray-600">Emergency</span>
                                    <span className="font-medium text-slate-800">
                                        {patients.length
                                            ? ((Emergency.length / patients.length) * 100).toFixed(1)
                                            : 0}%
                                    </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                    <div
                                        className="h-full rounded-full bg-orange-500"
                                        style={{
                                            width: `${patients.length ? (Emergency.length / patients.length) * 100 : 0}%`
                                        }}
                                    ></div>
                                </div>
                            </div>

                            <div>
                                <div className="mb-1 flex justify-between text-xs">
                                    <span className="text-gray-600">General</span>
                                    <span className="font-medium text-slate-800">
                                        {patients.length
                                            ? ((General.length / patients.length) * 100).toFixed(1)
                                            : 0}%
                                    </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                    <div
                                        className="h-full rounded-full bg-blue-500"
                                        style={{
                                            width: `${patients.length ? (General.length / patients.length) * 100 : 0}%`
                                        }}
                                    ></div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            <div className='flex flex-wrap gap-2 pt-5'>
                <div className="bg-white p-5 rounded-2xl shadow-md border border-gray-100 w-full sm:w-[calc((100%-0.333rem)*2/3)]">
                    <h3 className="text-lg font-semibold text-slate-900">
                        Patient Admissions
                    </h3>
                    <p className="text-sm text-gray-500 mb-5">
                        Number of patients arriving throughout the day
                    </p>
                    <div className="w-full h-72">
                        {admition && (
                            <Line
                                data={admition}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: {
                                            position: "top"
                                        }
                                    },
                                    scales: {
                                        y: {
                                            beginAtZero: true,
                                            ticks: {
                                                precision: 0
                                            },
                                            title: {
                                                display: true,
                                                text: "Number of Patients"
                                            }
                                        },
                                        x: {
                                            title: {
                                                display: true,
                                                text: "Hour of Arrival"
                                            }
                                        }
                                    }
                                }}
                            />
                        )}

                    </div>
                </div>

                <div className='w-full sm:w-[calc((100%-1rem)/3)] rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-lg'>

                    <div className='flex items-start justify-between gap-3'>
                        <div>
                            <h3 className='text-lg font-semibold text-slate-900 sm:text-xl'>
                                Current shift
                            </h3>
                            <p className='mt-1 text-sm text-gray-500'> Clinical team on duty </p>
                        </div>
                        <Link to="/staff" className='shrink-0 text-sm font-semibold text-teal-700 transition hover:text-teal-900'>
                            View all
                        </Link>
                    </div>

                    <div className='mt-5 grid grid-cols-3 divide-x divide-gray-200 rounded-xl border border-gray-100 bg-gray-50/70 py-4 text-center'>
                        <div>
                            <p className='text-xl font-bold text-slate-900 sm:text-2xl'>
                                {onduty.length}
                            </p>
                            <p className='mt-1.5 text-xs font-medium text-gray-500'>
                                On duty
                            </p>
                        </div>
                        <div>
                            <p className='text-xl font-bold text-slate-900 sm:text-2xl'>
                                {doctor.length}
                            </p>
                            <p className='mt-1.5 text-xs font-medium text-gray-500'>
                                Doctors
                            </p>
                        </div>
                        <div>
                            <p className='text-xl font-bold text-slate-900 sm:text-2xl'>
                                {nurse.length}
                            </p>
                            <p className='mt-1.5 text-xs font-medium text-gray-500'>
                                Nurses
                            </p>
                        </div>
                    </div>

                    <div className='mt-5 flex items-center gap-3'>
                        <div className='flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700'>
                            <Clock size={22} strokeWidth={2.5} />
                        </div>
                        <div className='min-w-0'>
                            <p className='text-xs font-medium text-gray-500'>
                                On duty by shift
                            </p>
                            <p className='mt-1 text-sm font-semibold text-slate-900'>
                                {onduty.length} team members
                            </p>
                        </div>
                    </div>

                    <div className='mt-4 grid grid-cols-3 gap-2.5'>
                        <div className='rounded-xl border border-teal-100 bg-teal-50/70 px-2 py-3 text-center transition hover:bg-teal-100'>
                            <p className='text-xl font-bold text-teal-800'>
                                {Morning.length}
                            </p>
                            <p className='mt-1 text-xs font-medium text-teal-700'>
                                Morning
                            </p>
                        </div>
                        <div className='rounded-xl border border-teal-100 bg-teal-50/70 px-2 py-3 text-center transition hover:bg-teal-100'>
                            <p className='text-xl font-bold text-teal-800'>
                                {Evening.length}
                            </p>
                            <p className='mt-1 text-xs font-medium text-teal-700'>
                                Evening
                            </p>
                        </div>
                        <div className='rounded-xl border border-teal-100 bg-teal-50/70 px-2 py-3 text-center transition hover:bg-teal-100'>
                            <p className='text-xl font-bold text-teal-800'>
                                {Night.length}
                            </p>
                            <p className='mt-1 text-xs font-medium text-teal-700'>
                                Night
                            </p>
                        </div>
                    </div>

                </div>
            </div>

        </>
    );
}