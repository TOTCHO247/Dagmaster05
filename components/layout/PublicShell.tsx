"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
