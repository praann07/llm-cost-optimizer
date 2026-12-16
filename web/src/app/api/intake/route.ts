import { createIntakePostHandler } from "@/lib/server/intake-handler";

export const runtime = "nodejs";
// Allow the provider call (up to 25 s) plus guard round trips.
export const maxDuration = 40;
export const POST = createIntakePostHandler();
