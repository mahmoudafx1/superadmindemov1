import React, { useState, useEffect } from 'react';
import { CreditCard, Clock, ChevronLeft, ChevronRight, Zap, Star, Building2, CheckCircle, XCircle } from 'lucide-react';
import { getPlans } from "../../API/plansApi";
import { getBranchPayments } from "../../API/financeApi";

/* ─── Plan visual config by index ──────────────────────────────────────────── */
const PLAN_STYLES = [
    {
        icon: <Zap size={22} />,
        iconBg: "bg-blue-50",
        iconColor: "text-blue-500",
        accent: "#3b82f6",
        accentLight: "#eff6ff",
    },
    {
        icon: <Star size={22} />,
        iconBg: "bg-indigo-50",
        iconColor: "text-indigo-500",
        accent: "#6366f1",
        accentLight: "#eef2ff",
        badge: "Most Popular",
    },
    {
        icon: <Building2 size={22} />,
        iconBg: "bg-purple-50",
        iconColor: "text-purple-500",
        accent: "#a855f7",
        accentLight: "#faf5ff",
    },
];

/* ─── Feature row inside plan card ─────────────────────────────────────────── */
const FeatureRow = ({ label, value, accent }) => {
    const isBoolean = typeof value === 'boolean';
    return (
        <li className="flex items-center justify-between text-[13px] py-2 border-b border-[#f8fafc] last:border-0">
            <span className="text-[#64748b]">{label}</span>
            {isBoolean ? (
                value
                    ? <CheckCircle size={15} style={{ color: accent }} />
                    : <XCircle size={15} className="text-[#cbd5e1]" />
            ) : (
                <span className="font-semibold text-[#0f172a]">{value ?? 'Unlimited'}</span>
            )}
        </li>
    );
};

/* ─── Status Badge ──────────────────────────────────────────────────────────── */
const StatusBadge = ({ status }) => {
    const s = status?.toUpperCase();
    if (s === "PAID")
        return <span className="bg-green-50 text-green-600 border border-green-200 px-3 py-1 rounded-full text-[11px] font-bold">Paid</span>;
    if (s === "REFUNDED")
        return <span className="bg-red-50 text-red-500 border border-red-200 px-3 py-1 rounded-full text-[11px] font-bold">Refunded</span>;
    return <span className="bg-yellow-50 text-yellow-600 border border-yellow-200 px-3 py-1 rounded-full text-[11px] font-bold">Pending</span>;
};

