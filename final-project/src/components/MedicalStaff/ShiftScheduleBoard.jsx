import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getWeekDays } from "./staffStyles";

export default function ShiftScheduleBoard({ staffCount }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const weekDays = getWeekDays(weekOffset);
  const [selectedDayKey, setSelectedDayKey] = useState(weekDays[0]?.key ?? "");

  const firstDay = weekDays[0]?.fullDate;
  const lastDay = weekDays[weekDays.length - 1]?.fullDate;
  const rangeLabel =
    firstDay && lastDay
      ? `${firstDay.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })} – ${lastDay.toLocaleDateString("en-US", {
          day: "numeric",
          year: "numeric",
        })}`
      : "";

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Shift schedule
          </h3>
          <p className="text-xs text-gray-500">Upcoming team rotations</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w - 1)}
            aria-label="Previous week"
            className="flex size-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="min-w-[130px] text-center text-xs font-medium text-slate-700">
            {rangeLabel}
          </span>
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w + 1)}
            aria-label="Next week"
            className="flex size-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {weekDays.map((day, idx) => {
          const isSelected = selectedDayKey
            ? selectedDayKey === day.key
            : idx === 0;
          const dayCount = day.isWeekend
            ? Math.max(1, staffCount - 2)
            : staffCount;

          return (
            <button
              type="button"
              key={day.key}
              onClick={() => setSelectedDayKey(day.key)}
              className={`rounded-xl border p-3.5 text-center transition ${
                isSelected
                  ? "border-teal bg-teal/5"
                  : "border-gray-100 bg-white hover:border-gray-200"
              }`}
            >
              <p
                className={`text-[10px] font-semibold uppercase tracking-wide ${
                  isSelected ? "text-teal" : "text-gray-400"
                }`}
              >
                {day.label} {day.dateNum}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {dayCount} staff
              </p>
              <p className="mt-0.5 text-[11px] text-gray-400">
                {day.isWeekend ? "Weekend team" : "Full coverage"}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
