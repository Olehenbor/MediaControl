
import React from 'react';
import {
  Users,
  Truck,
  UserPlus,
  Briefcase,
  Search,
  MoreHorizontal
} from 'lucide-react';
import { Resource } from '../../../types/construction';

const resources: Resource[] = [
  {
    id: '1',
    name: 'Ola Nordmann',
    type: 'Personell',
    role: 'Prosjektleder',
    availability: 100,
    projects: ['Prosjekt A']
  },
  {
    id: '2',
    name: 'Kari Nordmann',
    type: 'Personell',
    role: 'Betongarbeider',
    availability: 80,
    projects: ['Prosjekt A', 'Prosjekt B']
  },
  {
    id: '3',
    name: 'Gravemaskin 20T',
    type: 'Utstyr',
    role: 'Anleggsmaskin',
    availability: 50,
    projects: ['Prosjekt B']
  },
  {
    id: '4',
    name: 'Elektro AS',
    type: 'Underleverandør',
    role: 'Elektriker',
    availability: 100,
    projects: ['Prosjekt A']
  }
];

const Resources: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
      {/* Header */}
      <div className="p-8 border-b border-slate-800 bg-slate-900/50">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white tracking-tight">Ressursstyring</h1>
          <button className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold transition-all">
            <UserPlus size={20} />
            Legg til ressurs
          </button>
        </div>

        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Søk i ressurser..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-sm text-slate-200 outline-none focus:border-orange-500/50 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((resource) => (
            <div key={resource.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all group">
              <div className="flex justify-between items-start mb-6">
                <div className="bg-slate-800 p-3 rounded-xl text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-all">
                  {resource.type === 'Personell' ? <Users size={24} /> :
                   resource.type === 'Utstyr' ? <Truck size={24} /> : <Briefcase size={24} />}
                </div>
                <button className="text-slate-600 hover:text-white">
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-1">{resource.name}</h3>
                <p className="text-sm text-slate-400">{resource.role} • {resource.type}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                    <span className="text-slate-500">Tilgjengelighet</span>
                    <span className={resource.availability > 80 ? 'text-green-500' : 'text-orange-500'}>
                      {resource.availability}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        resource.availability > 80 ? 'bg-green-500' : 'bg-orange-500'
                      }`}
                      style={{ width: `${resource.availability}%` }}
                    />
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Aktive Prosjekter</p>
                  <div className="flex flex-wrap gap-2">
                    {resource.projects.map((p, i) => (
                      <span key={i} className="px-2 py-1 bg-slate-800 rounded text-[10px] font-medium text-slate-300">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Resources;
