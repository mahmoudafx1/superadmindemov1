import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Filter, Download, DollarSign, Calendar, RefreshCw,
    CreditCard, MoreVertical, Eye, FileText, RotateCcw,
    Download as DownloadIcon, X, AlertTriangle, CheckCircle
} from 'lucide-react';
import {
    getPlatformAnalytics,
    getBranchPayments,
    getPaymentDetails,
    refundPayment,
    getFinancialSummary
} from "../../API/financeApi";
import { parseAmount, formatCurrency } from "../../utils/money";


const filterMap = {
    Today: "today",
    "This Month": "this_month",
    "This Year": "this_year",
};
const STATUS_TABS = ["All", "Paid", "Refunded"];

const StatusBadge = ({ status }) => {
    const s = status?.toUpperCase();
    if (s === "PAID")
        return <span className="bg-green-50 text-green-600 border border-green-200 px-3 py-1 rounded-full text-[11px] font-bold">Paid</span>;
    if (s === "REFUNDED")
        return <span className="bg-red-50 text-red-500 border border-red-200 px-3 py-1 rounded-full text-[11px] font-bold">Refunded</span>;
    return <span className="bg-yellow-50 text-yellow-600 border border-yellow-200 px-3 py-1 rounded-full text-[11px] font-bold">Pending</span>;
};

const RefundModal = ({ payment, onConfirm, onCancel, loading }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-[380px] mx-4 p-8 relative">
            <button onClick={onCancel} className="absolute top-5 right-5 text-[#94a3b8] hover:text-[#1e293b] transition-colors">
                <X size={18} />
            </button>
            <div className="bg-orange-50 w-14 h-14 rounded-[16px] flex items-center justify-center mb-5">
                <AlertTriangle size={26} className="text-orange-500" />
            </div>
            <h3 className="text-[20px] font-bold text-[#0f172a] mb-2">Refund Payment</h3>
            <p className="text-[#64748b] text-[14px] leading-relaxed mb-3">
                Are you sure you want to refund this payment? This action cannot be undone.
            </p>
            <p className="text-[#94a3b8] text-[13px] italic mb-8">
                Payment will be refunded to the original payment method.
            </p>
            <div className="flex gap-3">
                <button onClick={onCancel} className="flex-1 py-3 rounded-[14px] border border-[#e2e8f0] text-[#1e293b] font-semibold text-[14px] hover:bg-[#f8fafc] transition-colors">
                    Cancel
                </button>
                <button onClick={onConfirm} disabled={loading} className="flex-1 py-3 rounded-[14px] bg-red-500 text-white font-semibold text-[14px] hover:bg-red-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                    {loading ? 'Processing...' : 'Confirm Refund'}
                </button>
            </div>
        </div>
    </div>
);

const Toast = ({ msg, onClose }) => {
    if (!msg) return null;
    const isSuccess = msg.type === 'success';
    return (
        <div className="fixed top-6 right-6 z-[60] flex items-start gap-3 px-5 py-4 rounded-[16px] shadow-xl border max-w-[360px] bg-white border-[#e2e8f0]">
            {isSuccess
                ? <div className="bg-green-500 rounded-full p-1 mt-0.5 flex-shrink-0"><CheckCircle size={16} className="text-white" /></div>
                : <div className="bg-red-100 rounded-full p-1 mt-0.5 flex-shrink-0"><X size={16} className="text-red-500" /></div>
            }
            <div className="flex-1">
                <p className="font-bold text-[14px] text-[#0f172a]">
                    {isSuccess ? 'Payment Refunded Successfully' : 'Refund Failed'}
                </p>
                <p className="text-[#64748b] text-[13px] mt-0.5">{msg.text}</p>
            </div>
            <button onClick={onClose} className="text-[#94a3b8] hover:text-[#1e293b] ml-2 mt-0.5">
                <X size={15} />
            </button>
        </div>
    );
};

