import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { apiFetch, useAuth } from '../../contexts/AuthContext';

function Leaderboard() {
    const [ranking, setRanking] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiFetch('/api/analytics/leaderboard').then(r => r.json()).then(setRanking).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="h-20 animate-pulse bg-white/5 rounded-2xl" />;

    return (
        <div className="glass-card rounded-2xl p-6 border border-white/5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                🏆 Team Leaderboard <span className="text-[10px] text-slate-500 font-normal uppercase tracking-widest">(Current Month)</span>
            </h3>
            <div className="space-y-2">
                {ranking.map((r, i) => (
                    <div key={r.name} className="flex items-center gap-4 p-3 rounded-xl bg-white/3 border border-white/5">
                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs ${i === 0 ? 'bg-amber-400 text-amber-950' : i === 1 ? 'bg-slate-300 text-slate-900' : i === 2 ? 'bg-orange-400 text-orange-950' : 'bg-white/10 text-slate-400'}`}>
                            {i + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-white truncate">{r.name}</p>
                            <p className="text-[10px] text-slate-500">{r.department}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-black text-white">{r.conversions}</p>
                            <p className="text-[9px] text-slate-500 uppercase font-bold">Conversions</p>
                        </div>
                        <div className="text-right min-w-[60px]">
                            <p className="text-sm font-bold text-slate-300">{r.calls_count}</p>
                            <p className="text-[9px] text-slate-500 uppercase font-bold">Calls</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function MyAnalytics() {
    const { user } = useAuth();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiFetch(`/api/analytics/agent/${user!.id}`)
            .then(r => r.json()).then(setData).finally(() => setLoading(false));
    }, [user]);

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading your analytics...</div>;
    if (!data) return <div className="text-red-400 text-center py-12">Failed to load analytics.</div>;

    const { callsThisMonth, conversions, totalLeads, avgDurationSecs, target, dailyCalls, outcomes, responseRate, closeRate, revenueGenerated } = data;
    const callPct = target && target.calls_target > 0 ? Math.min(100, Math.round((callsThisMonth / target.calls_target) * 100)) : 0;
    const convPct = target && target.conversions_target > 0 ? Math.min(100, Math.round((conversions / target.conversions_target) * 100)) : 0;
    const fmtDur = (s: number) => `${Math.floor(s / 60)}m ${s % 60}s`;

    const OUTCOME_COLORS: Record<string, string> = {
        answered: '#22c55e', converted: '#ec5b13', 'no-answer': '#ef4444',
        voicemail: '#a78bfa', 'follow-up': '#f59e0b', 'not-interested': '#64748b',
    };

    return (
        <div className="space-y-8">
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-3xl font-black text-white tracking-tight">My Analytics</h1>
                <p className="text-slate-400 text-sm mt-1">Personal performance — current month</p>
            </motion.div>

            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Response Rate', value: `${responseRate || 0}%`, color: '#3b82f6' },
                    { label: 'Close Rate', value: `${closeRate || 0}%`, color: '#22c55e' },
                    { label: 'Revenue Generated', value: `R${revenueGenerated || 0}`, color: '#ec5b13' },
                    { label: 'Avg Handle Time', value: fmtDur(avgDurationSecs || 0) },
                ].map((s, i) => (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                        className="glass-card rounded-2xl p-5 border border-white/5">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">{s.label}</p>
                        <p className="text-3xl font-black" style={s.color ? { color: s.color } : { color: 'white' }}>{s.value}</p>
                    </motion.div>
                ))}
            </div>

            {/* Target progress rings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                    { label: 'Monthly Call Target', current: callsThisMonth, target: target.calls_target, pct: callPct, color: '#ec5b13' },
                    { label: 'Monthly Conversion Target', current: conversions, target: target.conversions_target, pct: convPct, color: '#22c55e' },
                ].map(t => (
                    <motion.div key={t.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-6 border border-white/5 flex items-center gap-6">
                        {/* SVG ring */}
                        <div className="relative w-20 h-20 flex-shrink-0">
                            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                                <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                                <circle cx="18" cy="18" r="15.9" fill="none" stroke={t.color} strokeWidth="3"
                                    strokeDasharray={`${t.pct} ${100 - t.pct}`} strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-sm font-black text-white">{t.pct}%</span>
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{t.label}</p>
                            <p className="text-3xl font-black" style={{ color: t.color }}>{t.current}</p>
                            <p className="text-slate-500 text-sm">of {t.target} goal</p>
                            <p className="text-[11px] text-slate-600 mt-1">{t.target - t.current > 0 ? `${t.target - t.current} remaining` : '🎯 Achieved!'}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Daily call volume chart */}
            <div className="glass-card rounded-2xl p-6 border border-white/5">
                <h3 className="text-sm font-bold text-white mb-1">Daily Call Activity — Last 14 Days</h3>
                <p className="text-[11px] text-slate-500 mb-5">Your calls vs conversions per day</p>
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={dailyCalls}>
                        <defs>
                            <linearGradient id="myCallGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ec5b13" stopOpacity={0.3} /><stop offset="95%" stopColor="#ec5b13" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="myConvGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                        <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                        <Tooltip contentStyle={{ background: '#14080a', border: '1px solid rgba(236,91,19,0.3)', borderRadius: 12 }} />
                        <Area type="monotone" dataKey="calls" stroke="#ec5b13" fill="url(#myCallGrad)" strokeWidth={2} name="Calls" />
                        <Area type="monotone" dataKey="conversions" stroke="#22c55e" fill="url(#myConvGrad)" strokeWidth={2} name="Conversions" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Leaderboard Section */}
            <Leaderboard />

            {/* Call outcomes */}
            {outcomes?.length > 0 && (
                <div className="glass-card rounded-2xl p-6 border border-white/5">
                    <h3 className="text-sm font-bold text-white mb-4">Call Outcome Breakdown (This Month)</h3>
                    <div className="space-y-3">
                        {outcomes.map((o: any) => {
                            const total = outcomes.reduce((s: number, x: any) => s + x.count, 0);
                            const pct = total > 0 ? Math.round((o.count / total) * 100) : 0;
                            return (
                                <div key={o.outcome}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="capitalize text-slate-300">{o.outcome.replace('-', ' ')}</span>
                                        <span className="font-semibold text-white">{o.count} ({pct}%)</span>
                                    </div>
                                    <div className="w-full bg-white/5 rounded-full h-2">
                                        <div className="h-2 rounded-full transition-all duration-500"
                                            style={{ width: `${pct}%`, background: OUTCOME_COLORS[o.outcome] || '#64748b' }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
