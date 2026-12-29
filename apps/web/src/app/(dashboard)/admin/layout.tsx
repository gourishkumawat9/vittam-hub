import type { Metadata } from "next";

import { AdminGate } from "@/components/dashboard/admin/AdminGate";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/**
 * Every admin page sits behind three locks. The middleware sends any other
 * role away from /admin; AdminGate asks the API whether this account may use
 * the panel and explains what's missing; and the API checks every admin
 * request on its own (AdminAccessGuard), which is the lock that matters.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminGate>{children}</AdminGate>;
}
