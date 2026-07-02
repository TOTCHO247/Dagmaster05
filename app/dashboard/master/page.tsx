export const dynamic = "force-dynamic";

import { getRequests } from "@/lib/db/queries";
import MasterDashboardClient from "./MasterDashboardClient";

export default async function MasterDashboardPage() {
  const allRequests = await getRequests();
  return <MasterDashboardClient allRequests={allRequests} />;
}
