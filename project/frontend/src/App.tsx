import { useState } from 'react';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import ChatInterface from './components/patient/ChatInterface';
import ImageUpload from './components/patient/ImageUpload';
import AppointmentView from './components/patient/AppointmentView';
import AppointmentManager from './components/doctor/AppointmentManager';
import DiagnosisReview from './components/doctor/DiagnosisReview';
import PatientHistory from './components/doctor/PatientHistory';
import type { UserRole } from './types';

const pageTitles: Record<string, string> = {
  chat: 'AI Assistant',
  upload: 'Image Analysis',
  appointments: 'Appointments',
  diagnoses: 'Diagnosis Review',
  patients: 'Patient History',
};

export default function App() {
  const [role, setRole] = useState<UserRole>('patient');
  const [patientTab, setPatientTab] = useState('chat');
  const [doctorTab, setDoctorTab] = useState('appointments');

  const activeTab = role === 'patient' ? patientTab : doctorTab;
  const handleTabChange = role === 'patient' ? setPatientTab : setDoctorTab;

  const renderContent = () => {
    if (role === 'patient') {
      switch (patientTab) {
        case 'chat': return <ChatInterface />;
        case 'upload': return <ImageUpload />;
        case 'appointments': return <AppointmentView />;
        default: return <ChatInterface />;
      }
    } else {
      switch (doctorTab) {
        case 'appointments': return <AppointmentManager />;
        case 'diagnoses': return <DiagnosisReview />;
        case 'patients': return <PatientHistory />;
        default: return <AppointmentManager />;
      }
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar role={role} activeTab={activeTab} onTabChange={handleTabChange} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header role={role} onRoleSwitch={setRole} title={pageTitles[activeTab] || 'MediConnect'} />
        <main className="flex-1 overflow-hidden">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
