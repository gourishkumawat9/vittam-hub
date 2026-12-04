"use client";

import { useCurrentUser } from "@vittamhub/api-client";
import type { UserRole } from "@vittamhub/types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { canSeeRole } from "@/lib/visibility";

/**
 * For a page about one member of `role`: sends a viewer who can't see that
 * role yet (a founder, until FOUNDER_VISIBLE_ROLES lists it) to `redirectTo`,
 * and says so, so the page renders nothing meanwhile. Done here rather than in
 * the middleware because demo founders keep seeing these pages as a preview,
 * and only the signed-in user record knows who is a demo account.
 */
export function useHiddenFromViewer(role: UserRole, redirectTo: string): boolean {
  const { data: user } = useCurrentUser();
  const router = useRouter();
  const hidden = !!user && !canSeeRole(user, role);
  useEffect(() => {
    if (hidden) router.replace(redirectTo);
  }, [hidden, redirectTo, router]);
  return hidden;
}
