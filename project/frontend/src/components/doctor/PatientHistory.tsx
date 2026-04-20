import { useState, useEffect } from 'react';
import { Users, Search, ChevronRight, Calendar, Activity, MessageSquare, X, Loader2 } from 'lucide-react';
import { doctorApi } from '../../services/api';
import type { Patient, Appointment, DiagnosisResult } from '../../types';

const DEMO_PATIENTS: Patient[] = [
  {
    id: 'p1',
    name: 'John Patient',
    email: 'john@example.com',
    phone: '+1 (555) 234-5678',
    dateOfBirth: '1985-03-15',
    appointments: [
      { id: 'a1', patientId: 'p1', patientName: 'John Patient', patientEmail: 'john@example.com', doctorName: 'Dr. Sarah Chen', doctorSpecialty: 'General Practice', date: '2026-04-19', time: '11:00', duration: 30, status: 'scheduled', notes: 'Annual checkup' },
      { id: 'a2', patientId: 'p1', patientName: 'John Patient', patientEmail: 'john@example.com', doctorName: 'Dr. Maria Lopez', doctorSpecialty: 'Dermatology', date: '2026-03-10', time: '14:00', duration: 30, status: 'completed' },
    ],
    diagnoses: [
      { id: 'd1', condition: 'Contact Dermatitis', confidence: 0.73, imageUrl: 'https://images.pexels.com/photos/3845810/pexels-photo-3845810.jpeg?w=200', uploadedAt: new Date(Date.now() - 3600000), status: 'pending', patientId: 'p1', patientName: 'John Patient' },
    ],
    chatHistory: [],
  },
  {
    id: 'p2',
    name: 'Alice Brown',
    email: 'alice@example.com',
    phone: '+1 (555) 876-5432',
    dateOfBirth: '1992-07-22',
    appointments: [
      { id: 'a3', patientId: 'p2', patientName: 'Alice Brown', patientEmail: 'alice@example.com', doctorName: 'Dr. James Park', doctorSpecialty: 'Cardiology', date: '2026-04-19', time: '14:30', duration: 45, status: 'pending' },
    ],
    diagnoses: [
      { id: 'd2', condition: 'Psoriasis', confidence: 0.81, imageUrl: 'https://images.pexels.com/photos/4226256/pexels-photo-4226256.jpeg?w=200', uploadedAt: new Date(Date.now() - 7200000), status: 'pending', patientId: 'p2', patientName: 'Alice Brown' },
    ],
    chatHistory: [],
  },
  {
    id: 'p3',
    name: 'Robert Kim',
    email: 'robert@example.com',
    phone: '+1 (555) 345-6789',
    dateOfBirth: '1978-11-08',
    appointments: [
      { id: 'a4', patientId: 'p3', patientName: 'Robert Kim', patientEmail: 'robert@example.com', doctorName: 'Dr. Maria Lopez', doctorSpecialty: 'Dermatology', date: '2026-04-20', time: '09:30', duration: 30, status: 'scheduled' },
      { id: 'a5', patientId: 'p3', patientName: 'Robert Kim', patientEmail: 'robert@example.com', doctorName: 'Dr. Sarah Chen', doctorSpecialty: 'General Practice', date: '2026-02-15', time: '10:00', duration: 30, status: 'completed', notes: 'Hypertension check' },
    ],
    diagnoses: [
      { id: 'd3', condition: 'Eczema (Atopic Dermatitis)', confidence: 0.92, imageUrl: 'https://images.pexels.com/photos/5473182/pexels-photo-5473182.jpeg?w=200', uploadedAt: new Date(Date.now() - 86400000), status: 'confirmed', patientId: 'p3', patientName: 'Robert Kim', doctorNotes: 'Prescribed betamethasone cream.' },
    ],
    chatHistory: [],
  },
  {
    id: 'p4',
    name: 'Emma Wilson',
    email: 'emma@example.com',
    phone: '+1 (555) 987-6543',
    dateOfBirth: '2000-04-12',
    appointments: [
      { id: 'a6', patientId: 'p4', patientName: 'Emma Wilson', patientEmail: 'emma@example.com', doctorName: 'Dr. Sarah Chen', doctorSpecialty: 'General Practice', date: '2026-04-20', time: '11:00', duration: 30, status: 'completed', notes: 'Follow-up required' },
    ],
    diagnoses: [],
    chatHistory: [],
  },
];

const statusColors: Record<Appointment['status'], string> = {
  scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
};

const diagnosisColors: Record<DiagnosisResult['status'], string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  corrected: 'bg-blue-50 text-blue-700 border-blue-200',
};

interface PatientDetailProps {
  patient: Patient;
  onClose: () => void;
}

