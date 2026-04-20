import { MessageSquare, Upload, Calendar, Users, ClipboardList, CircleUser as UserCircle, Activity } from 'lucide-react';
import type { UserRole } from '../../types';

interface SidebarProps {
  role: UserRole;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const patientNav = [
  { id: 'chat', label: 'AI Assistant', icon: MessageSquare },
  { id: 'upload', label: 'Image Analysis', icon: Upload },
  { id: 'appointments', label: 'Appointments', icon: Calendar },
];

const doctorNav = [
  { id: 'appointments', label: 'Appointments', icon: ClipboardList },
  { id: 'diagnoses', label: 'Diagnoses Review', icon: Activity },
  { id: 'patients', label: 'Patient History', icon: Users },
];

export default function Sidebar({ role, activeTab, onTabChange }: SidebarProps) {
  const nav = role === 'patient' ? patientNav : doctorNav;

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col min-h-screen shadow-sm">
      <div className="px-6 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
            <Activity size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight">MediConnect</p>
            <p className="text-xs text-gray-400">Healthcare Platform</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 border-b border-gray-100">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider ${
          role === 'patient' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          <UserCircle size={14} />
          {role === 'patient' ? 'Patient Portal' : 'Doctor Dashboard'}
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
              activeTab === id
                ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-2.5">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
            role === 'patient' ? 'bg-blue-500' : 'bg-emerald-500'
          }`}>
            {role === 'patient' ? 'P' : 'D'}
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-800">
              {role === 'patient' ? 'John Patient' : 'Dr. Smith'}
            </p>
            <p className="text-xs text-gray-400">{role === 'patient' ? 'patient@example.com' : 'doctor@clinic.com'}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
