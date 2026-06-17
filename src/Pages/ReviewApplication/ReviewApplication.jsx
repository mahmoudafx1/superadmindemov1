import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
    getApplicationById,
    approveApplication,
    rejectApplication
} from "../../API/applicationApi";
import {
    ArrowLeft, CheckCircle, XCircle, Package, User,
    MapPin, Eye, Building2, CircleCheckBig, FileText,
    Download, X, CheckCircle2, CreditCard, AlertTriangle
} from 'lucide-react';

const DOC_LABELS = {
    TAX_CERTIFICATE: "Tax Certificate",
    COMMERCIAL_REGISTER: "Commercial Register",
    NATIONAL_ID: "National ID",
    FACILITY_LICENSE: "Facility License",
};

const ReviewApplication = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionType, setActionType] = useState(null);
    const [selectedDoc, setSelectedDoc] = useState(null);

    useEffect(() => {
        getApplicationById(id)
            .then((res) => {
                const data = res?.data?.data;
                // handle both array and object response shapes
                setApplication(Array.isArray(data) ? data[0] : data);
            })
            .catch(console.log)
            .finally(() => setLoading(false));
    }, [id]);

    const handleApprove = async () => {
        try {
            setActionType("approve");
            await approveApplication(id);
            toast.success("Application approved");
            navigate("/pending");
        } catch (err) {
            console.log(err.response?.data);
            toast.error("Failed to approve application");
        } finally {
            setActionType(null);
        }
    };

    const handleReject = async () => {
        try {
            setActionType("reject");
            await rejectApplication(id, "Rejected by admin");
            toast.success("Application rejected");
            navigate("/pending");
        } catch (err) {
            console.log(err.response?.data);
            toast.error("Failed to reject application");
        } finally {
            setActionType(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-[#94a3b8] text-[14px]">
                Loading application...
            </div>
        );
    }

    if (!application) {
        return (
            <div className="min-h-screen flex items-center justify-center text-red-500 text-[14px]">
                Application not found
            </div>
        );
    }

    const docs = application.documents || [];

    return (
        <div className="animate-[fadeIn_.4s_ease-in] p-[30px] bg-[#f8fafc] min-h-screen">

            {/* Back */}
            <div
                className="flex items-center gap-2 text-[#64748b] text-[14px] mb-6 cursor-pointer hover:text-[#1e293b] transition-colors w-fit"
                onClick={() => navigate(-1)}
            >
                <ArrowLeft size={16} />
                <span>Back to Pending Approvals</span>
            </div>

            {/* ── Hero Card ── */}
            <div className="bg-[#0f172a] rounded-[24px] p-[35px] text-white shadow-lg mb-6">
                <div className="flex justify-between items-start">
                    <div>
                        <span className="text-[11px] text-[#94a3b8] font-bold tracking-wider uppercase">
                            {application.category}
                        </span>
                        <h2 className="text-[26px] font-bold my-2">{application.business_name}</h2>
                        <p className="text-[#94a3b8] text-[14px]">{application.owner_name}</p>
                        <div className="bg-[#1e293b] px-3 py-1.5 rounded-[10px] text-[13px] text-[#94a3b8] flex items-center gap-1.5 mt-3 w-fit">
                            <MapPin size={13} />
                            Applied: {new Date(application.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={handleApprove}
                            disabled={!!actionType}
                            className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-[12px] font-semibold text-[14px] flex items-center gap-2 transition-colors disabled:opacity-50"
                        >
                            <CheckCircle size={17} />
                            {actionType === "approve" ? "Approving..." : "Approve"}
                        </button>
                        <button
                            onClick={handleReject}
                            disabled={!!actionType}
                            className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-[12px] font-semibold text-[14px] flex items-center gap-2 transition-colors disabled:opacity-50"
                        >
                            <XCircle size={17} />
                            {actionType === "reject" ? "Rejecting..." : "Reject"}
                        </button>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="flex gap-4 mt-8">
                    {[
                        { icon: FileText, label: "DOCUMENTS", value: docs.length },
                        { icon: CreditCard, label: "PLAN", value: application.plan?.name || "N/A" },
                        { icon: MapPin, label: "CITY", value: application.city },
                        { icon: CircleCheckBig, label: "STATUS", value: application.status },
                    ].map((stat, i) => (
                        <div key={i} className="flex-1 bg-[#1e293b] border border-white/5 rounded-[16px] p-5 flex flex-col">
                            <stat.icon size={18} className="mb-2 text-[#94a3b8]" />
                            <label className="text-[10px] text-[#94a3b8] font-bold mb-1 tracking-wider">{stat.label}</label>
                            <span className="text-[20px] font-bold text-white leading-tight">{stat.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-12 gap-6">

                {/* ── Left Side ── */}
                <div className="col-span-8 space-y-6">

                    {/* Owner Info */}
                    <div className="bg-white border border-[#f1f5f9] rounded-[24px] p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-9 h-9 bg-blue-50 text-blue-500 rounded-[10px] flex items-center justify-center">
                                <User size={18} />
                            </div>
                            <h5 className="text-[15px] font-bold text-[#0f172a]">Owner Information</h5>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: "FULL NAME", val: application.owner_name },
                                { label: "EMAIL", val: application.email },
                                { label: "PHONE", val: application.phone },
                                { label: "CITY", val: application.city },
                                { label: "DISTRICT", val: application.district },
                                { label: "ADDRESS", val: application.address },
                            ].map((item, i) => (
                                <div key={i}>
                                    <label className="block text-[10px] text-[#94a3b8] font-bold mb-2 uppercase tracking-wider">
                                        {item.label}
                                    </label>
                                    <div className="p-3 border border-[#f1f5f9] rounded-[10px] text-[14px] text-[#1e293b] font-medium bg-[#f8fafc]">
                                        {item.val || "—"}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Business Info */}
                    <div className="bg-white border border-[#f1f5f9] rounded-[24px] p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-9 h-9 bg-purple-50 text-purple-500 rounded-[10px] flex items-center justify-center">
                                <Building2 size={18} />
                            </div>
                            <h5 className="text-[15px] font-bold text-[#0f172a]">Business Information</h5>
                        </div>
                        <div className="text-[14px]">
                            {[
                                { label: "Business Name", val: application.business_name },
                                { label: "Category", val: application.category },
                                { label: "Description", val: application.description },
                                { label: "Commercial Register No.", val: application.commercial_register_number },
                                { label: "Tax ID", val: application.tax_id },
                                { label: "Address", val: application.address },
                                { label: "Status", val: application.status },
                            ].map((item, i, arr) => (
                                <div key={i} className={`flex justify-between py-3.5 ${i < arr.length - 1 ? 'border-b border-[#f8fafc]' : ''}`}>
                                    <span className="text-[#64748b]">{item.label}</span>
                                    <span className="font-semibold text-[#0f172a] text-right max-w-[60%]">{item.val || "—"}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Plan Info */}
                    {application.plan && (
                        <div className="bg-white border border-[#f1f5f9] rounded-[24px] p-6">
                            <div className="flex items-center justify-between gap-3 mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 bg-indigo-50 text-indigo-500 rounded-[10px] flex items-center justify-center">
                                        <CreditCard size={18} />
                                    </div>
                                    <h5 className="text-[15px] font-bold text-[#0f172a]">Subscription Plan</h5>
                                </div>
                            </div>

                            {/* Subscription status banner */}
                            {!application.is_subscription_active && (
                                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-[12px] px-4 py-3 mb-5">
                                    <AlertTriangle size={16} className="text-amber-500 flex-shrink-0" />
                                    <div>
                                        <p className="text-[13px] font-semibold text-amber-700">Subscription Not Active</p>
                                        <p className="text-[12px] text-amber-600 mt-0.5">
                                            This branch has selected the <span className="font-bold">{application.plan.name}</span> plan but hasn't activated a subscription yet.
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="text-[14px]">
                                {[
                                    { label: "Plan Name", val: application.plan.name },
                                    { label: "Price", val: `EGP ${application.plan.price} / month` },
                                    { label: "Max Staff", val: application.plan.max_staff ?? "Unlimited" },
                                    { label: "Max Services", val: application.plan.max_services ?? "Unlimited" },
                                    { label: "Loyalty Program", val: application.plan.loyalty_enabled ? "✅ Enabled" : "❌ Disabled" },
                                    { label: "Offers & Promotions", val: application.plan.offers_enabled ? "✅ Enabled" : "❌ Disabled" },
                                ].map((item, i, arr) => (
                                    <div key={i} className={`flex justify-between py-3.5 ${i < arr.length - 1 ? 'border-b border-[#f8fafc]' : ''}`}>
                                        <span className="text-[#64748b]">{item.label}</span>
                                        <span className="font-semibold text-[#0f172a]">{item.val}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Right Side ── */}
                <div className="col-span-4 space-y-6">

                    {/* Logo */}
                    {application.logo_url && (
                        <div className="bg-white border border-[#f1f5f9] rounded-[24px] p-6">
                            <h5 className="text-[15px] font-bold text-[#0f172a] mb-4">Business Logo</h5>
                            <img
                                src={application.logo_url}
                                alt="logo"
                                className="w-full h-40 object-cover rounded-[14px]"
                            />
                        </div>
                    )}

                    {/* Documents */}
                    <div className="bg-white border border-[#f1f5f9] rounded-[24px] p-6">
                        <h5 className="text-[15px] font-bold text-[#0f172a] mb-4">
                            Documents
                            <span className="ml-2 text-[12px] font-normal text-[#94a3b8]">({docs.length} uploaded)</span>
                        </h5>
                        {docs.length === 0 ? (
                            <p className="text-[13px] text-[#94a3b8] text-center py-4">No documents uploaded</p>
                        ) : (
                            <div className="space-y-2.5">
                                {docs.map((doc) => (
                                    <div key={doc.id} className="flex justify-between items-center p-3 border border-[#f1f5f9] rounded-[12px] hover:bg-[#f8fafc] transition-colors">
                                        <div className="flex items-center gap-3">
                                            <CircleCheckBig size={18} className="text-green-500 flex-shrink-0" />
                                            <div>
                                                <p className="text-[13px] font-semibold text-[#1e293b] leading-tight">
                                                    {DOC_LABELS[doc.type] || doc.type}
                                                </p>
                                                <p className="text-[11px] text-[#94a3b8]">
                                                    {new Date(doc.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setSelectedDoc(doc)}
                                            className="p-1.5 rounded-[8px] hover:bg-[#e2e8f0] transition-colors"
                                        >
                                            <Eye size={16} className="text-[#94a3b8]" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Doc Preview Modal ── */}
            {selectedDoc && (
                <div
                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
                    onClick={() => setSelectedDoc(null)}
                >
                    <div
                        className="bg-white w-[90%] max-w-[680px] rounded-[24px] overflow-hidden shadow-2xl"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="px-6 py-5 border-b border-[#f1f5f9] flex justify-between items-center">
                            <div>
                                <h5 className="font-bold text-[#0f172a] text-[17px]">
                                    {DOC_LABELS[selectedDoc.type] || selectedDoc.type}
                                </h5>
                                <p className="text-[13px] text-[#94a3b8] mt-0.5">
                                    Uploaded {new Date(selectedDoc.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedDoc(null)}
                                className="p-2 rounded-[10px] hover:bg-[#f1f5f9] text-[#94a3b8] transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Preview */}
                        <div className="p-6 bg-[#f8fafc]">
                            <div className="bg-[#e2e8f0] rounded-[14px] overflow-hidden flex items-center justify-center mb-5" style={{ minHeight: 220 }}>
                                {selectedDoc.file_url ? (
                                    <img
                                        src={selectedDoc.file_url}
                                        className="max-w-full max-h-[320px] object-contain rounded-[8px]"
                                        alt="Document preview"
                                    />
                                ) : (
                                    <div className="text-center py-12 text-[#94a3b8]">
                                        <FileText size={40} className="mx-auto mb-2 opacity-40" />
                                        <p className="text-[13px]">No preview available</p>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white p-4 border border-[#f1f5f9] rounded-[12px]">
                                    <label className="block text-[11px] text-[#94a3b8] mb-1 uppercase tracking-wider">Status</label>
                                    <span className="text-green-500 font-semibold text-[13px] flex items-center gap-1.5">
                                        <CheckCircle2 size={14} /> Uploaded
                                    </span>
                                </div>
                                <div className="bg-white p-4 border border-[#f1f5f9] rounded-[12px]">
                                    <label className="block text-[11px] text-[#94a3b8] mb-1 uppercase tracking-wider">Document Type</label>
                                    <span className="font-semibold text-[#0f172a] text-[13px]">
                                        {DOC_LABELS[selectedDoc.type] || selectedDoc.type}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-5 border-t border-[#f1f5f9] flex gap-3">
                            {selectedDoc.file_url && (
                                <a
                                    href={selectedDoc.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex-1 bg-[#1d4ed8] hover:bg-[#1e40af] text-white py-3 rounded-[12px] font-semibold text-[14px] flex items-center justify-center gap-2 transition-colors"
                                >
                                    <Download size={16} /> Open Document
                                </a>
                            )}
                            <button
                                onClick={() => setSelectedDoc(null)}
                                className="px-6 py-3 rounded-[12px] border border-[#e2e8f0] text-[#1e293b] font-semibold text-[14px] hover:bg-[#f8fafc] transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReviewApplication;