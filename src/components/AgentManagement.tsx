import React from 'react';
import { Users, Star, Timer, CheckCircle, Search, Filter, Plus, Download, Edit2, Trash2 } from 'lucide-react';
import { MOCK_AGENTS } from '../constants';
import { motion } from 'motion/react';

export default function AgentManagement() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Agent Management</h1>
          <p className="text-sm text-slate-400">Monitor, enroll, and manage your BPO workforce performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 transition-all border border-slate-700">
            <Download size={16} />
            Export Data
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
            <Plus size={16} />
            Enroll New Agent
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active Agents', value: '142', change: '+12%', icon: Users, color: 'text-green-500', bg: 'bg-green-500/10' },
          { label: 'Avg CSAT', value: '4.8 / 5.0', change: 'Target: 4.5', icon: Star, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Avg Handle Time', value: '4m 12s', change: '3% increase', icon: Timer, color: 'text-purple-500', bg: 'bg-purple-500/10' },
          { label: 'QA Compliance', value: '98.2%', change: 'Top Tier', icon: CheckCircle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-5 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{stat.label}</span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-full ${stat.bg} ${stat.color}`}>
                <stat.icon size={16} />
              </span>
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className={`mt-1 text-xs ${stat.change.includes('+') ? 'text-green-400' : 'text-slate-400'}`}>
              {stat.change}
            </div>
          </div>
        ))}
      </div>

      {/* Table Section */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 size-4" />
            <input 
              className="w-full bg-slate-900/50 border-slate-700 rounded-xl pl-10 text-sm focus:border-primary focus:ring-primary transition-all text-slate-100 py-2" 
              placeholder="Search agents by name or ID..." 
              type="text"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <select className="bg-slate-900/50 border-slate-700 rounded-xl text-sm focus:border-primary focus:ring-primary py-2 px-4">
              <option>All Departments</option>
              <option>Customer Support</option>
              <option>Lead Generation</option>
            </select>
            <select className="bg-slate-900/50 border-slate-700 rounded-xl text-sm focus:border-primary focus:ring-primary py-2 px-4">
              <option>All Statuses</option>
              <option>Online</option>
              <option>Offline</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-white/5 uppercase text-xs font-semibold tracking-wider text-slate-400">
                <th className="px-6 py-4">Agent Name & ID</th>
                <th className="px-6 py-4">Department / Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Performance Score</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {MOCK_AGENTS.map((agent) => (
                <tr key={agent.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img src={agent.avatar} className="h-10 w-10 rounded-full object-cover border border-white/10" alt={agent.name} />
                      <div>
                        <div className="font-semibold text-white">{agent.name}</div>
                        <div className="text-xs text-slate-500">ID: {agent.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-white">{agent.department}</div>
                    <div className="text-xs text-slate-500">{agent.role}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      agent.status === 'online' ? 'bg-green-500/10 text-green-500' : 
                      agent.status === 'busy' ? 'bg-amber-500/10 text-amber-500' : 
                      'bg-slate-500/10 text-slate-400'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        agent.status === 'online' ? 'bg-green-500' : 
                        agent.status === 'busy' ? 'bg-amber-500' : 
                        'bg-slate-500'
                      }`}></span>
                      {agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div className="bg-primary h-full" style={{ width: `${(agent.performance / 5) * 100}%` }}></div>
                      </div>
                      <span className="font-medium text-white">{agent.performance}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 text-slate-400 hover:text-primary">
                        <Edit2 size={16} />
                      </button>
                      <button className="p-1.5 text-slate-400 hover:text-red-500">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-6 border-t border-white/5 flex items-center justify-between">
          <span className="text-xs text-slate-500">Showing 1 to {MOCK_AGENTS.length} of 142 agents</span>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:bg-slate-800 disabled:opacity-50">Previous</button>
            <button className="rounded-lg bg-primary/20 border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary">1</button>
            <button className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:bg-slate-800">2</button>
            <button className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:bg-slate-800">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
