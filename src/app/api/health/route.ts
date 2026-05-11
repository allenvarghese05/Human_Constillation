// app/api/health/route.ts
// Test endpoint to verify Supabase connectivity
// Phase 0 Definition of Done: "Can successfully write and read from Supabase in a test API route"

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // Test 1: Check if we can connect and query the profiles table
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .limit(1);

    if (error) {
      return NextResponse.json(
        {
          status: "error",
          message: "Supabase query failed",
          error: error.message,
          hint: error.hint,
        },
        { status: 500 }
      );
    }

    // Test 2: Check auth session (should be null for unauthenticated request)
    const {
      data: { user },
    } = await supabase.auth.getUser();

    return NextResponse.json({
      status: "ok",
      supabase_connected: true,
      profiles_table_exists: true,
      profiles_count: data?.length ?? 0,
      auth_user: user?.id ?? null,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        message: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
