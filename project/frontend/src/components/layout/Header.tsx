import { Bell, Settings, LogOut } from 'lucide-react';
import type { UserRole } from '../../types';

interface HeaderProps {
  role: UserRole;
  onRoleSwitch: (role: UserRole) => void;
  title: string;
}

export default function Header({ role, onRoleSwitch, title }: HeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shadow-sm">
      <div>
        <h1 className="text-lg font-bold text-gray-900">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-1">
          <button
            onClick={() => onRoleSwitch('patient')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              role === 'patient'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Patient
          </button>
          <button
            onClick={() => onRoleSwitch('doctor')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              role === 'doctor'
                ? 'bg-white text-emerald-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Doctor
          </button>
        </div>

        <button className="relative p-2 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <button className="p-2 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors">
          <Settings size={18} />
        </button>

        <button className="p-2 rounded-xl hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
