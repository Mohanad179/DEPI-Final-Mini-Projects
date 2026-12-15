import { ChevronRight, Clock, MoreHorizontal, Phone } from "lucide-react";
import {
  AVATAR_COLORS,
  ROLE_BADGES,
  SHIFT_HOURS,
  STATUS_DOTS,
  getInitials,
} from "./staffStyles";

export default function StaffCard({ member, index, onViewProfile }) {
  const avatarBg = AVATAR_COLORS[index % AVATAR_COLORS.length];
  const roleBadge = ROLE_BADGES[member.role] ?? "bg-slate-100 text-slate-600";
  const statusDot = STATUS_DOTS[member.status] ?? "bg-slate-400";
  const shiftTime = SHIFT_HOURS[member.shift] ?? "07:00 – 19:00";

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="relative">
          <div
            className={`flex size-11 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarBg}`}
          >
            {getInitials(member.name)}
          </div>
          <span
            className={`absolute bottom-0 right-0 size-3 rounded-full border-2 border-white ${statusDot}`}
          />
        </div>

        <button
          type="button"
          onClick={() => onViewProfile(member)}
          aria-label={`Options for ${member.name}`}
          className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>

      <div className="mt-3">
        <h4 className="text-sm font-semibold text-slate-900">{member.name}</h4>
        <p className="text-xs text-gray-500">{member.department}</p>
        <span
          className={`mt-2 inline-block rounded-md px-2.5 py-0.5 text-[11px] font-medium ${roleBadge}`}
        >
          {member.role}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <div className="flex items-center gap-1 text-[11px] text-gray-400">
            <Clock size={12} />
            <span>{member.shift}</span>
          </div>
          <p className="mt-1 text-xs font-semibold text-slate-700">
            {shiftTime}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <div className="flex items-center gap-1 text-[11px] text-gray-400">
            <Phone size={12} />
            <span>Contact</span>
          </div>
          <p className="mt-1 truncate text-xs font-semibold text-slate-700">
            {member.phone || "N/A"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
        <div className="flex items-center gap-1.5 text-gray-600">
          <span className={`size-2 rounded-full ${statusDot}`} />
          <span>{member.status}</span>
        </div>

        <button
          type="button"
          onClick={() => onViewProfile(member)}
          className="inline-flex items-center gap-0.5 font-medium text-teal hover:underline"
        >
          View profile
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
