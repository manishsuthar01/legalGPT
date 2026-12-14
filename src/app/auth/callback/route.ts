import { NextRequest } from "next/server";
import { workspacePath } from "@/features/auth/lib/redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const flowId = params.get("sb_flow_id");
  const destination = workspacePath(params.get("next"));
  const target = new URL("/login", request.url);
  target.searchParams.set("redirectTo", destination);
  target.searchParams.set("authError", params.get("error_code") === "identity_already_exists"
    ? "linked" : "callback");

  if (code && !params.has("error")) {
    const supabase = await createClient();
    const { error, data } = await supabase.auth.exchangeCodeForSession(
      code, flowId ? { flowId } : undefined
    );
    if (!error && data.session) {
      target.pathname = destination;
      target.search = "";
    }
  }

  // Keep the browser's origin even behind a reverse proxy.
  return new Response(null, {
    status: 303,
    headers: {
      Location: target.pathname + target.search,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
