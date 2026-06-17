import api from "./api";

// analytics
export const getPlatformAnalytics = (value = "this_year") =>
  api.get("/admin/analytics/platform", {
    params: { period: value },
  });

// payments
export const getBranchPayments = (
  period = "this_year",
  page = 1
) =>
  api.get("/admin/payments", {
    params: {
      period,
      page,
    },
  });

// payment details
export const getPaymentDetails = (paymentId) =>
  api.get(`/admin/payments/${paymentId}`);

// refund
export const refundPayment = (paymentId) =>
  api.post(`/admin/payments/${paymentId}/refund`);

// 
export const getFinancialSummary = () =>
  api.get("/admin/financial/summary");