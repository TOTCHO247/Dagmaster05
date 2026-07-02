export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { UrgentRequest } from "@/components/home/UrgentRequest";
import { Categories } from "@/components/home/Categories";
import { HowItWorks } from "@/components/home/HowItWorks";
import { FeaturedMasters } from "@/components/home/FeaturedMasters";
import { LatestRequests } from "@/components/home/LatestRequests";
import { Promotions } from "@/components/home/Promotions";
import { ForMasters } from "@/components/home/ForMasters";
import { Testimonials } from "@/components/home/Testimonials";
import { FAQ } from "@/components/home/FAQ";
import { CitiesSection } from "@/components/home/CitiesSection";

export const metadata: Metadata = {
  title: "Мастер 05 — проверенные мастера в Дагестане",
  description: "Найдите проверенного мастера в Дербенте, Махачкале, Каспийске и по всему Дагестану. Электрик, сантехник, грузчики, ремонт, уборка. Заявка бесплатно.",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <UrgentRequest />
      <Categories />
      <HowItWorks />
      <FeaturedMasters />
      <LatestRequests />
      <Promotions />
      <ForMasters />
      <CitiesSection />
      <Testimonials />
      <FAQ />
    </>
  );
}
