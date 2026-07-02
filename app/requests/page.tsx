export const dynamic = "force-dynamic";

import { getRequests } from "@/lib/db/queries";
import RequestsClient from "./RequestsClient";

export default async function RequestsPage() {
  const requests = await getRequests();
  return <RequestsClient initialRequests={requests} />;
}
