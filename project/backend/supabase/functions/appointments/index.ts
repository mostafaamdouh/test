import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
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
    const path = url.pathname.replace(/^\/appointments/, "");

    // GET /appointments/slots — list available slots
    if (req.method === "GET" && path === "/slots") {
      const { data, error } = await supabase
        .from("appointment_slots")
        .select("*")
        .order("date", { ascending: true })
        .order("time", { ascending: true });

      if (error) throw error;

      const slots = (data || []).map((s) => ({
        id: s.id,
        doctorName: s.doctor_name,
        doctorSpecialty: s.doctor_specialty,
        date: s.date,
        time: s.time.substring(0, 5),
        duration: s.duration,
        available: s.available,
      }));

      return new Response(JSON.stringify(slots), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // POST /appointments/book — book an appointment
    if (req.method === "POST" && path === "/book") {
      const body = await req.json();
      const { slot_id, patient_id, patient_name, patient_email } = body;

      if (!slot_id) {
        return new Response(JSON.stringify({ error: "slot_id is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Fetch slot info
      const { data: slot, error: slotError } = await supabase
        .from("appointment_slots")
        .select("*")
        .eq("id", slot_id)
        .eq("available", true)
        .maybeSingle();

      if (slotError || !slot) {
        return new Response(JSON.stringify({ error: "Slot not available" }), {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Mark slot as unavailable
      await supabase
        .from("appointment_slots")
        .update({ available: false })
        .eq("id", slot_id);

      // Create appointment
      const { data: appointment, error: apptError } = await supabase
        .from("appointments")
        .insert({
          slot_id,
          patient_id: patient_id || "anonymous",
          patient_name: patient_name || "Unknown",
          patient_email: patient_email || "",
          doctor_name: slot.doctor_name,
          doctor_specialty: slot.doctor_specialty,
          date: slot.date,
          time: slot.time,
          duration: slot.duration,
          status: "scheduled",
        })
        .select()
        .maybeSingle();

      if (apptError) throw apptError;

      return new Response(
        JSON.stringify({
          id: appointment!.id,
          patientId: appointment!.patient_id,
          patientName: appointment!.patient_name,
          patientEmail: appointment!.patient_email,
          doctorName: appointment!.doctor_name,
          doctorSpecialty: appointment!.doctor_specialty,
          date: appointment!.date,
          time: appointment!.time.substring(0, 5),
          duration: appointment!.duration,
          status: appointment!.status,
          notes: appointment!.notes,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // GET /appointments/patient/:id — get appointments for a patient
    if (req.method === "GET" && path.startsWith("/patient/")) {
      const patientId = path.replace("/patient/", "");
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .eq("patient_id", patientId)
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

    // DELETE /appointments/:id — cancel appointment
    if (req.method === "DELETE" && path.length > 1) {
      const appointmentId = path.replace("/", "");

      const { data: appt } = await supabase
        .from("appointments")
        .select("slot_id")
        .eq("id", appointmentId)
        .maybeSingle();

      await supabase
        .from("appointments")
        .update({ status: "cancelled" })
        .eq("id", appointmentId);

      if (appt?.slot_id) {
        await supabase
          .from("appointment_slots")
          .update({ available: true })
          .eq("id", appt.slot_id);
      }

      return new Response(JSON.stringify({ success: true }), {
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
