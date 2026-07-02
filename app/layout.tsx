import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: {
    default: "Мастер 05 — проверенные мастера в Дагестане",
    template: "%s | Мастер 05",
  },
  description:
    "Найдите проверенного мастера в Дагестане за пару минут. Электрик, сантехник, грузчики, сборка мебели, ремонт квартир. Оставьте заявку бесплатно.",
  keywords: ["мастер", "дагестан", "дербент", "махачкала", "электрик", "сантехник", "ремонт", "услуги"],
  openGraph: {
    title: "Мастер 05 — проверенные мастера в Дагестане",
    description: "Оставьте заявку бесплатно — мастера сами предложат цену",
    locale: "ru_RU",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="antialiased min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
        <PublicShell>
          <Footer />
          <MobileNav />
        </PublicShell>
      </body>
    </html>
  );
}
