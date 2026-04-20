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

    const formData = await req.formData();
    const imageFile = formData.get("image") as File | null;
    const patientId = formData.get("patient_id") as string || "anonymous";
    const patientName = formData.get("patient_name") as string || "Unknown Patient";

    if (!imageFile) {
      return new Response(
        JSON.stringify({ error: "image file is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Upload image to Supabase Storage
    const fileName = `${patientId}/${Date.now()}_${imageFile.name}`;
    const imageBytes = await imageFile.arrayBuffer();

    const { data: storageData, error: storageError } = await supabase.storage
      .from("diagnosis-images")
      .upload(fileName, imageBytes, {
        contentType: imageFile.type,
        upsert: false,
      });

    let imageUrl = "";
    if (!storageError && storageData) {
      const { data: urlData } = supabase.storage
        .from("diagnosis-images")
        .getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // INTEGRATE YOUR COMPUTER VISION MODEL HERE
    //
    // Replace this block with a call to your CV model endpoint, for example:
    //
    //   const cvResponse = await fetch("http://your-cv-model-url/predict", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ image_url: imageUrl, patient_id: patientId }),
    //   });
    //   const cvData = await cvResponse.json();
    //   const condition = cvData.condition;
    //   const confidence = cvData.confidence;
    //
    // ─────────────────────────────────────────────────────────────────────────
    const CV_MODEL_URL = Deno.env.get("CV_MODEL_URL");
    let condition = "Pending CV Model Analysis";
    let confidence = 0;

    if (CV_MODEL_URL) {
      const cvRes = await fetch(CV_MODEL_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_url: imageUrl, patient_id: patientId }),
      });
      const cvData = await cvRes.json();
      condition = cvData.condition || cvData.diagnosis || cvData.label || "Unknown";
      confidence = cvData.confidence ?? cvData.score ?? 0;
    } else {
      // Placeholder — remove once your CV model is integrated
      condition = "CV Model Not Connected";
      confidence = 0;
    }

    // Save diagnosis result to DB
    const { data: diagnosis } = await supabase
      .from("diagnoses")
      .insert({
        patient_id: patientId,
        patient_name: patientName,
        condition,
        confidence,
        image_url: imageUrl,
        status: "pending",
      })
      .select()
      .maybeSingle();

    return new Response(
      JSON.stringify({
        id: diagnosis?.id || crypto.randomUUID(),
        condition,
        confidence,
        imageUrl: imageUrl,
        uploadedAt: diagnosis?.uploaded_at || new Date().toISOString(),
        status: "pending",
        patientId,
        patientName,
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
