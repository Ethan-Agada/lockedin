import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

interface RequestPayload {
  task_id: string;
  title: string;
  description?: string;
  user_context?: string;
}

interface AIResponse {
  ai_plan: {
    steps: Array<{ text: string; minutes: number }>;
    total_minutes: number;
  };
  ai_priority: number;
}

serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers":
          "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    // Parse request body
    const { task_id, title, description, user_context } =
      (await req.json()) as RequestPayload;

    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set");
    }

    if (!title) {
      throw new Error("Title is required");
    }

    // Construct the prompt
    const prompt = `You are an assistant that converts short task descriptions into a compact step-by-step plan and a priority score (0-100). Prioritize clarity and brevity.

Task title: ${title}
${description ? `Task description: ${description}` : ""}
${user_context ? `User context: ${user_context}` : ""}

Return a JSON object with this exact structure:
{
  "steps": [
    {"text": "step description here", "minutes": 15},
    {"text": "another step", "minutes": 30}
  ],
  "total_minutes": 45,
  "priority": 70
}

Guidelines:
- Priority should reflect urgency and importance (0-100)
- Steps should be actionable and specific
- Total minutes should be the sum of all step minutes
- Return ONLY valid JSON, no markdown formatting`;

    // Call Gemini API (now using gemini-2.5-pro)
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorData = await geminiResponse.text();
      throw new Error(`Gemini API error: ${errorData}`);
    }

    const geminiData = await geminiResponse.json();
    const content = geminiData.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    // Parse the JSON response
    let aiResult: any;
    try {
      // Remove markdown code blocks if present
      const cleanedContent = content
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      aiResult = JSON.parse(cleanedContent);
    } catch (parseError) {
      throw new Error(`Failed to parse Gemini response: ${parseError.message}`);
    }

    // Validate the response structure
    if (!aiResult.steps || !Array.isArray(aiResult.steps)) {
      throw new Error("Invalid Gemini response: missing steps array");
    }

    if (
      typeof aiResult.priority !== "number" ||
      aiResult.priority < 0 ||
      aiResult.priority > 100
    ) {
      throw new Error("Invalid Gemini response: priority must be 0-100");
    }

    // Calculate total_minutes if not provided
    const totalMinutes =
      aiResult.total_minutes ||
      aiResult.steps.reduce(
        (sum: number, step: any) => sum + (step.minutes || 0),
        0
      );

    const finalResult = {
      ai_plan: {
        steps: aiResult.steps,
        total_minutes: totalMinutes,
      },
      ai_priority: Math.round(aiResult.priority),
    };

    // Update the task in Supabase (optional - can be done from client too)
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    await supabase
      .from("tasks")
      .update({
        ai_plan: finalResult.ai_plan,
        ai_priority: finalResult.ai_priority,
      })
      .eq("id", task_id);

    return new Response(JSON.stringify(finalResult), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Error in generate-ai-plan function:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});
