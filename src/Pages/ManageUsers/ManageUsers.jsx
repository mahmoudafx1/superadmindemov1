import React, { useEffect, useState } from 'react';
import { Check, X, Clock, MapPin, Tag, User, Building2 } from 'lucide-react';
import {
    getServicesByStatus,
    approveService,
    rejectService
} from "../../API/servicesApi";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Services = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getServicesByStatus("PENDING_APPROVAL")
            .then((res) => setServices(res?.data?.data || []))
            .catch(console.log)
            .finally(() => setLoading(false));
    }, []);

    const handleApprove = async (id) => {
        try {
            await approveService(id);
            toast.success("Service approved");
            setServices((prev) => prev.filter((s) => String(s.id) !== String(id)));
        } catch (err) {
            toast.error("Failed to approve service");
            console.log(err);
        }
    };
    

    const handleReject = async (id) => {
        try {
            await rejectService(id, "No specific reason");
            toast.success("Service rejected");
            setServices((prev) => prev.filter((service) => service.id !== id));
        } catch (err) {
            toast.error("Failed to reject service");
            console.log("Error details:", err);
        }
    };

    if (loading) {
        return <div className="p-[30px] text-center text-[#94a3b8] text-[14px]">Loading services...</div>;
    }

    return (
        <div className="p-[30px] bg-[#f8fafc] min-h-screen animate-[fadeIn_0.4s_ease-in]">

            {/* Header */}
            <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-[#10b981] p-3 text-white shadow-sm">
                        <Building2 size={22} />
                    </div>
                    <div>
                        <h2 className="text-[26px] font-bold text-[#0f172a] leading-tight">
                            Pending <span className="text-[#10b981]">Services</span>
                        </h2>
                        <p className="text-[14px] text-[#64748b] mt-0.5">
                            Manage and review submitted services
                        </p>
                    </div>
                </div>
            </div>

            {/* Services Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {services.map((service) => (
                    <div
                        key={service.id}
                        className="bg-white rounded-[24px] overflow-hidden border border-[#f1f5f9] shadow-sm hover:shadow-md transition-all"
                    >
                        {/* Image */}
                        <div className="h-[180px] w-full relative">
                            <img
                                src={service.image_url || "https://via.placeholder.com/400"}
                                alt={service.name}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-[8px] text-[11px] font-bold uppercase tracking-wide flex items-center gap-1 text-[#1e293b]">
                                <Tag size={12} />
                                {service.category?.name || "No Category"}
                            </div>
                            <div className="absolute top-3 right-3 bg-amber-500 text-white px-3 py-1 rounded-[8px] text-[11px] font-bold">
                                {service.status}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-5">
                            <div className="mb-2">
                                <h3 className="text-[17px] font-bold text-[#0f172a]">{service.name}</h3>
                                <p className="text-[13px] text-[#64748b] mt-0.5">
                                    {service.branch?.business_name || "Unknown Branch"}
                                </p>
                            </div>

                            <p className="text-[14px] text-[#64748b] mb-5 line-clamp-2">{service.description}</p>

                            {/* Details */}
                            <div className="grid grid-cols-2 gap-y-3 gap-x-2 mb-0">
                                <div className="flex items-center gap-2 text-[13px] text-[#64748b]">
                                    <span className="text-[#a855f7] font-semibold text-[12px]">EGP</span>
                                    {service.price}
                                </div>
                                <div className="flex items-center gap-2 text-[13px] text-[#64748b]">
                                    <Clock size={14} className="text-[#a855f7]" />
                                    {service.duration_minutes} min
                                </div>
                                
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-4 border-t border-[#f1f5f9]">
                                <button
                                    onClick={() => handleApprove(service.id)}
                                    className="flex-1 bg-[#10b981] hover:bg-[#059669] text-white py-2.5 rounded-[12px] font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors"
                                >
                                    <Check size={16} /> Approve
                                </button>
                                <button
                                    onClick={() => handleReject(service.id)}
                                    className="flex-1 bg-white hover:bg-red-50 text-red-500 border border-red-200 py-2.5 rounded-[12px] font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors"
                                >
                                    <X size={16} /> Reject
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Services;