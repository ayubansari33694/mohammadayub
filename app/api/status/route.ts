import { getSoon } from "@/lib/soon";

/**
 * proxy.ts asks this before every page. The answer is cached (lib/soon.ts) and renewed when the admin presses the switch.
 * Read only on the live site, never while building, so a storage hiccup cannot stop a deployment.
 */
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    return Response.json({ soon: await getSoon() }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("switch state could not be read", e);
    return Response.json({ error: "unavailable" }, { status: 503 }); // the gate keeps the last known state
  }
}