/* ─── Main Page ─────────────────────────────────────────────────────────────── */
const PlansPage = () => {
    const [plans, setPlans] = useState([]);
    const [plansLoading, setPlansLoading] = useState(true);

    const [payments, setPayments] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    console.log("RENDER PAGE =", page);
    const [paymentsLoading, setPaymentsLoading] = useState(true);

    useEffect(() => {
        getPlans()
            .then(res => setPlans(res.data.data || []))
            .catch(console.log)
            .finally(() => setPlansLoading(false));
    }, []);

    useEffect(() => {
        console.log("Current Page:", page);
        setPaymentsLoading(true);
        getBranchPayments(null, page)
            .then(res => {
                const data = res.data.data;
                setPayments(data.payments || []);
                setMeta(data.meta || null);
            })
            .catch(console.log)
            .finally(() => setPaymentsLoading(false));
    }, [page]);

    return (
        <div className="p-[30px] bg-[#f8fafc] min-h-screen font-sans">

            {/* ── Header ── */}
            <div className="mb-8 flex items-center gap-4">
                <div className="rounded-2xl bg-indigo-600 p-3 text-white shadow-sm">
                    <CreditCard size={22} />
                </div>
                <div>
                    <h2 className="text-[26px] font-bold text-[#0f172a] leading-tight">Plans</h2>
                    <p className="text-[14px] text-[#64748b] mt-0.5">Subscription plans available on the platform</p>
                </div>
            </div>

            {/* ── Plans Cards ── */}
            {plansLoading ? (
                <div className="py-16 text-center text-[#94a3b8] text-[14px]">Loading plans...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    {plans.map((plan, i) => {
                        const style = PLAN_STYLES[i] || PLAN_STYLES[0];
                        return (
                            <div key={plan.id} className="bg-white rounded-[24px] border border-[#f1f5f9] shadow-sm overflow-hidden flex flex-col relative">

                                {style.badge && (
                                    <div className="absolute top-5 right-5 px-3 py-1 rounded-full text-[11px] font-bold text-white" style={{ backgroundColor: style.accent }}>
                                        {style.badge}
                                    </div>
                                )}

                                {/* Accent bar */}
                                <div className="h-1.5 w-full" style={{ backgroundColor: style.accent }} />

                                <div className="p-6 flex flex-col flex-grow">
                                    {/* Icon + Name */}
                                    <div className="flex items-center gap-3 mb-5">
                                        <div className={`${style.iconBg} p-2.5 rounded-[10px] ${style.iconColor}`}>
                                            {style.icon}
                                        </div>
                                        <h3 className="text-[17px] font-bold text-[#0f172a]">{plan.name}</h3>
                                    </div>

                                    {/* Price */}
                                    <div className="rounded-[16px] p-4 mb-5 flex items-end gap-1" style={{ backgroundColor: style.accentLight }}>
                                        <span className="text-[13px] font-bold text-[#64748b] mb-1">EGP</span>
                                        <span className="text-[36px] font-extrabold leading-none" style={{ color: style.accent }}>
                                            {plan.price}
                                        </span>
                                        <span className="text-[13px] text-[#94a3b8] mb-1">/ month</span>
                                    </div>

                                    {/* Features from API */}
                                    <ul className="flex-grow">
                                        <FeatureRow label="Max Staff" value={plan.max_staff} accent={style.accent} />
                                        <FeatureRow label="Max Services" value={plan.max_services} accent={style.accent} />
                                        <FeatureRow label="Loyalty Program" value={plan.loyalty_enabled} accent={style.accent} />
                                        <FeatureRow label="Offers & Promotions" value={plan.offers_enabled} accent={style.accent} />
                                    </ul>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* ── Payment History ── */}
            <div className="bg-white rounded-[24px] border border-[#f1f5f9] shadow-sm overflow-hidden">

                <div className="flex items-center gap-3 px-8 py-6 border-b border-[#f8fafc]">
                    <div className="bg-indigo-50 p-2 rounded-[10px]">
                        <Clock size={16} className="text-indigo-500" />
                    </div>
                    <div>
                        <h3 className="text-[17px] font-bold text-[#0f172a]">Payment History</h3>
                        {meta && (
                            <p className="text-[12px] text-[#94a3b8] mt-0.5">{meta.total_records} total payments</p>
                        )}
                    </div>
                </div>

                {paymentsLoading ? (
                    <div className="py-20 text-center text-[#94a3b8] text-[14px]">Loading payments...</div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-[#f1f5f9]">
                                        {['Branch', 'Plan', 'Amount', 'Status', 'Date'].map(h => (
                                            <th key={h} className="py-4 px-6 text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider text-left">
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-16 text-center text-[#94a3b8] text-[14px]">No payments found.</td>
                                        </tr>
                                    ) : payments.map((p) => (
                                        <tr key={p.payment_id} className="border-b border-[#f8fafc] hover:bg-[#fcfdfe] transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={`https://i.pravatar.cc/150?u=${p.branch_id}`}
                                                        className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm flex-shrink-0"
                                                        alt=""
                                                    />
                                                    <span className="font-semibold text-[#1e293b] text-[14px]">{p.business_name}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className="text-[13px] font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-[8px]">
                                                    {p.plan_name}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 font-bold text-[14px] text-[#0f172a]">
                                                EGP {p.amount}
                                            </td>
                                            <td className="py-4 px-6">
                                                <StatusBadge status={p.payment_status} />
                                            </td>
                                            <td className="py-4 px-6 text-[13px] text-[#94a3b8]">
                                                {new Date(p.paid_at).toLocaleDateString('en-US', {
                                                    month: 'short', day: 'numeric', year: 'numeric',
                                                })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {meta && meta.total_pages > 1 && (
                            <div className="flex items-center justify-between px-8 py-5 border-t border-[#f8fafc]">
                                <p className="text-[13px] text-[#94a3b8]">
                                    Page <span className="font-semibold text-[#1e293b]">{meta.current_page}</span> of{' '}
                                    <span className="font-semibold text-[#1e293b]">{meta.total_pages}</span>
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={meta.current_page === 1}
                                        className="w-9 h-9 flex items-center justify-center rounded-[10px] border border-[#e2e8f0] text-[#64748b] hover:bg-[#f8fafc] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    {Array.from({ length: meta.total_pages }, (_, i) => i + 1).map(n => (
                                        <button
                                            key={n}
                                            onClick={() => setPage(n)}
                                            className={`w-9 h-9 flex items-center justify-center rounded-[10px] text-[13px] font-semibold transition-colors ${
                                                meta.current_page === n
                                                    ? 'bg-indigo-500 text-white'
                                                    : 'border border-[#e2e8f0] text-[#64748b] hover:bg-[#f8fafc]'
                                            }`}
                                        >
                                            {n}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setPage(p => Math.min(meta.total_pages, p + 1))}
                                        disabled={meta.current_page === meta.total_pages}
                                        className="w-9 h-9 flex items-center justify-center rounded-[10px] border border-[#e2e8f0] text-[#64748b] hover:bg-[#f8fafc] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default PlansPage;