function PatientDetail({ patient, onClose }: PatientDetailProps) {
  const [tab, setTab] = useState<'appointments' | 'diagnoses'>('appointments');
  const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-end z-50">
      <div className="bg-white h-full w-full max-w-xl shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">{patient.name}</h3>
            <p className="text-sm text-gray-500">{patient.email}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-500">Age</p>
            <p className="font-semibold text-gray-900 text-sm">{age} years</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Phone</p>
            <p className="font-semibold text-gray-900 text-sm">{patient.phone}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Date of Birth</p>
            <p className="font-semibold text-gray-900 text-sm">
              {new Date(patient.dateOfBirth).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="flex border-b border-gray-100 px-6">
          <button
            onClick={() => setTab('appointments')}
            className={`py-3 px-1 mr-6 text-sm font-semibold border-b-2 transition-colors ${
              tab === 'appointments' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Appointments ({patient.appointments.length})
          </button>
          <button
            onClick={() => setTab('diagnoses')}
            className={`py-3 px-1 text-sm font-semibold border-b-2 transition-colors ${
              tab === 'diagnoses' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Diagnoses ({patient.diagnoses.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {tab === 'appointments' && (
            patient.appointments.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No appointments found</p>
            ) : (
              patient.appointments.map((apt) => (
                <div key={apt.id} className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{apt.doctorName}</p>
                      <p className="text-xs text-gray-500">{apt.doctorSpecialty}</p>
                      <div className="flex gap-3 mt-2">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar size={11} />
                          {new Date(apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          {apt.time} &middot; {apt.duration} min
                        </div>
                      </div>
                      {apt.notes && <p className="text-xs text-gray-500 mt-1.5 bg-white px-2 py-1 rounded-lg border border-gray-100">{apt.notes}</p>}
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full border capitalize ${statusColors[apt.status]}`}>
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))
            )
          )}

          {tab === 'diagnoses' && (
            patient.diagnoses.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No diagnoses found</p>
            ) : (
              patient.diagnoses.map((diag) => (
                <div key={diag.id} className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex gap-3">
                  <img
                    src={diag.imageUrl}
                    alt="diag"
                    className="w-14 h-14 rounded-xl object-cover flex-shrink-0 bg-white"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-gray-900 text-sm">{diag.condition}</p>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border capitalize flex-shrink-0 ${diagnosisColors[diag.status]}`}>
                        {diag.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Confidence: {(diag.confidence * 100).toFixed(0)}% &middot; {new Date(diag.uploadedAt).toLocaleDateString()}
                    </p>
                    {diag.correctedDiagnosis && (
                      <p className="text-xs text-blue-600 mt-1">Corrected to: {diag.correctedDiagnosis}</p>
                    )}
                    {diag.doctorNotes && (
                      <p className="text-xs text-gray-500 mt-1 bg-white px-2 py-1 rounded-lg border border-gray-100">{diag.doctorNotes}</p>
                    )}
                  </div>
                </div>
              ))
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default function PatientHistory() {
  const [patients, setPatients] = useState<Patient[]>(DEMO_PATIENTS);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    doctorApi.getAllPatients().then(setPatients).catch(() => {}).finally(() => setIsLoading(false));
  }, []);

  const filtered = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-6 py-5 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <Users size={20} className="text-emerald-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Patient History</h2>
            <p className="text-xs text-gray-500">{patients.length} patients registered</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-4 bg-white border-b border-gray-100">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:border-emerald-300 focus:bg-white transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={24} className="text-emerald-500 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Users size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No patients found</p>
          </div>
        ) : (
          filtered.map((patient) => {
            const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();
            const pendingDiag = patient.diagnoses.filter((d) => d.status === 'pending').length;
            return (
              <button
                key={patient.id}
                onClick={() => setSelected(patient)}
                className="w-full bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all text-left group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg flex-shrink-0">
                      {patient.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{patient.name}</p>
                      <p className="text-xs text-gray-500">{patient.email} &middot; Age {age}</p>
                      <div className="flex gap-3 mt-2">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar size={12} />
                          {patient.appointments.length} appt{patient.appointments.length !== 1 ? 's' : ''}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Activity size={12} />
                          {patient.diagnoses.length} diagnos{patient.diagnoses.length !== 1 ? 'es' : 'is'}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <MessageSquare size={12} />
                          {patient.chatHistory.length} chat sessions
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {pendingDiag > 0 && (
                      <span className="text-xs font-semibold px-2 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                        {pendingDiag} pending
                      </span>
                    )}
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-emerald-500 transition-colors" />
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {selected && <PatientDetail patient={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
