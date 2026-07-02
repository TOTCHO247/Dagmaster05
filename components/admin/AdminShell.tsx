"use client";

import { useState, useEffect, type ReactNode } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";

type Counts = {
  pendingApplications: number;
  newComplaints: number;
  pendingReviews: number;
};

export function AdminShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [counts, setCounts] = useState<Counts>({
    pendingApplications: 0,
    newComplaints: 0,
    pendingReviews: 0,
  });

  useEffect(() => {
    fetch("/api/admin/counts")
      .then((r) => r.json())
      .then((data) => setCounts(data))
      .catch(() => {});
  }, []);

  return (
    <div className="flex w-full h-full overflow-hidden">
      <AdminSidebar
        counts={counts}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AdminHeader onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
