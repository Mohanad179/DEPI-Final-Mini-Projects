import { BedDouble } from "lucide-react";
import { styles } from "./bedStyles";

export default function BedCard({ bed, onClick }) {
  const s = styles[bed.status] ?? styles.Maintenance;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      aria-label={`Room ${bed.roomNumber}, Bed ${bed.letter}, ${bed.status}${bed.patientName ? `, patient ${bed.patientName}` : ""}`}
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
