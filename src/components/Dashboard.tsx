import React from 'react';
import { Phone, Timer, ThumbsUp, Bell, TrendingUp, CheckCircle, PhoneMissed, MessageSquare, ChevronRight } from 'lucide-react';
import { MOCK_METRICS, MOCK_ACTIVITIES, PERFORMANCE_DATA, MOCK_LEADS } from '../constants';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { motion } from 'motion/react';

export default function Dashboard() {
  const lead = MOCK_LEADS[1]; // Alexander Sterling

  return (
    <div className="space-y-8">
      {/* Top Nav */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-100 tracking-tight">Welcome back, Sarah</h1>
          <p className="text-slate-500 mt-1">You've completed <span className="text-accent-cyan font-bold">82%</span> of your daily target.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="glass-card px-4 py-2 rounded-xl border border-white/5 flex items-center gap-3">
            <div className="size-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm font-medium text-slate-300 tracking-wide uppercase">System Online</span>
          </div>
          <button className="size-12 glass-card rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all">
            <Bell size={20} />
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Calls Made', value: '164', change: '+12.5% vs yesterday', icon: Phone, trend: 'up' },
          { label: 'Avg. Handling', value: '4m 12s', change: 'On Target', icon: Timer, trend: 'neutral' },
          { label: 'CSAT Score', value: '4.9', change: 'Top 5% globally', icon: ThumbsUp, trend: 'up' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all">
              <stat.icon size={48} />
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
            <div className={`flex items-center gap-1 mt-2 text-xs ${stat.trend === 'up' ? 'text-green-400' : 'text-accent-cyan'}`}>
              {stat.trend === 'up' && <TrendingUp size={12} />}
              <span>{stat.change}</span>
            </div>
          </div>
        ))}

        {/* Circular Target Progress */}
        <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
          <div className="relative size-20 flex items-center justify-center">
            <svg className="size-20 transform -rotate-90">
              <circle className="text-white/5" cx="40" cy="40" fill="transparent" r="34" stroke="currentColor" strokeWidth="6"></circle>
              <circle className="text-primary" cx="40" cy="40" fill="transparent" r="34" stroke="currentColor" strokeDasharray="213.6" strokeDashoffset="38.4" strokeWidth="6" strokeLinecap="round"></circle>
            </svg>
            <span className="absolute text-sm font-bold">82%</span>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Shift Goal</p>
            <p className="text-sm font-medium">36 calls to go</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Center Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Next Lead Card */}
          <div className="glass-card p-8 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent relative overflow-hidden group">
            <div className="flex justify-between items-start mb-12">
              <div>
                <span className="px-3 py-1 rounded-full bg-accent-cyan/10 text-accent-cyan text-[10px] font-bold uppercase tracking-widest mb-4 inline-block">Priority Lead</span>
                <h2 className="text-4xl font-black text-slate-100">{lead.name}</h2>
                <p className="text-slate-400 mt-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">location_on</span>
                  {lead.location} • {lead.company}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 font-bold uppercase">Lead Value</p>
                <p className="text-2xl font-bold text-accent-cyan tracking-tight">{lead.value}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button className="flex-1 group relative bg-primary hover:bg-primary/90 text-white py-6 rounded-2xl flex items-center justify-center gap-4 transition-all overflow-hidden glow-primary">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <Phone size={24} />
                <span className="text-xl font-black uppercase tracking-widest">Initiate Call</span>
              </button>
              <button className="w-20 glass-card hover:bg-white/5 transition-all flex items-center justify-center rounded-2xl">
                <ChevronRight size={24} />
              </button>
            </div>
          </div>

          {/* Volume Analytics */}
          <div className="glass-card p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">Volume Analytics</h3>
              <div className="flex gap-2">
                <span className="px-3 py-1 rounded-lg bg-white/5 text-xs text-slate-400">Daily</span>
                <span className="px-3 py-1 rounded-lg bg-primary/20 text-primary text-xs font-bold">Live</span>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={PERFORMANCE_DATA}>
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ec5b13" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#ec5b13" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a100a', border: '1px solid #ffffff10', borderRadius: '8px' }}
                    itemStyle={{ color: '#ec5b13' }}
                  />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <Area type="monotone" dataKey="volume" stroke="#ec5b13" fill="url(#chartGradient)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <History className="text-accent-purple size-5" />
            Recent Activity
          </h3>
          <div className="space-y-4">
            {MOCK_ACTIVITIES.map((activity) => (
              <div key={activity.id} className={`glass-card p-4 rounded-xl border-l-4 ${
                activity.type === 'conversion' ? 'border-accent-cyan' : 
                activity.type === 'chat' ? 'border-accent-purple' : 
                'border-slate-700'
              }`}>
                <div className="flex gap-3">
                  <div className={`size-10 rounded-full flex items-center justify-center ${
                    activity.type === 'conversion' ? 'bg-accent-cyan/10 text-accent-cyan' : 
                    activity.type === 'chat' ? 'bg-accent-purple/10 text-accent-purple' : 
                    'bg-slate-100/5 text-slate-500'
                  }`}>
                    {activity.type === 'conversion' ? <CheckCircle size={18} /> : 
                     activity.type === 'chat' ? <MessageSquare size={18} /> : 
                     <PhoneMissed size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{activity.title}</p>
                    <p className="text-xs text-slate-500">{activity.subtitle}</p>
                    <p className="text-[10px] text-slate-600 mt-1">{activity.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full py-3 glass-card rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest">
            View Full History
          </button>
        </div>
      </div>
    </div>
  );
}

function History({ className, size }: { className?: string; size?: number }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}
