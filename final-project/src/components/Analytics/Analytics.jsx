import { Dot } from "lucide-react";

export default function AnalyticsSection() {
  return (
    <>
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        Analytics & Reports
      </h2>

      <p className="mt-2 flex items-center text-sm text-gray-500">
        <Dot size={20} color="green" className="shrink-0" />
        Operational performance and emergency care insights
      </p>
    </>
  );
}