const ActionsMenu = ({ payment, onRefundClick }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const isRefunded = payment.payment_status?.toUpperCase() === 'REFUNDED';

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);



    const menuItems = [
        { icon: <Eye size={15} />, label: 'View Details', onClick: () => setOpen(false), className: 'text-[#1e293b]' },
        { icon: <FileText size={15} />, label: 'View Invoice', onClick: () => setOpen(false), className: 'text-[#1e293b]' },
        {
            icon: <RotateCcw size={15} />, label: 'Refund Payment',
            onClick: () => { setOpen(false); if (!isRefunded) onRefundClick(payment); },
            className: isRefunded ? 'text-[#cbd5e1] cursor-not-allowed' : 'text-red-500',
            disabled: isRefunded,
        },
        { icon: <DownloadIcon size={15} />, label: 'Download Receipt', onClick: () => setOpen(false), className: 'text-[#1e293b]' },
    ];

    return (
        <div className="relative flex justify-end" ref={ref}>
            <button onClick={() => setOpen(o => !o)} className="p-2 rounded-lg hover:bg-[#f1f5f9] transition-colors text-[#94a3b8] hover:text-[#1e293b]">
                <MoreVertical size={16} />
            </button>
            {open && (
                <div className="absolute right-0 mt-1 w-[180px] bg-white border border-[#e8ecf0] rounded-[16px] shadow-xl z-20 overflow-hidden py-1.5">
                    {menuItems.map((item, i) => (
                        <React.Fragment key={item.label}>
                            {i === 2 && <div className="my-1 border-t border-[#f1f5f9]" />}
                            <button onClick={item.onClick} disabled={item.disabled}
                                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium hover:bg-[#f8fafc] transition-colors ${item.className}`}>
                                {item.icon}{item.label}
                            </button>
                        </React.Fragment>
                    ))}
                </div>
            )}
        </div>
    );
};

