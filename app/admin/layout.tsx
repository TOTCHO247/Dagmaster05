import { headers } from "next/headers";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata = {
  title: "Панель управления — Мастер 05",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = (await headers()).get("x-pathname") ?? "";

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="fixed inset-0 z-[60] bg-slate-50 overflow-hidden flex">
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
