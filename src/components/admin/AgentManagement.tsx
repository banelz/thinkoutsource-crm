import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { apiFetch } from '../../contexts/AuthContext';
import Modal from '../shared/Modal';
import type { Agent } from '../../types';

interface AgentManagementProps {
    onSelectAgent: (id: number) => void;
}

const inp = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary/50 text-sm';

const emptyForm = { name: '', email: '', password: '', department: 'Customer Support', phone: '', calls_target: '200', conversions_target: '20' };

export default function AgentManagement({ onSelectAgent }: AgentManagementProps) {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);
    const [addOpen, setAddOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchAgents = () => {
        setLoading(true);
        apiFetch('/api/agents').then(r => r.json()).then(d => { setAgents(Array.isArray(d) ? d : []); setLoading(false); });
    };
    useEffect(() => { fetchAgents(); }, []);

    const handleToggleActive = async (agent: Agent) => {
        await apiFetch(`/api/agents/${agent.id}/active`, { method: 'PATCH', body: JSON.stringify({ is_active: !agent.is_active }) });
        fetchAgents();
    };

    const handleEnroll = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true); setError('');
        const r = await apiFetch('/api/agents', { method: 'POST', body: JSON.stringify(form) });
        if (r.ok) { setAddOpen(false); setForm(emptyForm); fetchAgents(); }
        else { const d = await r.json(); setError(d.error || 'Failed to enroll agent'); }
        setSaving(false);
    };

    const perfPct = (a: Agent) => a.calls_target > 0 ? Math.min(100, Math.round((a.calls_this_month / a.calls_target) * 100)) : 0;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Agent Fleet</h1>
                    <p className="text-slate-400 text-sm mt-1">{agents.filter(a => a.is_active).length} active · {agents.length} total</p>
                </div>
                <motion.button onClick={() => setAddOpen(true)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm glow-primary">
                    + Enroll Agent
                </motion.button>
            </div>

            {loading ? (
                <div className="text-center py-16 text-slate-500">Loading agents...</div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {agents.map((agent, i) => (
                        <motion.div key={agent.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                            className={`glass-card rounded-2xl p-5 border transition-all group cursor-pointer hover:border-primary/30 ${agent.is_active ? 'border-white/5' : 'border-white/3 opacity-60'}`}
                            onClick={() => onSelectAgent(agent.id)}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-lg border ${agent.is_active ? 'border-primary/30 bg-primary/10 text-primary' : 'border-slate-600/30 bg-slate-600/10 text-slate-500'}`}>
                                        {agent.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-white text-sm">{agent.name}</p>
                                        <p className="text-[11px] text-slate-400">{agent.department} · <span className="text-slate-500">{agent.email}</span></p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${agent.is_active ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' : 'text-slate-500 bg-slate-600/10 border-slate-600/20'}`}>
                                        {agent.is_active ? 'ACTIVE' : 'INACTIVE'}
                                    </span>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-3 mb-4">
                                {[
                                    { label: 'Calls/Month', value: agent.calls_this_month },
                                    { label: 'Conversions', value: agent.conversions },
                                    { label: 'Active Leads', value: agent.total_leads },
                                ].map(s => (
                                    <div key={s.label} className="bg-white/3 rounded-xl p-2.5 text-center">
                                        <p className="text-base font-black text-white">{s.value}</p>
                                        <p className="text-[9px] text-slate-500 uppercase tracking-wide mt-0.5">{s.label}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Progress bar */}
                            <div>
                                <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                                    <span>Monthly target progress</span>
                                    <span className="text-white font-semibold">{perfPct(agent)}% · {agent.calls_this_month}/{agent.calls_target}</span>
                                </div>
                                <div className="w-full bg-white/5 rounded-full h-2">
                                    <div className={`h-2 rounded-full transition-all duration-700 ${perfPct(agent) >= 100 ? 'bg-emerald-400' : perfPct(agent) >= 70 ? 'bg-primary' : 'bg-amber-500'}`}
                                        style={{ width: `${perfPct(agent)}%` }} />
                                </div>
                            </div>

                            {/* Actions row */}
                            <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                                <button onClick={(e) => { e.stopPropagation(); onSelectAgent(agent.id); }} className="text-xs text-primary hover:underline font-semibold">View Details</button>
                                <span className="text-slate-600">·</span>
                                <button onClick={(e) => { e.stopPropagation(); handleToggleActive(agent); }}
                                    className={`text-xs font-semibold hover:underline ${agent.is_active ? 'text-amber-400' : 'text-emerald-400'}`}>
                                    {agent.is_active ? 'Deactivate' : 'Reactivate'}
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Enroll Modal */}
            <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Enroll New Agent" wide>
                <form onSubmit={handleEnroll} className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs text-slate-400 mb-1">Full Name *</label><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inp} placeholder="Jane Doe" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Email *</label><input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inp} placeholder="jane@thinkoutsource.co.za" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Password *</label><input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className={inp} placeholder="••••••••" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Department</label><input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} className={inp} placeholder="Customer Support" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Phone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={inp} placeholder="+27 11 000 0000" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Calls Target/Month</label><input type="number" value={form.calls_target} onChange={e => setForm({ ...form, calls_target: e.target.value })} className={inp} /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Conversions Target/Month</label><input type="number" value={form.conversions_target} onChange={e => setForm({ ...form, conversions_target: e.target.value })} className={inp} /></div>
                    {error && <div className="col-span-2 text-red-400 text-sm bg-red-500/10 rounded-xl px-4 py-2">{error}</div>}
                    <div className="col-span-2 flex gap-3 justify-end mt-2">
                        <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-sm border border-white/10 transition-all">Cancel</button>
                        <button type="submit" disabled={saving} className="px-6 py-2 rounded-xl bg-primary text-white text-sm font-bold glow-primary disabled:opacity-50">
                            {saving ? 'Enrolling...' : 'Enroll Agent'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
