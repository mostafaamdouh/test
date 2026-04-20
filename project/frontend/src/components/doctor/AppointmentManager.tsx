import { useState, useEffect } from 'react';
import { Calendar, Clock, User, CheckCircle, XCircle, Search, Filter, Wifi, WifiOff } from 'lucide-react';
import { doctorApi } from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import type { Appointment } from '../../types';

const DEMO_APPOINTMENTS: Appointment[] = [
  { id: 'apt_1', patientId: 'p1', patientName: 'John Patient', patientEmail: 'john@example.com', doctorName: 'Dr. Sarah Chen', doctorSpecialty: 'General Practice', date: '2026-04-19', time: '11:00', duration: 30, status: 'scheduled', notes: 'Annual checkup' },
  { id: 'apt_2', patientId: 'p2', patientName: 'Alice Brown', patientEmail: 'alice@example.com', doctorName: 'Dr. James Park', doctorSpecialty: 'Cardiology', date: '2026-04-19', time: '14:30', duration: 45, status: 'pending' },
  { id: 'apt_3', patientId: 'p3', patientName: 'Robert Kim', patientEmail: 'robert@example.com', doctorName: 'Dr. Maria Lopez', doctorSpecialty: 'Dermatology', date: '2026-04-20', time: '09:30', duration: 30, status: 'scheduled' },
  { id: 'apt_4', patientId: 'p4', patientName: 'Emma Wilson', patientEmail: 'emma@example.com', doctorName: 'Dr. Sarah Chen', doctorSpecialty: 'General Practice', date: '2026-04-20', time: '11:00', duration: 30, status: 'completed', notes: 'Follow-up required' },
  { id: 'apt_5', patientId: 'p5', patientName: 'Michael Davis', patientEmail: 'michael@example.com', doctorName: 'Dr. James Park', doctorSpecialty: 'Cardiology', date: '2026-04-21', time: '10:00', duration: 45, status: 'cancelled' },
];

const statusConfig = {
  scheduled: { label: 'Scheduled', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  pending: { label: 'Pending', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  completed: { label: 'Completed', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'Cancelled', color: 'bg-red-50 text-red-600 border-red-200' },
};

export default function AppointmentManager() {
  const [appointments, setAppointments] = useState<Appointment[]>(DEMO_APPOINTMENTS);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<Appointment['status'] | 'all'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { status: wsStatus, lastMessage } = useWebSocket('/appointments');

  useEffect(() => {
    doctorApi.getAllAppointments().then(setAppointments).catch(() => {});
  }, []);

  useEffect(() => {
    if (lastMessage?.type === 'appointment_booked' && lastMessage.payload) {
      const newAppt = lastMessage.payload as Appointment;
      setAppointments((prev) => {
        const exists = prev.find((a) => a.id === newAppt.id);
        return exists ? prev : [newAppt, ...prev];
      });
    }
  }, [lastMessage]);

  const updateStatus = async (id: string, status: Appointment['status'], notes?: string) => {
    setUpdatingId(id);
    try {
      await doctorApi.updateAppointmentStatus(id, status, notes);
    } catch {
      // demo update
    } finally {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status, notes: notes ?? a.notes } : a))
      );
      setUpdatingId(null);
    }
  };

  const filtered = appointments.filter((a) => {
    const matchSearch =
      a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.doctorName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filterStatus === 'all' || a.status === filterStatus;
    return matchSearch && matchFilter;
  });

  const counts = {
    all: appointments.length,
    scheduled: appointments.filter((a) => a.status === 'scheduled').length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
    cancelled: appointments.filter((a) => a.status === 'cancelled').length,
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-6 py-5 bg-white border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <Calendar size={20} className="text-emerald-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">All Appointments</h2>
            <p className="text-xs text-gray-500">{appointments.length} total appointments</p>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border ${
          wsStatus === 'connected'
            ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
            : 'text-gray-500 bg-gray-50 border-gray-200'
        }`}>
          {wsStatus === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
          {wsStatus === 'connected' ? 'Live' : 'Offline'}
        </div>
      </div>

      <div className="px-6 py-4 bg-white border-b border-gray-100 space-y-3">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:border-emerald-300 focus:bg-white transition-all"
            />
          </div>
          <div className="relative">
            <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as Appointment['status'] | 'all')}
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:border-emerald-300 appearance-none cursor-pointer"
            >
              <option value="all">All ({counts.all})</option>
              <option value="pending">Pending ({counts.pending})</option>
              <option value="scheduled">Scheduled ({counts.scheduled})</option>
              <option value="completed">Completed ({counts.completed})</option>
              <option value="cancelled">Cancelled ({counts.cancelled})</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Calendar size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No appointments found</p>
          </div>
        ) : (
          filtered.map((apt) => (
            <div key={apt.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <User size={18} className="text-gray-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{apt.patientName}</p>
                    <p className="text-xs text-gray-500">{apt.patientEmail}</p>
                    <div className="flex gap-3 mt-2">
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <User size={12} />
                        {apt.doctorName} &middot; {apt.doctorSpecialty}
                      </div>
                    </div>
                    <div className="flex gap-3 mt-1">
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Calendar size={12} />
                        {new Date(apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Clock size={12} />
                        {apt.time} &middot; {apt.duration} min
                      </div>
                    </div>
                    {apt.notes && (
                      <p className="text-xs text-gray-500 mt-2 bg-gray-50 px-2.5 py-1.5 rounded-lg">{apt.notes}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${statusConfig[apt.status].color}`}>
                    {statusConfig[apt.status].label}
                  </span>
                  {(apt.status === 'pending' || apt.status === 'scheduled') && (
                    <div className="flex gap-2 mt-1">
                      <button
                        onClick={() => updateStatus(apt.id, 'completed')}
                        disabled={updatingId === apt.id}
                        className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors border border-emerald-200"
                      >
                        <CheckCircle size={12} />
                        Complete
                      </button>
                      <button
                        onClick={() => updateStatus(apt.id, 'cancelled')}
                        disabled={updatingId === apt.id}
                        className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors border border-red-200"
                      >
                        <XCircle size={12} />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
