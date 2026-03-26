import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { apiFetch, useAuth } from '../../contexts/AuthContext';
import StatCard from '../shared/StatCard';
import type { Lead, CallLog } from '../../types';

interface AgentDashboardProps {
    onSelectLead: (id: number) => void;
}

export default function AgentDashboard({ onSelectLead }: AgentDashboardProps) {
    const { user } = useAuth();
    const [analytics, setAnalytics] = useState<any>(null);
    const [leads, setLeads] = useState<Lead[]>([]);
    const [recentCalls, setRecentCalls] = useState<CallLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            apiFetch(`/api/analytics/agent/${user!.id}`).then(r => r.json()),
            apiFetch('/api/leads').then(r => r.json()),
            apiFetch('/api/calls').then(r => r.json()),
        ]).then(([a, l, c]) => {
            setAnalytics(a);
            setLeads(Array.isArray(l) ? l.slice(0, 5) : []);
            setRecentCalls(Array.isArray(c) ? c.slice(0, 6) : []);
            setLoading(false);
        });
    }, [user]);

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading your dashboard...</div>;

    const callPct = analytics ? Math.min(100, Math.round((analytics.callsThisMonth / analytics.target.calls_target) * 100)) : 0;
    const convPct = analytics ? Math.min(100, Math.round((analytics.conversions / analytics.target.conversions_target) * 100)) : 0;
    const convRate = analytics?.callsThisMonth > 0 ? ((analytics.conversions / analytics.callsThisMonth) * 100).toFixed(1) : '0';
    const fmtDur = (s: number) => s ? `${Math.floor(s / 60)}m ${s % 60}s` : '—';
    const fmtDate = (d: string) => new Date(d).toLocaleString('en-ZA', { dateStyle: 'short', timeStyle: 'short' });

    const OUTCOME_COLORS: Record<string, string> = {
        answered: '#22c55e', converted: '#ec5b13', 'no-answer': '#ef4444',
        voicemail: '#a78bfa', 'follow-up': '#f59e0b', 'not-interested': '#64748b',
    };

    return (
        <div className="space-y-8">
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-3xl font-black text-white tracking-tight">
                    Welcome back, {user?.name?.split(' ')[0]} 👋
                </h1>
                <p className="text-slate-400 text-sm mt-1">{user?.department} · Personal dashboard</p>
            </motion.div>

            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard index={0} label="Response Rate" value={`${analytics?.responseRate ?? '0.0'}%`} trend="up" color="#3b82f6" />
                <StatCard index={1} label="Close Rate" value={`${analytics?.closeRate ?? '0.0'}%`} trend="up" color="#22c55e" />
                <StatCard index={2} label="Revenue Gen." value={`R${analytics?.revenueGenerated ?? 0}`} trend="up" color="#ec5b13" />
                <StatCard index={3} label="Avg Handle Time" value={fmtDur(analytics?.avgDurationSecs ?? 0)} />
            </div>

            {/* Target Progress */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                    { label: 'Call Target Progress', current: analytics?.callsThisMonth ?? 0, target: analytics?.target?.calls_target ?? 200, pct: callPct, color: '#ec5b13' },
                    { label: 'Conversion Target Progress', current: analytics?.conversions ?? 0, target: analytics?.target?.conversions_target ?? 20, pct: convPct, color: '#22c55e' },
                ].map(t => (
                    <motion.div key={t.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 border border-white/5">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">{t.label}</p>
                        <div className="flex items-end justify-between mb-3">
                            <div>
                                <span className="text-4xl font-black" style={{ color: t.color }}>{t.current}</span>
                                <span className="text-slate-500 text-sm ml-2">/ {t.target}</span>
                            </div>
                            <span className="text-2xl font-black text-white">{t.pct}%</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-3">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${t.pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
                                className="h-3 rounded-full" style={{ background: t.color }} />
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">{t.target - t.current > 0 ? `${t.target - t.current} more to hit target` : '🎯 Target achieved!'}</p>
                    </motion.div>
                ))}
            </div>

            {/* Bottom: recent leads + recent calls */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent assigned leads */}
                <div className="glass-card rounded-2xl p-6 border border-white/5">
                    <h3 className="text-sm font-bold text-white mb-4">My Active Leads</h3>
                    {leads.length === 0 ? <p className="text-slate-500 text-sm">No leads assigned yet.</p> : (
                        <div className="space-y-2">
                            {leads.map(lead => (
                                <motion.button key={lead.id} onClick={() => onSelectLead(lead.id)}
                                    whileHover={{ x: 4 }} className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/6 transition-all text-left">
                                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${lead.priority === 'high' ? 'bg-red-400' : lead.priority === 'medium' ? 'bg-amber-400' : 'bg-slate-500'}`} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-white truncate">{lead.name}</p>
                                        <p className="text-[11px] text-slate-500">{lead.company}</p>
                                    </div>
                                    <span className="text-[10px] text-slate-500 capitalize flex-shrink-0">{lead.status}</span>
                                </motion.button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent calls */}
                <div className="glass-card rounded-2xl p-6 border border-white/5">
                    <h3 className="text-sm font-bold text-white mb-4">Recent Calls</h3>
                    {recentCalls.length === 0 ? <p className="text-slate-500 text-sm">No calls logged yet.</p> : (
                        <div className="space-y-2">
                            {recentCalls.map(call => (
                                <div key={call.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3">
                                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: OUTCOME_COLORS[call.outcome] || '#64748b' }} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-white truncate">{(call as any).lead_name}</p>
                                        <p className="text-[11px] text-slate-500 capitalize">{call.outcome.replace('-', ' ')}</p>
                                    </div>
                                    <span className="text-[10px] text-slate-500 flex-shrink-0">{fmtDate(call.called_at)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
