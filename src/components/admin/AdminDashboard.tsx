import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { apiFetch } from '../../contexts/AuthContext';
import StatCard from '../shared/StatCard';

const STATUS_COLORS: Record<string, string> = {
    new: '#00f2ff', contacted: '#a78bfa', qualified: '#f59e0b',
    proposal: '#ec5b13', converted: '#22c55e', lost: '#ef4444', 'follow-up': '#fb923c'
};

const PIE_COLORS = ['#ec5b13', '#00f2ff', '#a78bfa', '#f59e0b', '#22c55e', '#ef4444', '#fb923c'];

export default function AdminDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiFetch('/api/analytics/summary')
            .then(r => r.json())
            .then(setData)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading analytics...</div>;
    if (!data) return <div className="text-red-400 text-center py-12">Failed to load analytics. Is the server running?</div>;

    const { summary, statusBreakdown, agentRanking, dailyVolume } = data;

    const fmtDuration = (s: number) => `${Math.floor(s / 60)}m ${s % 60}s`;

    return (
        <div className="space-y-8">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-3xl font-black text-white tracking-tight">Command Centre</h1>
                <p className="text-slate-400 text-sm mt-1">Fleet overview · Live snapshot</p>
            </motion.div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard index={0} label="Total Calls (Month)" value={summary.callsMonth.toLocaleString()} trend="up" change={8.2} />
                <StatCard index={1} label="Active Agents" value={summary.activeAgents} trend="neutral" />
                <StatCard index={2} label="Conversion Rate" value={`${summary.conversionRate}%`} change={2.1} trend="up" color="#22c55e" />
                <StatCard index={3} label="Avg Handle Time" value={fmtDuration(summary.avgDurationSecs)} change={-3.2} trend="down" />
                <StatCard index={4} label="Total Leads" value={summary.totalLeads.toLocaleString()} sub="All time" />
                <StatCard index={5} label="New Leads" value={summary.newLeads} trend="up" change={14} color="#00f2ff" />
                <StatCard index={6} label="Conversions" value={summary.conversions} trend="up" change={5.6} color="#22c55e" />
                <StatCard index={7} label="Calls Today" value={summary.callsToday} />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Call Volume Chart */}
                <motion.div initialopacity={0} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-6 lg:col-span-2 border border-white/5">
                    <h3 className="text-sm font-bold text-white mb-1">Call Volume — Last 14 Days</h3>
                    <p className="text-[11px] text-slate-500 mb-5">Total calls vs conversions</p>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={dailyVolume}>
                            <defs>
                                <linearGradient id="callGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ec5b13" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ec5b13" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="convGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                            <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                            <Tooltip contentStyle={{ background: '#14080a', border: '1px solid rgba(236,91,19,0.3)', borderRadius: 12 }} />
                            <Area type="monotone" dataKey="calls" stroke="#ec5b13" fill="url(#callGrad)" strokeWidth={2} name="Calls" />
                            <Area type="monotone" dataKey="conversions" stroke="#22c55e" fill="url(#convGrad)" strokeWidth={2} name="Conversions" />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Lead Status Pie */}
                <motion.div animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-6 border border-white/5">
                    <h3 className="text-sm font-bold text-white mb-1">Lead Status Mix</h3>
                    <p className="text-[11px] text-slate-500 mb-4">Current distribution</p>
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie data={statusBreakdown} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={65} strokeWidth={0}>
                                {statusBreakdown.map((_: any, i: number) => (
                                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ background: '#14080a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-2">
                        {statusBreakdown.map((s: any, i: number) => (
                            <div key={s.status} className="flex items-center justify-between text-[11px]">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                                    <span className="text-slate-400 capitalize">{s.status}</span>
                                </div>
                                <span className="text-white font-semibold">{s.count}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Agent Ranking */}
            <motion.div animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="glass-card rounded-2xl p-6 border border-white/5">
                <h3 className="text-sm font-bold text-white mb-1">Agent Performance Ranking</h3>
                <p className="text-[11px] text-slate-500 mb-5">Current month · Calls & conversions</p>
                <div className="space-y-3">
                    {agentRanking.map((agent: any, i: number) => (
                        <motion.div key={agent.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                            className="flex items-center gap-4 p-3 rounded-xl bg-white/3 hover:bg-white/6 transition-all">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${i === 0 ? 'bg-yellow-400/20 text-yellow-400' : i === 1 ? 'bg-slate-400/20 text-slate-300' : i === 2 ? 'bg-orange-600/20 text-orange-500' : 'bg-white/5 text-slate-500'}`}>
                                #{i + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-semibold text-white truncate">{agent.name}</span>
                                    <span className="text-xs text-slate-400">{agent.calls_count} calls · {agent.conversions} wins</span>
                                </div>
                                <div className="w-full bg-white/5 rounded-full h-1.5">
                                    <div className="h-1.5 rounded-full bg-primary transition-all duration-500"
                                        style={{ width: `${Math.min(100, (agent.calls_count / (agentRanking[0]?.calls_count || 1)) * 100)}%` }} />
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-bold text-emerald-400">{agent.conversions > 0 ? `${Math.round((agent.conversions / agent.calls_count) * 100)}%` : '0%'}</p>
                                <p className="text-[10px] text-slate-600">conv. rate</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
