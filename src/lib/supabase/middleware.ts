// lib/supabase/middleware.ts
// Refreshes the auth session on every request — required for SSR auth to work

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: Do not remove this line — it refreshes the auth token
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Route protection: /graph and /onboarding require auth
  if (!user && (pathname.startsWith("/graph") || pathname.startsWith("/onboarding"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth";
    return NextResponse.redirect(url);
  }

  // If authenticated and hitting /onboarding, check if profile already exists
  if (user && pathname.startsWith("/onboarding")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("auth_id", user.id)
      .single();

    if (profile) {
      const url = request.nextUrl.clone();
      url.pathname = "/graph";
      return NextResponse.redirect(url);
    }
  }

  // If authenticated and hitting /auth, redirect to onboarding or graph
  if (user && pathname.startsWith("/auth") && !pathname.startsWith("/auth/callback")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("auth_id", user.id)
      .single();

    const url = request.nextUrl.clone();
    url.pathname = profile ? "/graph" : "/onboarding";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
