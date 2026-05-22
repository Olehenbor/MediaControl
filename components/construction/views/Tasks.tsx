
import React from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Plus,
  MoreVertical
} from 'lucide-react';
import { Task } from '../../../types/construction';

const tasks: Task[] = [
  {
    id: '1',
    projectId: '1',
    name: 'Grunnarbeid og utgraving',
    status: 'Fullført',
    assignedTo: 'Ola Nordmann',
    dueDate: '2023-03-01',
    priority: 'Høy'
  },
  {
    id: '2',
    projectId: '1',
    name: 'Støping av fundament',
    status: 'I arbeid',
    assignedTo: 'Erik Jensen',
    dueDate: '2023-04-15',
    priority: 'Høy'
  },
  {
    id: '3',
    projectId: '1',
    name: 'Oppsett av råbygg',
    status: 'Ikke startet',
    assignedTo: 'Kari Nordmann',
    dueDate: '2023-08-01',
    priority: 'Medium'
  },
  {
    id: '4',
    projectId: '2',
    name: 'Elektrisk installasjon - 1. etasje',
    status: 'Sperret',
    assignedTo: 'Petter Smart',
    dueDate: '2023-05-10',
    priority: 'Medium'
  }
];

const Tasks: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
      <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Oppgaver</h1>
          <p className="text-slate-400 mt-1">Oversikt over alle arbeidsoppgaver på tvers av prosjekter.</p>
        </div>
        <button className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold transition-all">
          <Plus size={20} />
          Ny Oppgave
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {['I arbeid', 'Ikke startet', 'Sperret', 'Fullført'].map((status) => {
            const statusTasks = tasks.filter(t => t.status === status);
            if (statusTasks.length === 0) return null;

            return (
              <div key={status} className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  {status === 'Fullført' && <CheckCircle2 size={18} className="text-green-500" />}
                  {status === 'I arbeid' && <Clock size={18} className="text-blue-500" />}
                  {status === 'Ikke startet' && <Circle size={18} className="text-slate-500" />}
                  {status === 'Sperret' && <AlertCircle size={18} className="text-red-500" />}
                  <h2 className="font-bold text-slate-400 uppercase tracking-widest text-xs">
                    {status} ({statusTasks.length})
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {statusTasks.map((task) => (
                    <div key={task.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors flex items-center gap-4 group">
                      <div className={`w-1 h-10 rounded-full ${
                        task.priority === 'Høy' ? 'bg-red-500' :
                        task.priority === 'Medium' ? 'bg-orange-500' : 'bg-blue-500'
                      }`} />

                      <div className="flex-1">
                        <h3 className="font-bold text-white">{task.name}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-slate-500">Ansvarlig: {task.assignedTo}</span>
                          <span className="text-slate-700">•</span>
                          <span className="text-xs text-slate-500">Frist: {task.dueDate}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md ${
                           task.priority === 'Høy' ? 'bg-red-500/10 text-red-500' :
                           task.priority === 'Medium' ? 'bg-orange-500/10 text-orange-500' : 'bg-blue-500/10 text-blue-500'
                        }`}>
                          {task.priority}
                        </span>
                        <button className="text-slate-600 hover:text-white transition-colors">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Tasks;
