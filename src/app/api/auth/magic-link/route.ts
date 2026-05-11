// app/api/auth/magic-link/route.ts
// Send a magic link to the provided email

import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const { email } = await req.json();

  if (!email || !email.includes("@")) {
    return Response.json({ error: "Invalid email address" }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    console.error("Magic link error:", error);
    return Response.json(
      { error: "Failed to send magic link" },
      { status: 500 }
    );
  }

  return Response.json({ success: true });
}
