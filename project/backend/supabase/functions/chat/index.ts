import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { message, session_id, patient_id } = await req.json();

    if (!message || !session_id) {
      return new Response(
        JSON.stringify({ error: "message and session_id are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Store user message
    await supabase.from("chat_messages").insert({
      session_id,
      patient_id: patient_id || "anonymous",
      role: "user",
      content: message,
    });

    // ─────────────────────────────────────────────────────────────────────────
    // INTEGRATE YOUR LLM AGENT HERE
    //
    // Replace this block with a call to your agent endpoint, for example:
    //
    //   const agentResponse = await fetch("http://your-agent-url/chat", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ message, session_id, patient_id }),
    //   });
    //   const agentData = await agentResponse.json();
    //   const assistantContent = agentData.response;
    //
    // ─────────────────────────────────────────────────────────────────────────
    const AGENT_URL = Deno.env.get("LLM_AGENT_URL");
    let assistantContent: string;

    if (AGENT_URL) {
      const agentRes = await fetch(AGENT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, session_id, patient_id }),
      });
      const agentData = await agentRes.json();
      assistantContent = agentData.response || agentData.content || agentData.message || "No response from agent.";
    } else {
      // Placeholder response — remove once your agent is integrated
      assistantContent =
        `Thank you for your message. This is a placeholder response. ` +
        `Connect your LLM agent by setting the LLM_AGENT_URL environment variable in Supabase Edge Function secrets. ` +
        `Your message was: "${message}"`;
    }

    // Store assistant message
    const { data: savedMsg } = await supabase
      .from("chat_messages")
      .insert({
        session_id,
        patient_id: patient_id || "anonymous",
        role: "assistant",
        content: assistantContent,
      })
      .select()
      .maybeSingle();

    return new Response(
      JSON.stringify({
        id: savedMsg?.id || crypto.randomUUID(),
        role: "assistant",
        content: assistantContent,
        timestamp: savedMsg?.created_at || new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
