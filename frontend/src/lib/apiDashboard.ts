import { request } from "./apiClient";
import type {
  DashboardStats,
  DashboardTrends,
  ReviewPools,
} from "./apiTypes";

export const authDashboardApi = {
  login: (password: string) =>
    request<{ token: string }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    }),
  dashboardStats: () => request<DashboardStats>("/api/v1/dashboard/stats"),
  dashboardTrends: (days = 14) =>
    request<DashboardTrends>(`/api/v1/dashboard/trends?days=${days}`),
  reviewPools: () => request<ReviewPools>("/api/v1/dashboard/review-pools"),
};
