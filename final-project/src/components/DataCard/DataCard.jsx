import axios from "axios";
import { useEffect, useState, Fragment } from "react";
import { Bed, TrendingUp, Check } from "lucide-react";
import MiniBars from "../MiniBars/MiniBars";

export default function DataCard() {
    let [data, setData] = useState([]);

    async function getStatictics() {
        return await axios.get(
            "https://6b09df9f6a4ecd58b00804b5.mockapi.io/statistics"
        )
            .then((response) => {
                setData(response.data);
                console.log(response);
                return response;
            })
            .catch((error) => {
                console.log(error);
                return error;
            });
    }

    useEffect(() => {
        getStatictics();
    }, []);

    return (
        <div className="grid h-full w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">

            {data.map((item) => {
                let percentage = item.totalHospitalBeds ? (item.availableBeds / item.totalHospitalBeds) * 100 : 0;
                const availableRatio = percentage / 100;

                return (
                    <Fragment key={item.id}>
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow min-w-0">
                            <div className="flex justify-between items-center">
                                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                                    <Bed size={23} />
                                </div>
                                <span className="text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-[10px] font-semibold">
                                    Hospital Capacity
                                </span>
                            </div>
                            <p className="text-gray-500 text-sm mt-5">
                                Total Hospital Beds
                            </p>
                            <div className="flex justify-between items-center mt-2">
                                <h2 className="text-3xl font-bold text-gray-800">
                                    {item.totalHospitalBeds}
                                </h2>
                                {/* <ChartNoAxesColumnIncreasing size={30} strokeWidth={4} className="text-blue-400"/> */}
                                <MiniBars ratio={item.totalHospitalBeds ? 1 : 0} on="bg-blue-300" off="bg-blue-100" />
                            </div>
                            <p className="text-xs text-gray-400 mt-3">
                                Total registered beds
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow min-w-0">
                            <div className="flex justify-between items-center">
                                <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
                                    <Check size={23} />
                                </div>
                                <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-xs font-semibold">
                                    <TrendingUp size={14} />
                                    {percentage.toFixed(1)}% Free
                                </span>
                            </div>
                            <p className="text-gray-500 text-sm mt-5">
                                Available Beds
                            </p>
                            <div className="flex justify-between items-center mt-2">
                                <h2 className="text-3xl font-bold text-gray-800">
                                    {item.availableBeds}
                                </h2>
                                {/* <ChartNoAxesColumnIncreasing size={30} strokeWidth={4} className="text-emerald-400" /> */}
                                <MiniBars ratio={availableRatio} on="bg-teal-300" off="bg-teal-100" />
                            </div>
                            {/* Progress Bar */}
                            <div className="mt-4">
                                <div className="flex justify-between text-xs text-gray-400 mb-2">
                                    <span>Bed Availability</span>
                                    <span>{percentage.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2">
                                    <div
                                        className="bg-emerald-500 h-2 rounded-full transition-all"
                                        style={{
                                            width: `${Math.min(100, percentage)}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </Fragment>
                );
            })}

        </div>
    );
}
