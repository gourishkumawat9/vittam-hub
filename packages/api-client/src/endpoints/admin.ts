import type {
  AdminAccessStatus,
  AdminAuditEntry,
  AdminAuditFilters,
  AdminOverview,
  AdminPostListFilters,
  AdminPostSummary,
  AdminUserDetail,
  AdminUserListFilters,
  AdminUserSummary,
  ConnectionAcceptanceRate,
  PaginatedResult,
  PlatformTotals,
  RemovePostInput,
  SignupBucket,
  SignupsFilters,
  SuspendUserInput,
  SystemHealth,
  VerificationFunnelStage,
  VerificationOverview,
} from "@vittamhub/types";

import { apiRequest } from "../http";

/** `?a=1&b=x&b=y` from a filters object: lists repeat the key, undefined is left out. */
function toQuery(filters: object): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) value.forEach((v) => params.append(key, String(v)));
    else params.set(key, String(value));
  });
  return params.toString();
}

export const adminApi = {
  access: () => apiRequest<AdminAccessStatus>("/v1/admin/access"),
  overview: () => apiRequest<AdminOverview>("/v1/admin/overview"),
  systemHealth: () => apiRequest<SystemHealth>("/v1/admin/system-health"),
  verificationOverview: () => apiRequest<VerificationOverview>("/v1/admin/verification-overview"),
  totals: () => apiRequest<PlatformTotals>("/v1/admin/analytics/totals"),
  signups: (filters: SignupsFilters) =>
    apiRequest<SignupBucket[]>(`/v1/admin/analytics/signups?bucket=${filters.bucket}&limit=${filters.limit}`),
  connectionAcceptanceRate: () => apiRequest<ConnectionAcceptanceRate>("/v1/admin/analytics/connection-acceptance-rate"),
  verificationFunnel: () => apiRequest<VerificationFunnelStage[]>("/v1/admin/analytics/verification-funnel"),
  listUsers: (filters: AdminUserListFilters) => apiRequest<PaginatedResult<AdminUserSummary>>(`/v1/admin/users?${toQuery(filters)}`),
  user: (id: string) => apiRequest<AdminUserDetail>(`/v1/admin/users/${id}`),
  suspendUser: (id: string, input: SuspendUserInput) =>
    apiRequest<{ suspended: boolean }>(`/v1/admin/users/${id}/suspend`, { method: "POST", body: input }),
  restoreUser: (id: string) => apiRequest<{ suspended: boolean }>(`/v1/admin/users/${id}/restore`, { method: "POST" }),
  listPosts: (filters: AdminPostListFilters) => apiRequest<PaginatedResult<AdminPostSummary>>(`/v1/admin/posts?${toQuery(filters)}`),
  removePost: (id: string, input: RemovePostInput) =>
    apiRequest<{ removed: boolean }>(`/v1/admin/posts/${id}/remove`, { method: "POST", body: input }),
  activity: (filters: AdminAuditFilters) => apiRequest<PaginatedResult<AdminAuditEntry>>(`/v1/admin/activity?${toQuery(filters)}`),
};
