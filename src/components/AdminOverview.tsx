import React from 'react';
import { TrendingUp, Timer, ThumbsUp, Bell, Search, Download, Globe, LayoutGrid, BarChart } from 'lucide-react';
import { MOCK_METRICS, MOCK_ALERTS, PERFORMANCE_DATA, MOCK_AGENTS } from '../constants';
import { BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { motion } from 'motion/react';

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Top Nav */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-100 tracking-tight">Fleet Overview</h1>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
            <span className="size-2 rounded-full bg-green-500 animate-pulse"></span>
            Live System Status: Optimal
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
            <input 
              className="bg-surface-dark border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary w-64 text-slate-100" 
              placeholder="Search agents or fleets..." 
              type="text"
            />
          </div>
          <button className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all glow-primary">
            <Download size={16} />
            Export Report
          </button>
          <button className="size-10 glass-card rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all">
            <Bell size={20} />
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_METRICS.map((metric, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={metric.label} 
            className="glass-card p-6 rounded-2xl relative overflow-hidden group"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-slate-400 text-sm font-medium">{metric.label}</p>
                <h3 className="text-3xl font-black mt-1">{metric.value}</h3>
              </div>
              <div className={`px-2 py-1 rounded text-xs font-bold ${metric.trend === 'up' ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'}`}>
                {metric.change > 0 ? '+' : ''}{metric.change}%
              </div>
            </div>
            <div className="h-12 w-full flex items-end gap-1 opacity-50">
              {[40, 60, 50, 80, 90, 70, 100].map((h, j) => (
                <div key={j} className="flex-1 bg-primary/40 rounded-t-sm" style={{ height: `${h}%` }}></div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-8">
          {/* Live Agent Status */}
          <div className="glass-card rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-bold flex items-center gap-2">
                <span className="text-primary"><LayoutGrid size={20} /></span>
                Live Agent Fleet Status
              </h4>
              <div className="flex gap-4 text-xs">
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-green-500 glow-green"></span> Available</span>
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-amber-500 glow-amber"></span> Busy</span>
                <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-red-500 glow-red"></span> Offline</span>
              </div>
            </div>
            
            <div className="grid grid-cols-10 gap-3 p-4 bg-black/20 rounded-2xl border border-white/5">
              {Array.from({ length: 80 }).map((_, i) => {
                const colors = ['bg-green-500', 'bg-green-500', 'bg-green-500', 'bg-amber-500', 'bg-red-500'];
                const color = colors[Math.floor(Math.random() * colors.length)];
                return (
                  <div key={i} className={`size-3 rounded-full ${color} ${color.includes('green') ? 'glow-green' : color.includes('amber') ? 'glow-amber' : 'glow-red'}`}></div>
                );
              })}
            </div>

            <div className="mt-6 p-4 rounded-2xl bg-primary/5 flex items-center justify-between border border-primary/10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <span className="text-primary"><Globe size={20} /></span>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Main Fleet Region</p>
                  <p className="font-bold">North America / EMEA</p>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-right">
                  <p className="text-xs text-slate-400">Total Capacity</p>
                  <p className="font-bold">2,450 Agents</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Current Load</p>
                  <p className="font-bold">78%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Chart */}
          <div className="glass-card rounded-3xl p-6">
            <div className="flex justify-between items-center mb-8">
              <h4 className="font-bold flex items-center gap-2">
                <span className="text-primary"><BarChart size={20} /></span>
                Fleet Performance by Hour
              </h4>
              <select className="bg-surface-dark border-none rounded-lg text-xs py-1 px-3 text-slate-400 focus:ring-1 focus:ring-primary">
                <option>Today</option>
                <option>Yesterday</option>
              </select>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={PERFORMANCE_DATA}>
                  <defs>
                    <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec5b13" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ec5b13" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a100a', border: '1px solid #ffffff10', borderRadius: '8px' }}
                    itemStyle={{ color: '#ec5b13' }}
                  />
                  <Area type="monotone" dataKey="volume" stroke="#ec5b13" fillOpacity={1} fill="url(#colorSuccess)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-8">
          {/* Critical Alerts */}
          <div className="glass-card rounded-3xl p-6 border-red-500/20">
            <div className="flex items-center justify-between mb-6">
              <h4 className="font-bold flex items-center gap-2 text-red-400">
                <Bell size={18} />
                Critical Alerts
              </h4>
              <span className="size-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-black animate-pulse">4</span>
            </div>
            <div className="space-y-4">
              {MOCK_ALERTS.map((alert) => (
                <div key={alert.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex gap-3">
                  <div className={`size-2 rounded-full mt-1.5 ${alert.type === 'critical' ? 'bg-red-500' : alert.type === 'warning' ? 'bg-amber-500' : 'bg-primary'}`}></div>
                  <div>
                    <p className="text-xs font-bold text-slate-200">{alert.title}</p>
                    <p className="text-[10px] text-slate-500 mt-1">{alert.description}</p>
                    <p className="text-[9px] text-slate-600 mt-1 uppercase font-bold">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 transition-all border border-white/5">View All Incidents</button>
          </div>

          {/* Top Performance */}
          <div className="glass-card rounded-3xl p-6 flex-1">
            <h4 className="font-bold flex items-center gap-2 mb-6">
              <ThumbsUp size={18} className="text-primary" />
              Top Performance
            </h4>
            <div className="space-y-5">
              {MOCK_AGENTS.slice(0, 4).map((agent) => (
                <div key={agent.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={agent.avatar} className="size-8 rounded-full border border-white/10" alt={agent.name} />
                    <div>
                      <p className="text-xs font-bold">{agent.name}</p>
                      <p className="text-[10px] text-slate-500">{agent.department} • {agent.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-primary">{agent.csat}%</p>
                    <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">CSAT</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-white/5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                <span>Global Agent Avg.</span>
                <span className="text-slate-200">88.4%</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-primary h-full w-[88%] glow-primary"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
