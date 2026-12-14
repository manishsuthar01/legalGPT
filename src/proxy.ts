import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // The contract handlers verify getUser() directly. Avoid an extra auth round trip
  // for every request and never create guests on marketing link prefetch.
  matcher: ["/login", "/signup", "/app/:path*"],
};
