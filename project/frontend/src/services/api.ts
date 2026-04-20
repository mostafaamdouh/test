import axios from 'axios';
import { FUNCTIONS_URL } from './supabase';
import type { Message, Appointment, AppointmentSlot, DiagnosisResult, Patient } from '../types';

const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const agentUrl = import.meta.env.VITE_LLM_AGENT_URL as string | undefined;

export const apiClient = axios.create({
  baseURL: FUNCTIONS_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${anonKey}`,
    'Apikey': anonKey,
  },
});

export const chatApi = {
  sendMessage: async (message: string, sessionId: string, patientId = 'patient_1'): Promise<Message> => {
    // Local-dev shortcut: call the Python agent directly (Supabase Edge Functions can't reach localhost).
    if (agentUrl) {
      const { data } = await axios.post(agentUrl, { message, session_id: sessionId, patient_id: patientId });
      return data;
    }

    const { data } = await apiClient.post('/chat', { message, session_id: sessionId, patient_id: patientId });
    return data;
  },
};

export const imageApi = {
  uploadImage: async (file: File, patientId: string): Promise<DiagnosisResult> => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('patient_id', patientId);
    formData.append('patient_name', 'John Patient');
    const { data } = await apiClient.post('/image-analysis', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${anonKey}`,
        'Apikey': anonKey,
      },
    });
    return data;
  },
  getDiagnoses: async (patientId: string): Promise<DiagnosisResult[]> => {
    const { data } = await apiClient.get(`/doctor/diagnoses?patient_id=${patientId}`);
    return data;
  },
};

export const appointmentApi = {
  getAvailableSlots: async (): Promise<AppointmentSlot[]> => {
    const { data } = await apiClient.get('/appointments/slots');
    return data;
  },
  bookAppointment: async (slotId: string, patientInfo: Partial<Appointment>): Promise<Appointment> => {
    const { data } = await apiClient.post('/appointments/book', {
      slot_id: slotId,
      patient_id: patientInfo.patientId,
      patient_name: patientInfo.patientName,
      patient_email: patientInfo.patientEmail,
    });
    return data;
  },
  getPatientAppointments: async (patientId: string): Promise<Appointment[]> => {
    const { data } = await apiClient.get(`/appointments/patient/${patientId}`);
    return data;
  },
  cancelAppointment: async (appointmentId: string): Promise<void> => {
    await apiClient.delete(`/appointments/${appointmentId}`);
  },
};

export const doctorApi = {
  getAllAppointments: async (): Promise<Appointment[]> => {
    const { data } = await apiClient.get('/doctor/appointments');
    return data;
  },
  updateAppointmentStatus: async (
    appointmentId: string,
    status: Appointment['status'],
    notes?: string
  ): Promise<Appointment> => {
    const { data } = await apiClient.patch(`/doctor/appointments/${appointmentId}`, { status, notes });
    return data;
  },
  getAllDiagnoses: async (): Promise<DiagnosisResult[]> => {
    const { data } = await apiClient.get('/doctor/diagnoses');
    return data;
  },
  confirmDiagnosis: async (diagnosisId: string, notes?: string): Promise<DiagnosisResult> => {
    const { data } = await apiClient.post(`/doctor/diagnoses/${diagnosisId}/confirm`, { notes });
    return data;
  },
  correctDiagnosis: async (
    diagnosisId: string,
    correctedDiagnosis: string,
    notes?: string
  ): Promise<DiagnosisResult> => {
    const { data } = await apiClient.post(`/doctor/diagnoses/${diagnosisId}/correct`, {
      corrected_diagnosis: correctedDiagnosis,
      notes,
    });
    return data;
  },
  getPatientHistory: async (patientId: string): Promise<Patient> => {
    const { data } = await apiClient.get(`/doctor/patients/${patientId}/history`);
    return data;
  },
  getAllPatients: async (): Promise<Patient[]> => {
    const { data } = await apiClient.get('/doctor/patients');
    return data;
  },
};
