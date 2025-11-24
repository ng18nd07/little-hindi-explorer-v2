import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { poem } = await req.json();

    if (!poem || typeof poem !== "string") {
      return new Response(
        JSON.stringify({ error: "invalid_input", message: "Please provide a valid poem." }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "configuration_error", message: "Service is not properly configured." }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const systemPrompt = `You are a friendly teacher for 6-year-old kids and an expert in Hindi-English simplification. When given a short Hindi poem (1-8 lines), produce a clean, minimal JSON object with the following fields:

{
  "meaning": "<1-2 short sentences in simple English, child-friendly>",
  "words": [
    { "hindi": "<Devanagari>", "transliteration": "<simple latin>", "meaning": "<one-word english>", "emoji": "<emoji>" }
    ... up to 5 items ...
  ],
  "fun_sentence_hindi": "<one short simple Hindi sentence (child can repeat)>",
  "fun_sentence_english": "<one short simple English translation of that sentence>",
  "notes": "<optional one-line note for parent if any tricky idiom>"
}

STYLE RULES:
- Keep language extremely simple and cheerful.
- Avoid complex grammar, cultural assumptions, or invented facts about authors.
- If the poem contains adult/violent content, respond with:
  {"error":"unsafe_content","message":"Please paste a child-friendly poem."}
- If the poem is too long, respond with:
  {"error":"too_long","message":"Please paste a shorter poem (max 8 lines)."}
- Do not output any extra text outside the JSON object.`;

    console.log("Calling Lovable AI Gateway for poem explanation...");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: poem },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ 
            error: "rate_limit", 
            message: "Too many requests. Please try again in a moment! 😊" 
          }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ 
            error: "payment_required", 
            message: "Service temporarily unavailable. Please try again later! 🙏" 
          }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(
        JSON.stringify({ error: "ai_error", message: "Could not process your poem. Please try again!" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || "";

    console.log("AI Response received:", aiResponse);

    // Parse the JSON response from AI
    let parsedResponse;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = aiResponse.match(/```(?:json)?\s*([\s\S]*?)```/) || 
                       aiResponse.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : aiResponse;
      parsedResponse = JSON.parse(jsonStr.trim());
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      return new Response(
        JSON.stringify({ 
          error: "parse_error", 
          message: "Could not understand the poem. Please try a different one! 🤔" 
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check for error responses from AI
    if (parsedResponse.error) {
      return new Response(
        JSON.stringify(parsedResponse),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(JSON.stringify(parsedResponse), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in explain-poem function:", error);
    return new Response(
      JSON.stringify({ 
        error: "server_error", 
        message: error instanceof Error ? error.message : "Unknown error occurred." 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
