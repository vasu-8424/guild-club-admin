import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = createServerSupabaseClient();
    await supabase.auth.signOut().catch(() => {});
  } catch {
    // Ignore errors during signOut
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete("guildclub_admin_session");
  response.cookies.delete("sb-test-admin");
  return response;
}
