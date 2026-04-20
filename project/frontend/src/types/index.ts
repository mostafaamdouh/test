export type UserRole = 'patient' | 'doctor';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface DiagnosisResult {
  id: string;
  condition: string;
  confidence: number;
  imageUrl: string;
  uploadedAt: Date;
  status: 'pending' | 'confirmed' | 'corrected';
  correctedDiagnosis?: string;
  doctorNotes?: string;
  patientId: string;
  patientName: string;
}

export interface AppointmentSlot {
  id: string;
  doctorName: string;
  doctorSpecialty: string;
  date: string;
  time: string;
  duration: number;
  available: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  doctorSpecialty: string;
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'pending';
  notes?: string;
  diagnosisId?: string;
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  appointments: Appointment[];
  diagnoses: DiagnosisResult[];
  chatHistory: Message[];
}

export interface WebSocketMessage {
  type: 'slot_update' | 'appointment_booked' | 'appointment_cancelled' | 'ping';
  payload?: AppointmentSlot | Appointment | null;
}
