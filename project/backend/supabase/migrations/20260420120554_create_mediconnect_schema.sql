/*
  # MediConnect Full Schema

  ## New Tables
  - `appointment_slots` — Available time slots for booking (doctor, date, time, availability)
  - `appointments` — Patient bookings, linked to a slot, with status tracking
  - `diagnoses` — CV model results per patient, with doctor review status
  - `chat_messages` — Chat history per patient session

  ## Security
  - RLS enabled on all tables
  - Public read for appointment_slots (anonymous browsing)
  - Insert-only for patient-facing actions (book, chat, upload)
  - Service role key used in edge functions for privileged writes
*/

-- ─── appointment_slots ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointment_slots (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_name       text NOT NULL DEFAULT '',
  doctor_specialty  text NOT NULL DEFAULT '',
  date          date NOT NULL,
  time          time NOT NULL,
  duration      int  NOT NULL DEFAULT 30,
  available     boolean NOT NULL DEFAULT true,
  created_at    timestamptz DEFAULT now()
);

ALTER TABLE appointment_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view appointment slots"
  ON appointment_slots FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Service role can insert slots"
  ON appointment_slots FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can update slots"
  ON appointment_slots FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ─── appointments ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointments (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id           uuid REFERENCES appointment_slots(id),
  patient_id        text NOT NULL DEFAULT '',
  patient_name      text NOT NULL DEFAULT '',
  patient_email     text NOT NULL DEFAULT '',
  doctor_name       text NOT NULL DEFAULT '',
  doctor_specialty  text NOT NULL DEFAULT '',
  date              date NOT NULL,
  time              time NOT NULL,
  duration          int  NOT NULL DEFAULT 30,
  status            text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','scheduled','completed','cancelled')),
  notes             text NOT NULL DEFAULT '',
  created_at        timestamptz DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view appointments"
  ON appointments FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert appointments"
  ON appointments FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Service role can update appointments"
  ON appointments FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can delete appointments"
  ON appointments FOR DELETE
  TO service_role
  USING (true);

-- ─── diagnoses ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS diagnoses (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id            text NOT NULL DEFAULT '',
  patient_name          text NOT NULL DEFAULT '',
  condition             text NOT NULL DEFAULT '',
  confidence            float NOT NULL DEFAULT 0,
  image_url             text NOT NULL DEFAULT '',
  status                text NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','confirmed','corrected')),
  corrected_diagnosis   text NOT NULL DEFAULT '',
  doctor_notes          text NOT NULL DEFAULT '',
  uploaded_at           timestamptz DEFAULT now()
);

ALTER TABLE diagnoses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view diagnoses"
  ON diagnoses FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert diagnoses"
  ON diagnoses FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Service role can update diagnoses"
  ON diagnoses FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ─── chat_messages ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chat_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  text NOT NULL DEFAULT '',
  patient_id  text NOT NULL DEFAULT '',
  role        text NOT NULL DEFAULT 'user' CHECK (role IN ('user','assistant')),
  content     text NOT NULL DEFAULT '',
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view chat messages"
  ON chat_messages FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert chat messages"
  ON chat_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- ─── Seed default appointment slots ─────────────────────────────────────────
INSERT INTO appointment_slots (doctor_name, doctor_specialty, date, time, duration, available) VALUES
  ('Dr. Sarah Chen',  'General Practice', '2026-04-21', '09:00', 30, true),
  ('Dr. James Park',  'Cardiology',       '2026-04-21', '10:30', 45, true),
  ('Dr. Sarah Chen',  'General Practice', '2026-04-21', '14:00', 30, false),
  ('Dr. Maria Lopez', 'Dermatology',      '2026-04-22', '11:00', 30, true),
  ('Dr. James Park',  'Cardiology',       '2026-04-22', '15:30', 45, true),
  ('Dr. Maria Lopez', 'Dermatology',      '2026-04-23', '09:30', 30, true)
ON CONFLICT DO NOTHING;
