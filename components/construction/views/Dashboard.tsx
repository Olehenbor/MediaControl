
import React from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Wallet,
  AlertTriangle,
  Clock,
  CheckCircle2
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell
} from 'recharts';

const data = [
  { name: 'Prosjekt A', progress: 85, budget: 1200000, spent: 1000000 },
  { name: 'Prosjekt B', progress: 45, budget: 800000, spent: 400000 },
  { name: 'Prosjekt C', progress: 60, budget: 2500000, spent: 1800000 },
  { name: 'Prosjekt D', progress: 20, budget: 1500000, spent: 300000 },
  { name: 'Prosjekt E', progress: 95, budget: 500000, spent: 480000 },
];

const stats = [
  { label: 'HMS-Status', value: '98%', icon: ShieldCheck, color: 'text-green-500', bg: 'bg-green-500/10', trend: '+2% fra forrige uke' },
  { label: 'Total Fremdrift', value: '64%', icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10', trend: 'På plan' },
  { label: 'Budsjettutnyttelse', value: '72%', icon: Wallet, color: 'text-orange-500', bg: 'bg-orange-500/10', trend: '15.4M / 21.2M NOK' },
  { label: 'Aktive Avvik', value: '3', icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-500/10', trend: '2 kritiske' },
];

const Dashboard: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-950">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Statusoversikt</h1>
          <p className="text-slate-400 mt-1">Velkommen tilbake. Her er status for dine prosjekter.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 flex items-center gap-2">
            <Clock size={16} className="text-slate-500" />
            <span className="text-sm font-medium text-slate-300">Sist oppdatert: I dag, 09:45</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <div className={`${stat.bg} ${stat.color} p-3 rounded-xl group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{stat.label}</span>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-bold text-white">{stat.value}</h3>
              <p className="text-sm text-slate-400 font-medium">{stat.trend}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Progress Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-lg text-white">Prosjektfremdrift</h3>
            <select className="bg-slate-950 border border-slate-800 rounded-md text-xs px-2 py-1 text-slate-400 outline-none">
              <option>Denne måneden</option>
              <option>Siste kvartal</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  cursor={{fill: '#1e293b'}}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc'
                  }}
                />
                <Bar dataKey="progress" radius={[4, 4, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.progress > 70 ? '#22c55e' : entry.progress > 40 ? '#f97316' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Budget vs Spent */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-lg text-white mb-8">Budsjett vs Forbruk</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                />
                <Tooltip
                  cursor={{fill: '#1e293b'}}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="budget" fill="#334155" radius={[0, 4, 4, 0]} barSize={20} />
                <Bar dataKey="spent" fill="#f97316" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities / Alerts */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-800">
          <h3 className="font-bold text-lg text-white">Viktige Meldinger</h3>
        </div>
        <div className="divide-y divide-slate-800">
          {[
            { msg: 'HMS-revisjon fullført for Prosjekt C uten anmerkninger.', time: '2 timer siden', type: 'success' },
            { msg: 'Forsinkelse i leveranse av betong til Prosjekt B.', time: '5 timer siden', type: 'warning' },
            { msg: 'Ny tegning lastet opp for Prosjekt A: Fasade vest.', time: 'I går', type: 'info' },
          ].map((item, i) => (
            <div key={i} className="p-4 flex items-start gap-4 hover:bg-slate-800/50 transition-colors">
              <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                item.type === 'success' ? 'bg-green-500' :
                item.type === 'warning' ? 'bg-red-500' : 'bg-blue-500'
              }`} />
              <div className="flex-1">
                <p className="text-sm text-slate-200 font-medium">{item.msg}</p>
                <p className="text-xs text-slate-500 mt-1">{item.time}</p>
              </div>
              <button className="text-xs font-bold text-slate-400 hover:text-white uppercase tracking-wider">Vis</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
