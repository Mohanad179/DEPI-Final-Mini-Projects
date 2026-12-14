import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Trash2, X } from "lucide-react";
import {
  DEPARTMENTS,
  ROLES,
  SHIFTS,
  STATUSES,
  STATUS_DOTS,
  getInitials,
} from "./staffStyles";

export default function StaffModal({
  mode,
  member,
  onClose,
  onSave,
  onDelete,
}) {
  const isEdit = mode === "edit" && Boolean(member);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      role: "Doctor",
      department: "Emergency",
      shift: "Morning",
      status: "Available",
      phone: "",
    },
  });

  useEffect(() => {
    if (isEdit && member) {
      reset({
        name: member.name ?? "",
        role: member.role ?? "Doctor",
        department: member.department ?? "Emergency",
        shift: member.shift ?? "Morning",
        status: member.status ?? "Available",
        phone: member.phone ?? "",
      });
    } else {
      reset({
        name: "",
        role: "Doctor",
        department: "Emergency",
        shift: "Morning",
        status: "Available",
        phone: "",
      });
    }
  }, [isEdit, member, reset]);

  async function onSubmit(values) {
    const ok = await onSave(values, isEdit ? member : null);
    if (ok) onClose();
  }

  return (
    <div
      className="bed-modal-backdrop fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="bed-modal-panel flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-3">
            {isEdit && (
              <div className="flex size-10 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
                {getInitials(member.name)}
              </div>
            )}
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {isEdit ? member.name : "Add staff member"}
              </h3>
              <p className="text-xs text-gray-500">
                {isEdit
                  ? `${member.role} · ${member.department}`
                  : "Assign role, department, and shift"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-1 flex-col justify-between overflow-y-auto p-6"
        >
          <div className="space-y-4">
            {isEdit && (
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                <span className="text-gray-500">Current status</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <span
                    className={`size-2 rounded-full ${
                      STATUS_DOTS[member.status] ?? "bg-slate-400"
                    }`}
                  />
                  {member.status}
                </span>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Dr. Ahmed Mohamed"
                {...register("name", {
                  required: "Name is required",
                  minLength: { value: 3, message: "Minimum 3 characters" },
                })}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Role
                </label>
                <select
                  {...register("role", { required: true })}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Department
                </label>
                <select
                  {...register("department", { required: true })}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Shift
                </label>
                <select
                  {...register("shift", { required: true })}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal"
                >
                  {SHIFTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Availability
                </label>
                <select
                  {...register("status", { required: true })}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Phone
              </label>
              <input
                type="tel"
                placeholder="01012345678"
                {...register("phone", {
                  required: "Phone is required",
                  pattern: {
                    value: /^[0-9+\-\s]{8,15}$/,
                    message: "Invalid phone number",
                  },
                })}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
            {isEdit && member?.id ? (
              <button
                type="button"
                onClick={() => onDelete(member)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} />
                Remove
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-teal px-5 py-2 text-xs font-semibold text-white hover:bg-teal/90 disabled:opacity-50"
              >
                {isSubmitting
                  ? "Saving..."
                  : isEdit
                    ? "Save changes"
                    : "Add member"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
