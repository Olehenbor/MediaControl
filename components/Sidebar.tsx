import React from 'react';
import { LayoutDashboard, FolderKanban, ListTodo, Users, Archive } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'DASHBOARD', label: 'Statusoversikt', icon: LayoutDashboard },
    { id: 'PROJECTS', label: 'Prosjektliste', icon: FolderKanban },
    { id: 'TASKS', label: 'Oppgaver', icon: ListTodo },
    { id: 'RESOURCES', label: 'Ressursstyring', icon: Users },
    { id: 'ARCHIVE', label: 'Dokumentarkiv', icon: Archive },
  ];

  return (
    <div className="w-20 lg:w-24 bg-slate-950 border-r border-slate-800 flex flex-col items-center py-6 shrink-0 z-50">
      {/* Logo Area */}
      <div className="mb-8">
        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 text-white font-display font-bold text-xl">
          BB
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 w-full flex flex-col gap-4 px-2">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 p-3 rounded-xl transition-all duration-200 group relative
                ${isActive 
                  ? 'bg-gradient-to-br from-orange-600 to-red-600 text-white shadow-lg'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
            >
              <item.icon size={24} className={isActive ? 'animate-pulse-slow' : ''} />
              <span className="text-[10px] font-medium tracking-wide text-center">{item.label}</span>
              
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full -ml-2 opacity-50" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Status */}
      <div className="mt-auto">
        <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" title="System Online" />
      </div>
    </div>
  );
};

export default Sidebar;