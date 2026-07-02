export const dynamic = "force-dynamic";

import { getMasters, getCategories } from "@/lib/db/queries";
import MastersClient from "./MastersClient";

export default async function MastersPage() {
  const [masters, categories] = await Promise.all([getMasters(), getCategories()]);
  return <MastersClient initialMasters={masters} categories={categories} />;
}
