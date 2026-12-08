import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();
    await supabase.auth.signOut().catch(() => {});
  } catch {
    // Ignore errors during signOut
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete("guildclub_admin_session");
  response.cookies.delete("sb-test-admin");

  for (const cookie of req.cookies.getAll()) {
    if (cookie.name.startsWith("sb-")) {
      response.cookies.delete(cookie.name);
    }
  }

  return response;
}
