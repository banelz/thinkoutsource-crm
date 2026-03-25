import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { apiFetch } from '../../contexts/AuthContext';
import type { AgentStats } from '../../types';

interface AgentDetailProps {
    agentId: number;
    onBack: () => void;
}

const OUTCOME_COLORS: Record<string, string> = {
    answered: '#22c55e', converted: '#ec5b13', 'no-answer': '#ef4444',
    voicemail: '#a78bfa', 'follow-up': '#f59e0b', 'not-interested': '#64748b',
};

function fmtDuration(s: number) { return s ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : '—'; }
function fmtDate(d: string) { return new Date(d).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }); }

export default function AgentDetail({ agentId, onBack }: AgentDetailProps) {
    const [data, setData] = useState<AgentStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        apiFetch(`/api/agents/${agentId}`).then(r => r.json()).then(setData).finally(() => setLoading(false));
    }, [agentId]);

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading agent data...</div>;
    if (!data) return <div className="text-red-400 text-center py-12">Failed to load agent data.</div>;

    const { agent, monthlyStats, leadStats, recentCalls, target } = data;
    const callTotal = monthlyStats.reduce((s, m) => s + (m.total_calls || 0), 0);
    const convTotal = monthlyStats.reduce((s, m) => s + (m.conversions || 0), 0);
    const callsThisMonth = monthlyStats.at(-1)?.total_calls || 0;
    const callPct = Math.min(100, Math.round((callsThisMonth / target.calls_target) * 100));
    const convPct = Math.min(100, Math.round((convTotal / target.conversions_target) * 100));

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <motion.button onClick={onBack} whileHover={{ x: -2 }} className="text-slate-500 hover:text-white transition-colors text-sm flex items-center gap-1.5">
                    ← Back
                </motion.button>
                <div>
                    <h1 className="text-2xl font-black text-white">{agent.name}</h1>
                    <p className="text-slate-400 text-sm">{agent.department} · {agent.email}</p>
                </div>
                <span className={`ml-auto text-[11px] px-3 py-1 rounded-full font-bold border ${agent.is_active ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
                    {agent.is_active ? 'ACTIVE' : 'INACTIVE'}
                </span>
            </div>

            {/* Target progress */}
            <div className="grid grid-cols-2 gap-4">
                {[
                    { label: 'Calls This Month', current: callsThisMonth, target: target.calls_target, pct: callPct, color: '#ec5b13' },
                    { label: 'Conversions All-Time', current: convTotal, target: target.conversions_target, pct: convPct, color: '#22c55e' },
                ].map(t => (
                    <motion.div key={t.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 border border-white/5">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">{t.label}</p>
                        <div className="flex items-end gap-2 mb-3">
                            <span className="text-4xl font-black" style={{ color: t.color }}>{t.current}</span>
                            <span className="text-slate-500 text-sm pb-1">/ {t.target}</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2">
                            <div className="h-2 rounded-full transition-all duration-700" style={{ width: `${t.pct}%`, background: t.color }} />
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">{t.pct}% of target</p>
                    </motion.div>
                ))}
            </div>

            {/* Monthly call chart */}
            <div className="glass-card rounded-2xl p-6 border border-white/5">
                <h3 className="text-sm font-bold text-white mb-4">Call History — Last 6 Months</h3>
                <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={monthlyStats}>
                        <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                        <Tooltip contentStyle={{ background: '#14080a', border: '1px solid rgba(236,91,19,0.3)', borderRadius: 12 }} />
                        <Bar dataKey="total_calls" fill="#ec5b13" radius={[4, 4, 0, 0]} name="Calls" />
                        <Bar dataKey="conversions" fill="#22c55e" radius={[4, 4, 0, 0]} name="Conversions" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Lead status breakdown */}
            {leadStats.length > 0 && (
                <div className="glass-card rounded-2xl p-6 border border-white/5">
                    <h3 className="text-sm font-bold text-white mb-4">Lead Status Breakdown</h3>
                    <div className="flex flex-wrap gap-3">
                        {leadStats.map((s: any) => (
                            <div key={s.status} className="bg-white/5 rounded-xl px-4 py-3 text-center min-w-[80px]">
                                <p className="text-xl font-black text-white">{s.count}</p>
                                <p className="text-[10px] text-slate-500 capitalize mt-0.5">{s.status}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recent calls */}
            <div className="glass-card rounded-2xl p-6 border border-white/5">
                <h3 className="text-sm font-bold text-white mb-4">Recent Call Log</h3>
                {recentCalls.length === 0 ? <p className="text-slate-500 text-sm">No calls recorded yet.</p> : (
                    <div className="space-y-2">
                        {recentCalls.map((call: any) => (
                            <div key={call.id} className="flex items-center gap-4 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-all">
                                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: OUTCOME_COLORS[call.outcome] || '#64748b' }} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-white truncate">{call.lead_name}</p>
                                    <p className="text-[11px] text-slate-500">{call.lead_company}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-semibold capitalize" style={{ color: OUTCOME_COLORS[call.outcome] || '#94a3b8' }}>{call.outcome.replace('-', ' ')}</p>
                                    <p className="text-[10px] text-slate-500">{fmtDuration(call.duration_secs)} · {fmtDate(call.called_at)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
