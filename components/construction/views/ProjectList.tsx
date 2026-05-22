
import React from 'react';
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  MapPin,
  Calendar,
  User
} from 'lucide-react';
import { Project } from '../../../types/construction';

const projects: Project[] = [
  {
    id: '1',
    name: 'Boligblokk A - Grünerløkka',
    status: 'Aktiv',
    manager: 'Erik Jensen',
    progress: 65,
    startDate: '2023-01-15',
    endDate: '2024-12-20',
    budget: 45000000,
    spent: 28000000,
    location: 'Oslo'
  },
  {
    id: '2',
    name: 'Næringsbygg Solsiden',
    status: 'Aktiv',
    manager: 'Sarah Lund',
    progress: 42,
    startDate: '2023-06-01',
    endDate: '2025-03-15',
    budget: 120000000,
    spent: 45000000,
    location: 'Trondheim'
  },
  {
    id: '3',
    name: 'Barnehage - Fyllingsdalen',
    status: 'Planlagt',
    manager: 'Morten Bakke',
    progress: 0,
    startDate: '2024-05-10',
    endDate: '2025-06-30',
    budget: 15000000,
    spent: 0,
    location: 'Bergen'
  },
  {
    id: '4',
    name: 'Renovering Teatergata',
    status: 'Forsinket',
    manager: 'Lise Berg',
    progress: 88,
    startDate: '2022-09-20',
    endDate: '2024-02-10',
    budget: 8500000,
    spent: 8200000,
    location: 'Stavanger'
  }
];

const ProjectList: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
      {/* Header */}
      <div className="p-8 border-b border-slate-800 bg-slate-900/50">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white tracking-tight">Prosjektliste</h1>
          <button className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold transition-all">
            <Plus size={20} />
            Nytt Prosjekt
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[300px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Søk i prosjekter..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-sm text-slate-200 outline-none focus:border-orange-500/50 transition-colors"
            />
          </div>
          <button className="bg-slate-900 border border-slate-800 text-slate-300 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium hover:bg-slate-800 transition-colors">
            <Filter size={18} />
            Filter
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="grid grid-cols-1 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all group">
              <div className="flex flex-wrap items-center gap-6">
                {/* Project Info */}
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-bold text-white group-hover:text-orange-500 transition-colors">
                      {project.name}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      project.status === 'Aktiv' ? 'bg-green-500/10 text-green-500' :
                      project.status === 'Forsinket' ? 'bg-red-500/10 text-red-500' :
                      'bg-blue-500/10 text-blue-500'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={14} />
                      {project.location}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <User size={14} />
                      {project.manager}
                    </div>
                  </div>
                </div>

                {/* Progress */}
                <div className="w-48">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Fremdrift</span>
                    <span className="text-xs font-bold text-white">{project.progress}%</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        project.status === 'Forsinket' ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                {/* Dates */}
                <div className="flex items-center gap-2 px-4 border-l border-slate-800">
                  <Calendar size={16} className="text-slate-500" />
                  <div className="text-xs">
                    <p className="text-slate-500 font-bold uppercase tracking-wider">Sluttdato</p>
                    <p className="text-white font-medium">{project.endDate}</p>
                  </div>
                </div>

                {/* Actions */}
                <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors">
                  <MoreHorizontal size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectList;
