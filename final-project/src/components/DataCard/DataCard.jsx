import { Bed, TrendingUp, Check } from 'lucide-react'
import MiniBars from "../MiniBars/MiniBars"

export default function DataCard({ stats }) {

    const total = stats?.totalHospitalBeds
    const availableRatio = total ? stats.availableBeds / total : 0
    const freePercent = stats && total
        ? (availableRatio * 100).toFixed(1) + '% free'
        : ''

    return (
        <div className="grid h-full w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">

            {/* Total Hospital Beds */}
            <div className="flex min-w-0 w-full flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-500">
                        <Bed size={20} />
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-teal-600">
                        <TrendingUp size={14} />
                        <p>{freePercent}</p>
                    </div>
                </div>

                <div className="mt-6">
                    <p className="text-sm text-gray-500">Total hospital beds</p>

                    <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                        <p className="text-3xl font-semibold text-slate-900">
                            {stats?.totalHospitalBeds ?? '—'}
                        </p>
                        <MiniBars ratio={total ? 1 : 0} on="bg-blue-300" off="bg-blue-100" />
                    </div>
                </div>
            </div>

            {/* Available Beds */}
            <div className="flex min-w-0 w-full flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-500">
                        <Check size={20} />
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-teal-600">
                        <TrendingUp size={14} />
                        <p>{stats?.newBedsToday ?? 0} today</p>
                    </div>
                </div>

                <div className="mt-6">
                    <p className="text-sm text-gray-500">Available beds</p>

                    <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                        <p className="text-3xl font-semibold text-slate-900">
                            {stats?.availableBeds ?? '—'}
                        </p>
                        <MiniBars ratio={availableRatio} on="bg-teal-300" off="bg-teal-100" />
                    </div>
                </div>
            </div>

        </div>
    )
}
