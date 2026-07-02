export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { getCategories } from "@/lib/db/queries";
import { CreateRequestForm } from "./CreateRequestForm";

export default async function CreateRequestPage() {
  const categories = await getCategories();

  return (
    <Suspense fallback={
      <div className="max-w-xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-48" />
          <div className="h-4 bg-slate-200 rounded w-32" />
          <div className="h-64 bg-slate-200 rounded-2xl" />
        </div>
      </div>
    }>
      <CreateRequestForm categories={categories} />
    </Suspense>
  );
}
