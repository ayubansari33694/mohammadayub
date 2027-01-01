import { getSoon } from "@/lib/soon";

/** proxy.ts asks this before every page. Static; rebuilt when the admin presses the switch. */
export const dynamic = "force-static";
export async function GET() {
  return Response.json({ soon: await getSoon() });
}
