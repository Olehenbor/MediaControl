
import React from 'react';
import {
  FileText,
  File,
  Image as ImageIcon,
  Folder,
  Download,
  Upload,
  Search,
  ChevronRight,
  MoreVertical
} from 'lucide-react';
import { Document } from '../../../types/construction';

const documents: Document[] = [
  {
    id: '1',
    projectId: '1',
    name: 'Situasjonsplan_V3.pdf',
    type: 'pdf',
    size: '4.2 MB',
    uploadedBy: 'Erik Jensen',
    updatedAt: '2023-11-20',
    version: '3.0'
  },
  {
    id: '2',
    projectId: '1',
    name: 'Fasade_Nord_Tegning.dwg',
    type: 'dwg',
    size: '12.8 MB',
    uploadedBy: 'Sarah Lund',
    updatedAt: '2023-11-15',
    version: '1.2'
  },
  {
    id: '3',
    projectId: '2',
    name: 'HMS_Prosedyrer_2024.pdf',
    type: 'pdf',
    size: '1.5 MB',
    uploadedBy: 'Ola Nordmann',
    updatedAt: '2023-12-01',
    version: '2.1'
  },
  {
    id: '4',
    projectId: '1',
    name: 'Bilde_Tomtebefaring.jpg',
    type: 'jpg',
    size: '2.1 MB',
    uploadedBy: 'Kari Nordmann',
    updatedAt: '2023-10-28',
    version: '1.0'
  }
];

const Archive: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
      {/* Header */}
      <div className="p-8 border-b border-slate-800 bg-slate-900/50">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white tracking-tight">Dokumentarkiv</h1>
          <button className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold transition-all">
            <Upload size={20} />
            Last opp
          </button>
        </div>

        {/* Breadcrumbs & Search */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span className="hover:text-white cursor-pointer transition-colors">Alle filer</span>
            <ChevronRight size={14} />
            <span className="text-white font-medium">Boligblokk A</span>
          </div>
          <div className="w-full md:w-64 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="Søk i arkivet..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 pl-9 pr-4 text-xs text-slate-200 outline-none focus:border-orange-500/50 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800/50 bg-slate-900/30">
              <th className="px-8 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Navn</th>
              <th className="px-4 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Versjon</th>
              <th className="px-4 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sist endret</th>
              <th className="px-4 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Størrelse</th>
              <th className="px-8 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {documents.map((doc) => (
              <tr key={doc.id} className="hover:bg-slate-900/50 transition-colors group">
                <td className="px-8 py-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${
                      doc.type === 'pdf' ? 'bg-red-500/10 text-red-500' :
                      doc.type === 'dwg' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-orange-500/10 text-orange-500'
                    }`}>
                      {doc.type === 'pdf' ? <FileText size={20} /> :
                       doc.type === 'jpg' ? <ImageIcon size={20} /> : <File size={20} />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200 group-hover:text-orange-500 transition-colors cursor-pointer">
                        {doc.name}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Lastet opp av {doc.uploadedBy}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="text-xs font-medium text-slate-400">v{doc.version}</span>
                </td>
                <td className="px-4 py-4 text-xs text-slate-400">
                  {doc.updatedAt}
                </td>
                <td className="px-4 py-4 text-xs text-slate-400">
                  {doc.size}
                </td>
                <td className="px-8 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors">
                      <Download size={16} />
                    </button>
                    <button className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty State / Folders Example */}
        <div className="p-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {['Tegninger', 'HMS', 'Bilder', 'Kontrakter', 'Budsjett'].map((folder) => (
            <div key={folder} className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-all cursor-pointer group text-center">
              <Folder size={32} className="mx-auto text-slate-700 group-hover:text-orange-500 transition-colors mb-2" />
              <span className="text-xs font-bold text-slate-400 group-hover:text-slate-200">{folder}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Archive;
