import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, RadialBarChart, RadialBar } from 'recharts';
import { apiFetch } from '../../contexts/AuthContext';

export default function AdminAnalytics() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiFetch('/api/analytics/summary').then(r => r.json()).then(setData).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading analytics...</div>;
    if (!data) return <div className="text-red-400 text-center py-12">Failed to load analytics.</div>;

    const { summary, statusBreakdown, agentRanking, dailyVolume, priorityBreakdown } = data;
    const fmtDuration = (s: number) => `${Math.floor(s / 60)}m ${s % 60}s`;

    return (
        <div className="space-y-8">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-3xl font-black text-white tracking-tight">Fleet Analytics</h1>
                <p className="text-slate-400 text-sm mt-1">Real-time performance insights</p>
            </motion.div>

            {/* Summary row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Calls (Month)', value: summary.callsMonth },
                    { label: 'Conversions', value: summary.conversions },
                    { label: 'Avg Handle Time', value: fmtDuration(summary.avgDurationSecs) },
                    { label: 'Conversion Rate', value: `${summary.conversionRate}%` },
                ].map((s, i) => (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                        className="glass-card rounded-2xl p-5 border border-white/5">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">{s.label}</p>
                        <p className="text-3xl font-black text-white">{s.value}</p>
                    </motion.div>
                ))}
            </div>

            {/* Daily call volume */}
            <div className="glass-card rounded-2xl p-6 border border-white/5">
                <h3 className="text-sm font-bold text-white mb-1">Call Volume — Last 14 Days</h3>
                <p className="text-[11px] text-slate-500 mb-5">Calls vs conversions per day</p>
                <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={dailyVolume}>
                        <defs>
                            <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ec5b13" stopOpacity={0.3} /><stop offset="95%" stopColor="#ec5b13" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                        <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                        <Tooltip contentStyle={{ background: '#14080a', border: '1px solid rgba(236,91,19,0.3)', borderRadius: 12 }} />
                        <Area type="monotone" dataKey="calls" stroke="#ec5b13" fill="url(#g1)" strokeWidth={2} name="Calls" />
                        <Area type="monotone" dataKey="conversions" stroke="#22c55e" fill="url(#g2)" strokeWidth={2} name="Conversions" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Agent ranking bar chart */}
            <div className="glass-card rounded-2xl p-6 border border-white/5">
                <h3 className="text-sm font-bold text-white mb-1">Agent Call Volume (Month)</h3>
                <p className="text-[11px] text-slate-500 mb-5">Calls made this month per agent</p>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={agentRanking} layout="vertical">
                        <XAxis type="number" tick={{ fill: '#475569', fontSize: 10 }} />
                        <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={130} />
                        <Tooltip contentStyle={{ background: '#14080a', border: '1px solid rgba(236,91,19,0.3)', borderRadius: 12 }} />
                        <Bar dataKey="calls_count" fill="#ec5b13" radius={[0, 4, 4, 0]} name="Calls" />
                        <Bar dataKey="conversions" fill="#22c55e" radius={[0, 4, 4, 0]} name="Conversions" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Priority + Status breakdown side by side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card rounded-2xl p-6 border border-white/5">
                    <h3 className="text-sm font-bold text-white mb-4">Lead Priority Distribution</h3>
                    <div className="space-y-3">
                        {priorityBreakdown.map((p: any) => (
                            <div key={p.priority}>
                                <div className="flex justify-between text-xs text-slate-400 mb-1"><span className="capitalize">{p.priority}</span><span className="font-semibold text-white">{p.count}</span></div>
                                <div className="w-full bg-white/5 rounded-full h-2">
                                    <div className="h-2 rounded-full" style={{
                                        width: `${(p.count / priorityBreakdown.reduce((a: number, b: any) => a + b.count, 0)) * 100}%`,
                                        background: p.priority === 'high' ? '#ef4444' : p.priority === 'medium' ? '#f59e0b' : '#64748b'
                                    }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="glass-card rounded-2xl p-6 border border-white/5">
                    <h3 className="text-sm font-bold text-white mb-4">Lead Status Breakdown</h3>
                    <div className="space-y-2">
                        {statusBreakdown.map((s: any) => (
                            <div key={s.status} className="flex items-center justify-between p-2 rounded-lg bg-white/3">
                                <span className="text-sm text-slate-300 capitalize">{s.status}</span>
                                <span className="text-sm font-bold text-white">{s.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
