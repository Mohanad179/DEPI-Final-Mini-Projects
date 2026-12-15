import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import axios from "axios";
import { BEDS_URL, PATIENTS_URL, STAFF_URL } from "../../data/API";
import { X } from "lucide-react";
import toast from "react-hot-toast";

function FieldError({ error }) {
    return error ? (
        <p className="mt-1 text-[11px] text-red-500">{error.message}</p>
    ) : null;
}

export default function RegisterPatient({ arrivalTime, onClose, onSuccess }) {
    const [beds, setBeds] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [apiError, setApiError] = useState("");

    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm({
    defaultValues: {
        patientName: "",
        age: "",
        gender: "",
        condition: "",
        priority: "",
        department: "",
        assignedDoctor: "",
        status: "",
        arrivalTime,
        bedNumber: "",
    },
    });

    async function addNewPatient(formData) {
        try {
            setApiError("");
            const { data } = await axios.get(BEDS_URL);
            const bed = data.find((b) => b.bedNumber === formData.bedNumber);

            if (
                !bed ||
                bed.status !== "Available" ||
                bed.department !== formData.department
            ) {
                setBeds(data);
                setApiError("This bed is no longer available, please choose another one");
                return;
            }
            const doctorIsInDepartment = doctors.some(
                (doctor) =>
                    doctor.role === "Doctor" &&
                    doctor.department === formData.department &&
                    doctor.name === formData.assignedDoctor
            );
            if (!doctorIsInDepartment) {
                setApiError("Select a doctor from the chosen department");
                return;
            }

            const { data: patient } = await axios.post(PATIENTS_URL, formData);
            try {
                await axios.put(`${BEDS_URL}/${bed.id}`, {
                    ...bed,
                    status: "Occupied",
                    patientName: formData.patientName,
                    patientId: patient.id,
                });
            } catch (bedUpdateError) {
                try {
                    await axios.delete(`${PATIENTS_URL}/${patient.id}`);
                } catch (rollbackError) {
                    console.error("Failed to remove patient after bed update failure:", rollbackError);
                    setApiError("Bed update failed and the patient record could not be rolled back. Check the records before retrying.");
                    toast.error("Registration is incomplete; check patient and bed records.");
                    return;
                }
                throw bedUpdateError;
            }
            await onSuccess();
            onClose();
            toast.success("Patient added successfully");
        } catch (error) {
            console.error("Failed to register patient:", error);
            setApiError(error.response?.data?.message || "Failed to add patient");
            toast.error("Failed to add patient");
        }
    }

    const selectedDepartment = useWatch({ control, name: "department" });

    useEffect(() => {
        let active = true;
        Promise.allSettled([axios.get(BEDS_URL), axios.get(STAFF_URL)]).then(
            ([bedsResult, doctorsResult]) => {
                if (!active) return;

                if (bedsResult.status === "fulfilled") {
                    setBeds(bedsResult.value.data);
                } else {
                    console.error("Failed to load beds:", bedsResult.reason);
                }

                if (doctorsResult.status === "fulfilled") {
                    setDoctors(doctorsResult.value.data);
                } else {
                    console.error("Failed to load doctors:", doctorsResult.reason);
                }

                const errors = [];
                if (bedsResult.status === "rejected") errors.push("Failed to load beds");
                if (doctorsResult.status === "rejected") errors.push("Failed to load doctors");
                setApiError(errors.join(". "));
            },
        );
        return () => {
            active = false;
        };
    }, []);

    const availableBeds = beds.filter((bed) =>bed.status === "Available" &&(!selectedDepartment || bed.department === selectedDepartment));
    const availableDoctors = doctors.filter((doctor) =>doctor.role === "Doctor" &&(!selectedDepartment ||doctor.department === selectedDepartment));

    return (
        <div onClick={onClose}  className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4">
            <form onSubmit={handleSubmit(addNewPatient)} onClick={(e) => e.stopPropagation()} noValidate className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl" >
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-[#101D2D]">Register patient</h2>
                        <p className="mt-1 text-xs text-slate-400">Enter patient information to register a new emergency case.</p>
                    </div>
                    <button type="button" onClick={onClose} className="rounded-md border border-[#e1e8ee] p-1.5 text-[#8190a2] transition hover:bg-slate-100 hover:text-slate-700" aria-label="Close patient details" > <X size={16} /> </button>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-sm text-slate-600 sm:col-span-2">
                        Patient name
                        <input
                            {...register("patientName", {
                                required: "Patient name is required",
                                minLength: {
                                value: 3,
                                message: "Name must be at least 3 characters",
                                },
                            })}
                            className="mt-1.5 w-full rounded-md border border-[#dce4eb] px-3 py-2 text-sm text-[#263950] outline-none transition focus:border-[#20B99A] focus:ring-2 focus:ring-[#20B99A]/10"
                            placeholder="Enter patient name"/>
                        <FieldError error={errors.patientName} />
                    </label>
                    <label className="text-sm text-slate-600">
                        Age
                        <input
                            type="number"
                            {...register("age", {
                                required: "Age is required",
                                valueAsNumber: true,
                                min: {
                                value: 1,
                                message: "Age must be at least 1",
                                },
                                max: {
                                value: 120,
                                message: "Age cannot exceed 120",
                                },
                            })}
                            className="mt-1.5 w-full rounded-md border border-[#dce4eb] px-3 py-2 text-sm text-[#263950] outline-none transition focus:border-[#20B99A] focus:ring-2 focus:ring-[#20B99A]/10"
                            placeholder="Enter age"
                        />
                        <FieldError error={errors.age} />
                    </label>
                    <label className="text-sm text-slate-600">
                        Gender
                        <select {...register("gender" ,{
                            required: "Gender is required"
                        })} 
                        className="mt-1.5 w-full rounded-md border border-[#dce4eb] px-3 py-2 text-sm text-[#263950] outline-none transition focus:border-[#20B99A] focus:ring-2 focus:ring-[#20B99A]/10">
                            
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                        <FieldError error={errors.gender} />
                    </label>
                    <label className="text-sm text-slate-600 sm:col-span-2">
                        Condition
                        <input
                            {...register("condition", {
                                required: "Condition is required",
                            })}
                            className="mt-1.5 w-full rounded-md border border-[#dce4eb] px-3 py-2 text-sm text-[#263950] outline-none transition focus:border-[#20B99A] focus:ring-2 focus:ring-[#20B99A]/10"
                            placeholder="Enter patient condition"
                        />
                        <FieldError error={errors.condition} />
                    </label>
                    <label className="text-sm text-slate-600">
                        Priority
                        <select {...register("priority", {required: "Priority is required"})} className="mt-1.5 w-full rounded-md border border-[#dce4eb] px-3 py-2 text-sm text-[#263950] outline-none transition focus:border-[#20B99A] focus:ring-2 focus:ring-[#20B99A]/10">
                            <option value="">Select priority</option>
                            {["Critical", "High", "Medium", "Low"].map((item) => (
                                <option key={item} value={item}>
                                {item}
                                </option>
                            ))}
                        </select>
                        <FieldError error={errors.priority} />
                    </label>
                    <label className="text-sm text-slate-600">
                        Department
                        <select {...register("department" , {required: "Department is required"})} className="mt-1.5 w-full rounded-md border border-[#dce4eb] px-3 py-2 text-sm text-[#263950] outline-none transition focus:border-[#20B99A] focus:ring-2 focus:ring-[#20B99A]/10">
                            <option value="">Select department</option>
                            {["Emergency","ICU","General"].map((item) => (
                                <option key={item} value={item}>
                                {item}
                                </option>
                            ))}
                        </select>
                        <FieldError error={errors.department} />
                    </label>
                    <label className="text-sm text-slate-600">
                        Assigned doctor
                        <select
                        {...register("assignedDoctor", {
                            required: "Please select a doctor",
                        })}
                        className="mt-1.5 w-full rounded-md border border-[#dce4eb] bg-white px-3 py-2 text-sm outline-none focus:border-teal">
                            <option value="">Select doctor</option>
                            {availableDoctors.length === 0 && (
                                <option value="" disabled>No doctors available</option>
                            )}
                            {availableDoctors.map((doctor) => (
                                <option key={doctor.name} value={doctor.name}>
                                {doctor.name}
                                </option>
                            ))}
                            </select>
                        <FieldError error={errors.assignedDoctor} />
                    </label>
                    <label className="text-sm text-slate-600">
                        Status
                    <select {...register("status" , {required: "status is required"})} className="mt-1.5 w-full rounded-md border border-[#dce4eb] px-3 py-2 text-sm text-[#263950] outline-none transition focus:border-[#20B99A] focus:ring-2 focus:ring-[#20B99A]/10">
                            <option value="">Select status</option>
                            {["Waiting", "In Treatment", "Observation"].map((item) => (
                                <option key={item} value={item}>
                                {item}
                                </option>
                            ))}
                        </select>
                        <FieldError error={errors.status} />
                    </label>
                    <label className="text-sm text-slate-600">
                        Arrival time
                        <input
                            type="datetime-local"
                            {...register("arrivalTime", {
                                required: "Arrival time is required",
                            })}
                            className="mt-1.5 w-full rounded-md border border-[#dce4eb] px-3 py-2 text-sm text-[#263950] outline-none transition focus:border-[#20B99A] focus:ring-2 focus:ring-[#20B99A]/10"/>
                        <FieldError error={errors.arrivalTime} />
                    </label>
                    <label className="text-sm text-slate-600">
                        Bed number
                        <select
                            {...register("bedNumber", {
                                required: "Please select a bed",
                            })}
                            className="mt-1.5 w-full rounded-md border  border-[#dce4eb] bg-white px-3 py-2 text-sm outline-none focus:border-teal">
                            <option value="">Select bed</option>
                            {availableBeds.length === 0 && (
                                <option value="" disabled>No beds available</option>
                            )}
                            {availableBeds.map((bed) => (
                                <option key={bed.id} value={bed.bedNumber}>
                                    {bed.bedNumber} - Room {bed.roomNumber} ({bed.department})
                                </option>
                            ))}
                            </select>
                        <FieldError error={errors.bedNumber} />
                    </label>
                </div>

                {apiError && (
                    <p className="mt-3 text-xs text-red-500">{apiError}</p>
                )}

                <div className="mt-5 flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm transition  hover:bg-danger hover:text-white" > 
                        Cancel
                    </button>
                    <button type="submit" disabled={isSubmitting} className="cursor-pointer rounded-lg bg-success px-4 py-2 text-sm font-medium text-white transition hover:bg-[#18a88b] disabled:cursor-not-allowed disabled:opacity-50" >
                        {isSubmitting ? "Registering..." : "Register patient"}
                    </button>
                </div>
            </form>
        </div>
    );
}