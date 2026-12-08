import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { verifyAdminUser } from "@/lib/supabase/auth-guard";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email address and password are required." },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Invalid login credentials. Please try again." },
        { status: 401 }
      );
    }

    const authResult = await verifyAdminUser({
      id: data.user.id,
      email: data.user.email,
    });

    if (!authResult.authorized) {
      await supabase.auth.signOut().catch(() => {});
      return NextResponse.json(
        {
          error:
            "Access Denied: This account does not possess staff or administrator credentials for Guild Club.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      admin: authResult.admin,
    });
  } catch (err: any) {
    console.error("Login API error:", err);
    return NextResponse.json(
      { error: err?.message || "Unable to complete sign-in. Please try again." },
      { status: 500 }
    );
  }
}
