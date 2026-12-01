import { BedDouble } from "lucide-react";

export const styles = {
  Available: {
    top: "border-t-emerald-500",
    card: "bg-white",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700",
  },
  Occupied: {
    top: "border-t-red-500",
    card: "bg-red-50/40",
    dot: "bg-red-500",
    badge: "bg-red-50 text-red-600",
  },
  Reserved: {
    top: "border-t-amber-500",
    card: "bg-amber-50/40",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700",
  },
  Maintenance: {
    top: "border-t-slate-400",
    card: "bg-slate-50",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600",
  },
};

export default function BedCard({ bed, onClick }) {
  const s = styles[bed.status];
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-xl border border-t-4 border-gray-200 p-4 transition duration-200 ease-out hover:scale-105 hover:shadow-lg ${s.top} ${s.card}`}
    >
      <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-gray-500">
        <span>Room {bed.roomNumber}</span>
        <span className={`size-2 rounded-full ${s.dot}`} />
      </div>
      <div className="my-3 flex items-center justify-center gap-2 text-gray-500">
        <BedDouble size={22} />
        <span className="text-lg font-medium">{bed.letter}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-900">
          Bed {bed.letter}
        </span>
        <span
          className={`rounded-md px-2 py-1 text-[11px] font-medium ${s.badge}`}
        >
          {bed.status}
        </span>
      </div>
      {bed.patientName && (
        <p className="mt-2 border-t border-gray-100 pt-2 text-[11px] text-gray-500">
          Patient · {bed.patientName}
        </p>
      )}
    </div>
  );
}
