import { useState, useEffect } from 'react';
import { Calendar, Clock, User, CheckCircle, XCircle, Wifi, WifiOff, Loader2, CalendarCheck } from 'lucide-react';
import { appointmentApi } from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import type { AppointmentSlot, Appointment } from '../../types';

const DEMO_SLOTS: AppointmentSlot[] = [
  { id: 's1', doctorName: 'Dr. Sarah Chen', doctorSpecialty: 'General Practice', date: '2026-04-21', time: '09:00', duration: 30, available: true },
  { id: 's2', doctorName: 'Dr. James Park', doctorSpecialty: 'Cardiology', date: '2026-04-21', time: '10:30', duration: 45, available: true },
  { id: 's3', doctorName: 'Dr. Sarah Chen', doctorSpecialty: 'General Practice', date: '2026-04-21', time: '14:00', duration: 30, available: false },
  { id: 's4', doctorName: 'Dr. Maria Lopez', doctorSpecialty: 'Dermatology', date: '2026-04-22', time: '11:00', duration: 30, available: true },
  { id: 's5', doctorName: 'Dr. James Park', doctorSpecialty: 'Cardiology', date: '2026-04-22', time: '15:30', duration: 45, available: true },
  { id: 's6', doctorName: 'Dr. Maria Lopez', doctorSpecialty: 'Dermatology', date: '2026-04-23', time: '09:30', duration: 30, available: true },
];

const DEMO_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt_1',
    patientId: 'patient_1',
    patientName: 'John Patient',
    patientEmail: 'patient@example.com',
    doctorName: 'Dr. Sarah Chen',
    doctorSpecialty: 'General Practice',
    date: '2026-04-19',
    time: '11:00',
    duration: 30,
    status: 'scheduled',
    notes: 'Annual checkup',
  },
];