const FinancePage = () => {
    const [financeSummary, setFinanceSummary] = useState(null);
    const [summaryLoading, setSummaryLoading] = useState(true);

    const [analytics, setAnalytics] = useState(null);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [timeFilter, setTimeFilter] = useState('This Month');
    const [statusTab, setStatusTab] = useState('All');
    const [refundTarget, setRefundTarget] = useState(null);
    const [refundLoading, setRefundLoading] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (type, text) => {
        setToast({ type, text });
        setTimeout(() => setToast(null), 5000);
    };

    const fetchFinanceData = useCallback(async () => {
        try {
            setLoading(true);
            const period = filterMap[timeFilter];
            const [analyticsRes, paymentsRes] = await Promise.all([
                getPlatformAnalytics(period),
                getBranchPayments(period),
            ]);
            setAnalytics(analyticsRes.data.data);
            const raw = paymentsRes.data.data;
            setPayments(Array.isArray(raw) ? raw : raw?.payments || []);
        } catch (error) {
            showToast('error', 'Failed to load finance data');
        } finally {
            setLoading(false);
        }
    }, [timeFilter]);
    useEffect(() => {
        getFinancialSummary()
            .then((res) => setFinanceSummary(res.data.data))
            .finally(() => setSummaryLoading(false));
    }, []);
    useEffect(() => { fetchFinanceData(); }, [fetchFinanceData]);

    const handleConfirmRefund = async () => {
        if (!refundTarget) return;
        try {
            setRefundLoading(true);
            await refundPayment(refundTarget.payment_id);
            setRefundTarget(null);
            showToast('success', 'The payment has been refunded.');
            fetchFinanceData();
        } catch (err) {
            const msg = err?.response?.data?.message || 'Refund failed. Please try again.';
            setRefundTarget(null);
            showToast('error', msg);
        } finally {
            setRefundLoading(false);
        }
    };

    const refundsCount = payments.filter(p => p.payment_status?.toUpperCase() === 'REFUNDED').length;
    const totalPaymentsCount = payments.length;
    const refundsAmount = analytics?.total_refunds_amount ?? 0;
    const activeSubscriptions = analytics?.total_active_businesses ?? analytics?.active_subscriptions ?? 0;

    const filteredPayments = payments.filter(p =>
        statusTab === 'All' ? true : p.payment_status?.toUpperCase() === statusTab.toUpperCase()
    );

    const statCards = [
        {
            icon: <DollarSign size={20} className="text-green-600" />,
            iconBg: 'bg-green-50',
            label: 'Monthly Revenue',
            value: formatCurrency(financeSummary?.monthly_revenue?.value || 0),
            sub: 'From subscription plans',
            trend: `${financeSummary?.monthly_revenue?.trend || 0}%`,
            trendUp: (financeSummary?.monthly_revenue?.trend || 0) >= 0,
        },
        {
            icon: <Calendar size={20} className="text-blue-500" />,
            iconBg: 'bg-blue-50',
            label: 'Active Subscriptions',
            value: financeSummary?.active_subscriptions?.value || 0,
            sub: 'Currently active',
            trend: `${financeSummary?.active_subscriptions?.trend || 0}%`,
            trendUp: (financeSummary?.active_subscriptions?.trend || 0) >= 0,
        },
        {
            icon: <RefreshCw size={20} className="text-orange-500" />,
            iconBg: 'bg-orange-50',
            label: 'Refunds',
            value: formatCurrency(financeSummary?.refunds?.value || 0),
            sub: `${financeSummary?.refunds?.count || 0} refunded payments`,
            trend: `${financeSummary?.refunds?.trend || 0}%`,
            trendUp: (financeSummary?.refunds?.trend || 0) >= 0,
        },
        {
            icon: <CreditCard size={20} className="text-purple-500" />,
            iconBg: 'bg-purple-50',
            label: 'Total Payments',
            value: financeSummary?.total_payments?.value || 0,
            sub: 'All transactions',
            trend: `${financeSummary?.total_payments?.trend || 0}%`,
            trendUp: (financeSummary?.total_payments?.trend || 0) >= 0,
        },
    ];

    return (
        <div className="p-[30px] bg-[#f8fafc] min-h-screen font-sans">

            <Toast msg={toast} onClose={() => setToast(null)} />

            {refundTarget && (
                <RefundModal
                    payment={refundTarget}
                    onConfirm={handleConfirmRefund}
                    onCancel={() => setRefundTarget(null)}
                    loading={refundLoading}
                />
            )}

            {/* Header */}
            <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-[#16a34a] p-3 text-white shadow-sm">
                        <DollarSign size={22} />
                    </div>
                    <div>
                        <h2 className="text-[26px] font-bold text-[#0f172a] leading-tight">Financial</h2>
                        <p className="text-[14px] text-[#64748b] mt-0.5">Track your platform revenue and payments</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 bg-white border border-[#e2e8f0] px-5 py-2.5 rounded-[12px] font-semibold text-[#1e293b] text-[14px] hover:bg-[#f8fafc] transition-colors shadow-sm">
                        <Filter size={16} /> Filter
                    </button>
                    <button className="flex items-center gap-2 bg-[#111827] text-white px-5 py-2.5 rounded-[12px] font-semibold text-[14px] hover:bg-black transition-colors shadow-sm">
                        <Download size={16} /> Export Report
                    </button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {statCards.map((card, i) => (
                    <div key={i} className="bg-white rounded-[20px] p-6 border border-[#f1f5f9] shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`${card.iconBg} p-2.5 rounded-[10px]`}>{card.icon}</div>
                            <span className="text-[13px] font-medium text-[#64748b]">{card.label}</span>
                        </div>
                        <div className="text-[28px] font-bold text-[#0f172a] tracking-tight leading-none mb-1">
                            {card.value}
                        </div>
                        <div className="flex items-center justify-between mt-2 flex-wrap gap-1">
                            <span className="text-[12px] text-[#94a3b8]">{card.sub}</span>
                            <span className={`text-[12px] font-semibold ${card.trendUp ? 'text-green-500' : 'text-red-500'}`}>
                                {card.trendUp ? '↑' : '↓'} {card.trend} vs last month
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Payments Table */}
            <div className="bg-white rounded-[24px] border border-[#f1f5f9] shadow-sm overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-8 py-6 border-b border-[#f8fafc]">
                    <h3 className="text-[17px] font-bold text-[#0f172a]">Recent Payments</h3>
                    <div className="flex gap-1 bg-[#f8fafc] p-1 rounded-[12px]">
                        {STATUS_TABS.map(tab => (
                            <button key={tab} onClick={() => setStatusTab(tab)}
                                className={`px-4 py-1.5 rounded-[10px] text-[13px] font-semibold transition-all
                                    ${statusTab === tab ? 'bg-blue-500 text-white shadow-sm' : 'text-[#64748b] hover:text-[#1e293b]'}`}>
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="py-20 text-center text-[#94a3b8] text-[14px]">Loading payments...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full table-fixed">
                            <thead>
                                <tr className="border-b border-[#f1f5f9]">
                                    {['Branch', 'Plan', 'Amount', 'Status', 'Payment Date', 'Actions'].map(h => (
                                        <th key={h} className={`py-4 px-6 text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider ${h === 'Actions' ? 'text-right' : 'text-left'}`}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPayments.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-16 text-center text-[#94a3b8] text-[14px]">No payments found.</td>
                                    </tr>
                                ) : filteredPayments.map((payment) => (
                                    <tr key={payment.payment_id} className="border-b border-[#f8fafc] hover:bg-[#fcfdfe] transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={`https://i.pravatar.cc/150?u=${payment.branch_id}`}
                                                    className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm"
                                                    alt=""
                                                />
                                                <span className="font-semibold text-[#1e293b] text-[14px]">{payment.business_name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-[14px] text-[#64748b]">{payment.plan_name || 'N/A'}</td>
                                        <td className="py-4 px-6 font-semibold text-[14px] text-[#1e293b]">{formatCurrency(payment.amount)}</td>
                                        <td className="py-4 px-6"><StatusBadge status={payment.payment_status} /></td>
                                        <td className="py-4 px-6 text-[14px] text-[#64748b]">
                                            {new Date(payment.paid_at).toLocaleDateString('en-US', {
                                                month: 'short', day: 'numeric', year: 'numeric',
                                                hour: '2-digit', minute: '2-digit',
                                            })}
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <ActionsMenu payment={payment} onRefundClick={setRefundTarget} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FinancePage;