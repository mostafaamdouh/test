import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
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

    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/doctor/, "");

    // GET /doctor/appointments — all appointments
    if (req.method === "GET" && path === "/appointments") {
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .order("date", { ascending: false });

      if (error) throw error;

      const appointments = (data || []).map((a) => ({
        id: a.id,
        patientId: a.patient_id,
        patientName: a.patient_name,
        patientEmail: a.patient_email,
        doctorName: a.doctor_name,
        doctorSpecialty: a.doctor_specialty,
        date: a.date,
        time: a.time.substring(0, 5),
        duration: a.duration,
        status: a.status,
        notes: a.notes,
      }));

      return new Response(JSON.stringify(appointments), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // PATCH /doctor/appointments/:id — update appointment status
    if (req.method === "PATCH" && path.startsWith("/appointments/")) {
      const appointmentId = path.replace("/appointments/", "");
      const { status, notes } = await req.json();

      const { data, error } = await supabase
        .from("appointments")
        .update({ status, notes })
        .eq("id", appointmentId)
        .select()
        .maybeSingle();

      if (error) throw error;

      return new Response(
        JSON.stringify({
          id: data!.id,
          patientId: data!.patient_id,
          patientName: data!.patient_name,
          doctorName: data!.doctor_name,
          date: data!.date,
          time: data!.time.substring(0, 5),
          status: data!.status,
          notes: data!.notes,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // GET /doctor/diagnoses — all diagnoses
    if (req.method === "GET" && path === "/diagnoses") {
      const { data, error } = await supabase
        .from("diagnoses")
        .select("*")
        .order("uploaded_at", { ascending: false });

      if (error) throw error;

      const diagnoses = (data || []).map((d) => ({
        id: d.id,
        patientId: d.patient_id,
        patientName: d.patient_name,
        condition: d.condition,
        confidence: d.confidence,
        imageUrl: d.image_url,
        uploadedAt: d.uploaded_at,
        status: d.status,
        correctedDiagnosis: d.corrected_diagnosis,
        doctorNotes: d.doctor_notes,
      }));

      return new Response(JSON.stringify(diagnoses), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // POST /doctor/diagnoses/:id/confirm — confirm a diagnosis
    if (req.method === "POST" && path.match(/^\/diagnoses\/[^/]+\/confirm$/)) {
      const diagnosisId = path.split("/")[2];
      const { notes } = await req.json();

      const { data, error } = await supabase
        .from("diagnoses")
        .update({ status: "confirmed", doctor_notes: notes || "" })
        .eq("id", diagnosisId)
        .select()
        .maybeSingle();

      if (error) throw error;

      return new Response(
        JSON.stringify({
          id: data!.id,
          condition: data!.condition,
          confidence: data!.confidence,
          status: data!.status,
          doctorNotes: data!.doctor_notes,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST /doctor/diagnoses/:id/correct — correct a diagnosis (triggers online learning)
    if (req.method === "POST" && path.match(/^\/diagnoses\/[^/]+\/correct$/)) {
      const diagnosisId = path.split("/")[2];
      const { corrected_diagnosis, notes } = await req.json();

      if (!corrected_diagnosis) {
        return new Response(
          JSON.stringify({ error: "corrected_diagnosis is required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data, error } = await supabase
        .from("diagnoses")
        .update({
          status: "corrected",
          corrected_diagnosis,
          doctor_notes: notes || "",
        })
        .eq("id", diagnosisId)
        .select()
        .maybeSingle();

      if (error) throw error;

      // ───────────────────────────────────────────────────────────────────────
      // TRIGGER ONLINE LEARNING FOR YOUR CV MODEL HERE
      //
      // Replace this block with a call to your CV model's online learning endpoint:
      //
      //   const learnRes = await fetch("http://your-cv-model-url/learn", {
      //     method: "POST",
      //     headers: { "Content-Type": "application/json" },
      //     body: JSON.stringify({
      //       image_url: data.image_url,
      //       original_label: data.condition,
      //       corrected_label: corrected_diagnosis,
      //       diagnosis_id: diagnosisId,
      //     }),
      //   });
      //
      // ───────────────────────────────────────────────────────────────────────
      const CV_LEARN_URL = Deno.env.get("CV_LEARN_URL");
      if (CV_LEARN_URL && data) {
        await fetch(CV_LEARN_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image_url: data.image_url,
            original_label: data.condition,
            corrected_label: corrected_diagnosis,
            diagnosis_id: diagnosisId,
          }),
        }).catch(() => {});
      }

      return new Response(
        JSON.stringify({
          id: data!.id,
          condition: data!.condition,
          correctedDiagnosis: data!.corrected_diagnosis,
          status: data!.status,
          doctorNotes: data!.doctor_notes,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // GET /doctor/patients — all patients (unique patient_ids from appointments + diagnoses)
    if (req.method === "GET" && path === "/patients") {
      const { data: appts } = await supabase
        .from("appointments")
        .select("patient_id, patient_name, patient_email");

      const { data: diags } = await supabase
        .from("diagnoses")
        .select("patient_id, patient_name");

      const patientMap = new Map<string, { id: string; name: string; email: string }>();
      for (const a of appts || []) {
        if (!patientMap.has(a.patient_id)) {
          patientMap.set(a.patient_id, { id: a.patient_id, name: a.patient_name, email: a.patient_email });
        }
      }
      for (const d of diags || []) {
        if (!patientMap.has(d.patient_id)) {
          patientMap.set(d.patient_id, { id: d.patient_id, name: d.patient_name, email: "" });
        }
      }

      const patients = Array.from(patientMap.values()).map((p) => ({
        id: p.id,
        name: p.name,
        email: p.email,
        phone: "",
        dateOfBirth: "",
        appointments: [],
        diagnoses: [],
        chatHistory: [],
      }));

      return new Response(JSON.stringify(patients), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // GET /doctor/patients/:id/history — full history for one patient
    if (req.method === "GET" && path.match(/^\/patients\/[^/]+\/history$/)) {
      const patientId = path.split("/")[2];

      const [{ data: appts }, { data: diags }, { data: msgs }] = await Promise.all([
        supabase.from("appointments").select("*").eq("patient_id", patientId).order("date", { ascending: false }),
        supabase.from("diagnoses").select("*").eq("patient_id", patientId).order("uploaded_at", { ascending: false }),
        supabase.from("chat_messages").select("*").eq("patient_id", patientId).order("created_at", { ascending: true }),
      ]);

      const patient = {
        id: patientId,
        name: appts?.[0]?.patient_name || diags?.[0]?.patient_name || "Unknown",
        email: appts?.[0]?.patient_email || "",
        phone: "",
        dateOfBirth: "",
        appointments: (appts || []).map((a) => ({
          id: a.id,
          patientId: a.patient_id,
          patientName: a.patient_name,
          patientEmail: a.patient_email,
          doctorName: a.doctor_name,
          doctorSpecialty: a.doctor_specialty,
          date: a.date,
          time: a.time.substring(0, 5),
          duration: a.duration,
          status: a.status,
          notes: a.notes,
        })),
        diagnoses: (diags || []).map((d) => ({
          id: d.id,
          patientId: d.patient_id,
          patientName: d.patient_name,
          condition: d.condition,
          confidence: d.confidence,
          imageUrl: d.image_url,
          uploadedAt: d.uploaded_at,
          status: d.status,
          correctedDiagnosis: d.corrected_diagnosis,
          doctorNotes: d.doctor_notes,
        })),
        chatHistory: (msgs || []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: m.created_at,
        })),
      };

      return new Response(JSON.stringify(patient), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
