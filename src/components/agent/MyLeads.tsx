import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { apiFetch, useAuth } from '../../contexts/AuthContext';
import type { Lead, LeadStatus, LeadPriority } from '../../types';

interface MyLeadsProps {
    onSelectLead: (id: number) => void;
}

const STATUS_COLORS: Record<string, string> = {
    new: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    contacted: 'text-violet-400 bg-violet-400/10 border-violet-400/20',
    qualified: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    proposal: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    converted: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    lost: 'text-red-400 bg-red-400/10 border-red-400/20',
    'follow-up': 'text-orange-300 bg-orange-300/10 border-orange-300/20',
};

export default function MyLeads({ onSelectLead }: MyLeadsProps) {
    const { user } = useAuth();
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (statusFilter) params.set('status', statusFilter);
        apiFetch(`/api/leads?${params}`)
            .then(r => r.json())
            .then(d => { setLeads(Array.isArray(d) ? d : []); setLoading(false); });
    }, [search, statusFilter]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black text-white tracking-tight">My Leads</h1>
                <p className="text-slate-400 text-sm mt-1">{leads.length} assigned to you</p>
            </div>

            <div className="flex gap-3">
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary/40 text-sm" />
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-primary/40">
                    <option value="">All</option>
                    {['new', 'contacted', 'qualified', 'proposal', 'converted', 'lost', 'follow-up'].map(s =>
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    )}
                </select>
            </div>

            {loading ? (
                <div className="text-center py-16 text-slate-500">Loading leads...</div>
            ) : leads.length === 0 ? (
                <div className="text-center py-16 text-slate-500">No leads assigned to you yet.</div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {leads.map((lead, i) => (
                        <motion.div key={lead.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                            className="glass-card rounded-2xl p-5 border border-white/5 hover:border-primary/25 transition-all group cursor-pointer"
                            onClick={() => onSelectLead(lead.id)}
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <p className="font-bold text-white text-sm">{lead.name}</p>
                                    <p className="text-[11px] text-slate-400">{lead.company} · {lead.location}</p>
                                </div>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border uppercase ${STATUS_COLORS[lead.status] || ''}`}>
                                    {lead.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 mb-3">
                                <div className="bg-white/3 rounded-xl p-2 text-center">
                                    <p className="text-sm font-black text-white">{lead.score}</p>
                                    <p className="text-[9px] text-slate-500 uppercase">Score</p>
                                </div>
                                <div className="bg-white/3 rounded-xl p-2 text-center">
                                    <p className="text-sm font-black text-white">{lead.call_count ?? 0}</p>
                                    <p className="text-[9px] text-slate-500 uppercase">Calls</p>
                                </div>
                                <div className="bg-white/3 rounded-xl p-2 text-center">
                                    <p className={`text-sm font-black ${lead.priority === 'high' ? 'text-red-400' : lead.priority === 'medium' ? 'text-amber-400' : 'text-slate-400'}`}>
                                        {lead.priority.charAt(0).toUpperCase()}
                                    </p>
                                    <p className="text-[9px] text-slate-500 uppercase">Priority</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 justify-between">
                                <span className="text-[11px] text-slate-500 truncate">{lead.email}</span>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                                    {lead.phone && (
                                        <a href={`tel:${lead.phone}`}
                                            className="text-[11px] text-emerald-400 border border-emerald-400/30 rounded-lg px-2 py-0.5 hover:bg-emerald-400/10 font-semibold">
                                            📞 Call
                                        </a>
                                    )}
                                    <button onClick={() => onSelectLead(lead.id)}
                                        className="text-[11px] text-primary border border-primary/30 rounded-lg px-2 py-0.5 hover:bg-primary/10 font-semibold">
                                        View →
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
