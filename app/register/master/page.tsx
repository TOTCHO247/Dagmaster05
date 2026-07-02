export const dynamic = "force-dynamic";

import { getCategories } from "@/lib/db/queries";
import RegisterMasterClient from "./RegisterMasterClient";

export default async function RegisterMasterPage() {
  const categories = await getCategories();
  return <RegisterMasterClient categories={categories} />;
}
