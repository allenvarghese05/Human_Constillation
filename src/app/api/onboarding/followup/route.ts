// app/api/onboarding/followup/route.ts
// Generate AI follow-up question based on user's obsession answer

import { createClient } from "@/lib/supabase/server";
import OpenAI from "openai";

const FALLBACK_QUESTIONS = [
  "What draws you to it — the process or the outcome?",
  "Is it something you do or something you think about?",
  "What would you miss most if it disappeared from your life?",
];

export async function POST(req: Request) {
  // Auth check
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { obsession } = await req.json();

  if (!obsession) {
    return Response.json(
      { error: "Missing obsession field" },
      { status: 400 }
    );
  }

  try {
    const openai = new OpenAI();
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 60,
      messages: [
        {
          role: "system",
          content: `You generate ONE thoughtful follow-up question to help understand someone's identity. 
The question should feel like a curious friend asking, not a survey or therapist.
Max 15 words. Return ONLY the question. No explanation. No quotation marks.`,
        },
        {
          role: "user",
          content: `Someone was asked "What are you most obsessed with right now?" and answered: "${obsession}"
Generate one follow-up question.`,
        },
      ],
    });

    const question = completion.choices[0].message.content?.trim();

    if (!question) throw new Error("Empty response");

    return Response.json({ question });
  } catch (err) {
    console.error("Follow-up generation error:", err);
    const fallback =
      FALLBACK_QUESTIONS[Math.floor(Math.random() * FALLBACK_QUESTIONS.length)];
    return Response.json({ question: fallback }, { status: 200 });
  }
}
