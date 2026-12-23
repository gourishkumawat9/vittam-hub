"use client";

import type { AdminAuditFilters, AdminPostListFilters, AdminUserListFilters, RemovePostInput, SignupsFilters, SuspendUserInput } from "@vittamhub/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminApi } from "../endpoints/admin";

const adminKeys = {
  all: ["admin"] as const,
  access: ["admin", "access"] as const,
  overview: ["admin", "overview"] as const,
  systemHealth: ["admin", "system-health"] as const,
  verificationOverview: ["admin", "verification-overview"] as const,
  totals: ["admin", "totals"] as const,
  signups: (filters: SignupsFilters) => ["admin", "signups", filters] as const,
  connectionAcceptanceRate: ["admin", "connection-acceptance-rate"] as const,
  verificationFunnel: ["admin", "verification-funnel"] as const,
  users: (filters: AdminUserListFilters) => ["admin", "users", filters] as const,
  user: (id: string) => ["admin", "user", id] as const,
  posts: (filters: AdminPostListFilters) => ["admin", "posts", filters] as const,
  activity: (filters: AdminAuditFilters) => ["admin", "activity", filters] as const,
};

/** What this admin account still needs (admin list, confirmed email, two-step sign-in) before the panel opens. */
export function useAdminAccess(enabled = true) {
  return useQuery({ queryKey: adminKeys.access, queryFn: adminApi.access, enabled, retry: false, staleTime: 0 });
}

export function useAdminOverview(enabled = true) {
  return useQuery({ queryKey: adminKeys.overview, queryFn: adminApi.overview, enabled });
}

/** Live dependency status. Refetched on an interval so the panel reflects an outage without a manual reload. */
export function useSystemHealth() {
  return useQuery({
    queryKey: adminKeys.systemHealth,
    queryFn: adminApi.systemHealth,
    refetchInterval: 30_000,
    staleTime: 0,
  });
}

export function useVerificationOverview() {
  return useQuery({ queryKey: adminKeys.verificationOverview, queryFn: adminApi.verificationOverview });
}

export function usePlatformTotals() {
  return useQuery({ queryKey: adminKeys.totals, queryFn: adminApi.totals });
}

export function useSignups(filters: SignupsFilters) {
  return useQuery({ queryKey: adminKeys.signups(filters), queryFn: () => adminApi.signups(filters) });
}

export function useConnectionAcceptanceRate() {
  return useQuery({ queryKey: adminKeys.connectionAcceptanceRate, queryFn: adminApi.connectionAcceptanceRate });
}

export function useVerificationFunnel() {
  return useQuery({ queryKey: adminKeys.verificationFunnel, queryFn: adminApi.verificationFunnel });
}

export function useAdminUsers(filters: AdminUserListFilters) {
  return useQuery({
    queryKey: adminKeys.users(filters),
    queryFn: () => adminApi.listUsers(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useAdminUser(id: string | null) {
  return useQuery({ queryKey: adminKeys.user(id ?? ""), queryFn: () => adminApi.user(id!), enabled: !!id });
}

/** Suspending or restoring changes counts, lists and the activity log: refresh everything admin. */
export function useSuspendUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: SuspendUserInput }) => adminApi.suspendUser(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

export function useRestoreUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.restoreUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

export function useAdminPosts(filters: AdminPostListFilters) {
  return useQuery({
    queryKey: adminKeys.posts(filters),
    queryFn: () => adminApi.listPosts(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useAdminRemovePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RemovePostInput }) => adminApi.removePost(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["community"] });
    },
  });
}

export function useAdminActivity(filters: AdminAuditFilters) {
  return useQuery({
    queryKey: adminKeys.activity(filters),
    queryFn: () => adminApi.activity(filters),
    placeholderData: (previousData) => previousData,
  });
}
