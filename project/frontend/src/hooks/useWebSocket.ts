import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import type { WebSocketMessage } from '../types';

type ConnectionStatus = 'connected' | 'disconnected' | 'error' | 'idle';

export function useWebSocket(_path: string = '/appointments') {
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);

  useEffect(() => {
    const channel = supabase
      .channel('realtime:appointments')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'appointments' },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          setLastMessage({
            type: 'appointment_booked',
            payload: {
              id: row.id as string,
              patientId: row.patient_id as string,
              patientName: row.patient_name as string,
              patientEmail: row.patient_email as string,
              doctorName: row.doctor_name as string,
              doctorSpecialty: row.doctor_specialty as string,
              date: row.date as string,
              time: (row.time as string).substring(0, 5),
              duration: row.duration as number,
              status: row.status as 'scheduled',
              notes: row.notes as string,
            },
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'appointment_slots' },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          setLastMessage({
            type: 'slot_update',
            payload: {
              id: row.id as string,
              doctorName: row.doctor_name as string,
              doctorSpecialty: row.doctor_specialty as string,
              date: row.date as string,
              time: (row.time as string).substring(0, 5),
              duration: row.duration as number,
              available: row.available as boolean,
            },
          });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setStatus('connected');
        else if (status === 'CLOSED') setStatus('disconnected');
        else if (status === 'CHANNEL_ERROR') setStatus('error');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { status, lastMessage, sendMessage: () => {} };
}