export default function AppointmentView() {
  const [slots, setSlots] = useState<AppointmentSlot[]>(DEMO_SLOTS);
  const [appointments, setAppointments] = useState<Appointment[]>(DEMO_APPOINTMENTS);
  const [selectedSlot, setSelectedSlot] = useState<AppointmentSlot | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'book' | 'mine'>('book');
  const { status: wsStatus, lastMessage } = useWebSocket('/appointments');

  useEffect(() => {
    appointmentApi.getAvailableSlots().then(setSlots).catch(() => {});
    appointmentApi.getPatientAppointments('patient_1').then(setAppointments).catch(() => {});
  }, []);

  useEffect(() => {
    if (!lastMessage) return;
    if (lastMessage.type === 'slot_update' && lastMessage.payload) {
      const updated = lastMessage.payload as AppointmentSlot;
      setSlots((prev) =>
        prev.map((s) => (s.id === updated.id ? { ...s, available: updated.available } : s))
      );
    }
    if (lastMessage.type === 'appointment_booked' && lastMessage.payload) {
      const newAppt = lastMessage.payload as Appointment;
      if (newAppt.patientId !== 'patient_1') {
        setSlots((prev) =>
          prev.map((s) =>
            s.id === `slot_${newAppt.id}` ? { ...s, available: false } : s
          )
        );
      }
    }
  }, [lastMessage]);

  const handleBook = async () => {
    if (!selectedSlot) return;
    setIsBooking(true);
    try {
      const appt = await appointmentApi.bookAppointment(selectedSlot.id, {
        patientId: 'patient_1',
        patientName: 'John Patient',
        patientEmail: 'patient@example.com',
      });
      setAppointments((prev) => [...prev, appt]);
      setSlots((prev) => prev.map((s) => (s.id === selectedSlot.id ? { ...s, available: false } : s)));
      setSelectedSlot(null);
      setBookingSuccess(true);
      setTimeout(() => setBookingSuccess(false), 4000);
    } catch {
      // demo: just simulate booking
      const simAppt: Appointment = {
        id: `apt_${Date.now()}`,
        patientId: 'patient_1',
        patientName: 'John Patient',
        patientEmail: 'patient@example.com',
        doctorName: selectedSlot.doctorName,
        doctorSpecialty: selectedSlot.doctorSpecialty,
        date: selectedSlot.date,
        time: selectedSlot.time,
        duration: selectedSlot.duration,
        status: 'scheduled',
      };
      setAppointments((prev) => [...prev, simAppt]);
      setSlots((prev) => prev.map((s) => (s.id === selectedSlot.id ? { ...s, available: false } : s)));
      setSelectedSlot(null);
      setBookingSuccess(true);
      setTimeout(() => setBookingSuccess(false), 4000);
    } finally {
      setIsBooking(false);
    }
  };

  const groupedSlots = slots.reduce<Record<string, AppointmentSlot[]>>((acc, slot) => {
    acc[slot.date] = [...(acc[slot.date] || []), slot];
    return acc;
  }, {});

  const statusColors: Record<Appointment['status'], string> = {
    scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-50 text-red-600 border-red-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-6 py-5 bg-white border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
            <Calendar size={20} className="text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Appointments</h2>
            <p className="text-xs text-gray-500">Book and manage your appointments</p>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border ${
          wsStatus === 'connected'
            ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
            : wsStatus === 'error'
            ? 'text-red-500 bg-red-50 border-red-200'
            : 'text-gray-500 bg-gray-50 border-gray-200'
        }`}>
          {wsStatus === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
          {wsStatus === 'connected' ? 'Live updates' : wsStatus === 'disconnected' ? 'Reconnecting...' : 'Offline'}
        </div>
      </div>

      {bookingSuccess && (
        <div className="mx-6 mt-4 flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl text-sm font-medium">
          <CheckCircle size={16} />
          Appointment booked successfully!
        </div>
      )}

      <div className="flex border-b border-gray-100 bg-white px-6">
        <button
          onClick={() => setActiveTab('book')}
          className={`py-3 px-1 mr-6 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'book' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Available Slots
        </button>
        <button
          onClick={() => setActiveTab('mine')}
          className={`py-3 px-1 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'mine' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          My Appointments
          {appointments.length > 0 && (
            <span className="ml-2 px-1.5 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">{appointments.length}</span>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'book' && (
          <div className="space-y-6">
            {selectedSlot && (
              <div className="bg-blue-600 text-white rounded-2xl p-5 shadow-lg shadow-blue-200">
                <h3 className="font-semibold text-lg mb-3">Confirm Booking</h3>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-blue-100">
                    <User size={15} />
                    <span className="text-sm">{selectedSlot.doctorName} &middot; {selectedSlot.doctorSpecialty}</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Calendar size={15} />
                    <span className="text-sm">{new Date(selectedSlot.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Clock size={15} />
                    <span className="text-sm">{selectedSlot.time} &middot; {selectedSlot.duration} minutes</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleBook}
                    disabled={isBooking}
                    className="flex-1 flex items-center justify-center gap-2 bg-white text-blue-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-blue-50 disabled:opacity-50 transition-colors"
                  >
                    {isBooking ? <Loader2 size={15} className="animate-spin" /> : <CalendarCheck size={15} />}
                    {isBooking ? 'Booking...' : 'Confirm Booking'}
                  </button>
                  <button
                    onClick={() => setSelectedSlot(null)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 rounded-xl text-sm font-medium hover:bg-blue-800 transition-colors"
                  >
                    <XCircle size={15} />
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {Object.entries(groupedSlots).map(([date, daySlots]) => (
              <div key={date}>
                <h3 className="text-sm font-semibold text-gray-500 mb-3">
                  {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {daySlots.map((slot) => (
                    <button
                      key={slot.id}
                      onClick={() => slot.available && setSelectedSlot(slot)}
                      disabled={!slot.available}
                      className={`flex items-center justify-between p-4 rounded-2xl border text-left transition-all duration-150 ${
                        !slot.available
                          ? 'bg-gray-50 border-gray-100 opacity-60 cursor-not-allowed'
                          : selectedSlot?.id === slot.id
                          ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200'
                          : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center text-xs font-bold flex-shrink-0 ${
                          selectedSlot?.id === slot.id ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-700'
                        }`}>
                          <span className="text-sm">{slot.time.split(':')[0]}</span>
                          <span className="text-xs opacity-75">{slot.time.split(':')[1]}</span>
                        </div>
                        <div>
                          <p className={`font-semibold text-sm ${selectedSlot?.id === slot.id ? 'text-white' : 'text-gray-900'}`}>
                            {slot.doctorName}
                          </p>
                          <p className={`text-xs ${selectedSlot?.id === slot.id ? 'text-blue-200' : 'text-gray-500'}`}>
                            {slot.doctorSpecialty} &middot; {slot.duration} min
                          </p>
                        </div>
                      </div>
                      <div>
                        {slot.available ? (
                          <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                            selectedSlot?.id === slot.id
                              ? 'bg-blue-500 text-white'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}>
                            Available
                          </span>
                        ) : (
                          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-gray-100 text-gray-500">
                            Booked
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'mine' && (
          <div className="space-y-3">
            {appointments.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <Calendar size={40} className="mx-auto mb-3 opacity-30" />
                <p className="font-medium">No appointments yet</p>
                <p className="text-sm mt-1">Book a slot to get started</p>
              </div>
            ) : (
              appointments.map((apt) => (
                <div key={apt.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                        <User size={18} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{apt.doctorName}</p>
                        <p className="text-xs text-gray-500">{apt.doctorSpecialty}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${statusColors[apt.status]}`}>
                      {apt.status}
                    </span>
                  </div>
                  <div className="flex gap-4 mt-3 pt-3 border-t border-gray-50">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Calendar size={13} />
                      {new Date(apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Clock size={13} />
                      {apt.time} &middot; {apt.duration} min
                    </div>
                  </div>
                  {apt.notes && (
                    <p className="text-xs text-gray-500 mt-2 bg-gray-50 px-3 py-2 rounded-lg">{apt.notes}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
