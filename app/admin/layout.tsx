import { AdminGate } from "./AdminGate";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata = {
  title: "Панель управления — Мастер 05",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGate>
      <AdminShell>{children}</AdminShell>
    </AdminGate>
  );
}
