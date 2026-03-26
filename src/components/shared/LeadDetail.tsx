import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { apiFetch, useAuth } from '../../contexts/AuthContext';
import type { Lead, Note, CallLog } from '../../types';
import Modal from '../shared/Modal';

interface LeadDetailProps {
    leadId: number;
    onBack: () => void;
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
const OUTCOME_COLORS: Record<string, string> = {
    answered: '#22c55e', converted: '#ec5b13', 'no-answer': '#ef4444',
    voicemail: '#a78bfa', 'follow-up': '#f59e0b', 'not-interested': '#64748b',
};

function fmtDate(d: string) { return new Date(d).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }); }
function fmtDur(s: number) { return s ? `${Math.floor(s / 60)}m ${s % 60}s` : '0s'; }

export default function LeadDetail({ leadId, onBack }: LeadDetailProps) {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const [lead, setLead] = useState<Lead | null>(null);
    const [notes, setNotes] = useState<Note[]>([]);
    const [calls, setCalls] = useState<CallLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [noteText, setNoteText] = useState('');
    const [addingNote, setAddingNote] = useState(false);
    const [callOpen, setCallOpen] = useState(false);
    const [callForm, setCallForm] = useState({ duration_secs: '0', outcome: 'answered', notes: '' });
    const [loggingCall, setLoggingCall] = useState(false);
    const [editing, setEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<Lead>>({});

    const fetchAll = async () => {
        setLoading(true);
        const [lRes, nRes, cRes] = await Promise.all([
            apiFetch(`/api/leads/${leadId}`),
            apiFetch(`/api/leads/${leadId}/notes`),
            apiFetch(`/api/calls/lead/${leadId}`),
        ]);
        const lData = await lRes.json();
        setLead(lData);
        setEditForm(lData);
        setNotes(await nRes.json());
        setCalls(await cRes.json());
        setLoading(false);
    };

    useEffect(() => { fetchAll(); }, [leadId]);

    const handleAddNote = async () => {
        if (!noteText.trim()) return;
        setAddingNote(true);
        const r = await apiFetch(`/api/leads/${leadId}/notes`, { method: 'POST', body: JSON.stringify({ content: noteText }) });
        if (r.ok) { const n = await r.json(); setNotes(prev => [...prev, n]); setNoteText(''); }
        setAddingNote(false);
    };

    const handleLogCall = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoggingCall(true);
        await apiFetch('/api/calls', { method: 'POST', body: JSON.stringify({ lead_id: leadId, ...callForm, duration_secs: parseInt(callForm.duration_secs) || 0 }) });
        setCallOpen(false);
        setCallForm({ duration_secs: '0', outcome: 'answered', notes: '' });
        fetchAll();
        setLoggingCall(false);
    };

    const handleSaveEdit = async () => {
        await apiFetch(`/api/leads/${leadId}`, { method: 'PUT', body: JSON.stringify(editForm) });
        setEditing(false);
        fetchAll();
    };

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading lead...</div>;
    if (!lead) return <div className="text-red-400 text-center py-12">Lead not found.</div>;

    const inp = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary/50 text-sm';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start gap-4">
                <motion.button onClick={onBack} whileHover={{ x: -2 }} className="text-slate-500 hover:text-white transition-colors text-sm mt-1">← Back</motion.button>
                <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-black text-white">{lead.name}</h1>
                        <span className={`text-[11px] px-2.5 py-1 rounded-full font-bold border uppercase ${STATUS_COLORS[lead.status] || ''}`}>{lead.status}</span>
                        <span className={`text-[11px] font-bold uppercase ${lead.priority === 'high' ? 'text-red-400' : lead.priority === 'medium' ? 'text-amber-400' : 'text-slate-400'}`}>{lead.priority} priority</span>
                    </div>
                    <p className="text-slate-400 text-sm mt-0.5">{lead.company} · {lead.location}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0 flex-wrap justify-end">
                    {lead.phone && (
                        <button 
                            onClick={() => {
                                window.location.href = `tel:${lead.phone}`;
                                setTimeout(() => setCallOpen(true), 400);
                            }}
                            className="flex items-center gap-1.5 bg-emerald-500 text-white px-5 py-2 rounded-xl text-sm font-black hover:bg-emerald-600 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] glow-cyan"
                        >
                            📞 Call via 3CX
                        </button>
                    )}
                    <button onClick={() => setCallOpen(true)} className="flex items-center gap-1.5 bg-primary/15 border border-primary/30 text-primary px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary/25 transition-all">
                        + Log Call
                    </button>
                    <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 bg-white/5 border border-white/10 text-slate-300 px-4 py-2 rounded-xl text-sm font-bold hover:bg-white/10 transition-all">
                        ✎ Edit
                    </button>
                </div>
            </div>

            {/* Detail cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Info */}
                <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-4">
                    <h3 className="text-sm font-bold text-white">Contact Information</h3>
                    {[
                        { label: 'Email', value: lead.email || '—' },
                        { label: 'Phone', value: lead.phone || '—' },
                        { label: 'Campaign', value: lead.campaign || '—' },
                        { label: 'Assigned To', value: lead.assigned_to_name || 'Unassigned' },
                        { label: 'Lead Value', value: lead.value || '—' },
                    ].map(f => (
                        <div key={f.label}>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">{f.label}</p>
                            <p className="text-sm text-slate-200">{f.value}</p>
                        </div>
                    ))}
                </div>

                {/* Score + call count */}
                <div className="space-y-4">
                    <div className="glass-card rounded-2xl p-5 border border-white/5">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Lead Score</p>
                        <div className="flex items-end gap-3 mb-2">
                            <span className="text-5xl font-black text-white">{lead.score}</span>
                            <span className="text-slate-500 pb-1">/100</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2.5">
                            <div className="h-2.5 rounded-full bg-primary transition-all" style={{ width: `${lead.score}%` }} />
                        </div>
                    </div>
                    <div className="glass-card rounded-2xl p-5 border border-white/5">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Total Calls</p>
                        <p className="text-5xl font-black text-white">{calls.length}</p>
                    </div>
                </div>
            </div>

            {/* Notes */}
            <div className="glass-card rounded-2xl p-6 border border-white/5">
                <h3 className="text-sm font-bold text-white mb-4">Notes ({notes.length})</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar mb-4">
                    {notes.length === 0 ? <p className="text-slate-500 text-sm">No notes yet. Add the first one.</p> : notes.map(note => (
                        <motion.div key={note.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white/3 rounded-xl p-4 border border-white/5">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-primary">{note.author_name}</span>
                                <span className="text-[10px] text-slate-500">{fmtDate(note.created_at)}</span>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed">{note.content}</p>
                        </motion.div>
                    ))}
                </div>
                <div className="flex gap-3">
                    <textarea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Add a note..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-primary/40 text-sm resize-none h-16"
                        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleAddNote())} />
                    <button onClick={handleAddNote} disabled={addingNote || !noteText.trim()}
                        className="px-5 rounded-xl bg-primary text-white text-sm font-bold glow-primary disabled:opacity-40 transition-all">
                        {addingNote ? '...' : 'Post'}
                    </button>
                </div>
            </div>

            {/* Call log */}
            <div className="glass-card rounded-2xl p-6 border border-white/5">
                <h3 className="text-sm font-bold text-white mb-4">Call Log ({calls.length})</h3>
                {calls.length === 0 ? <p className="text-slate-500 text-sm">No calls logged for this lead.</p> : (
                    <div className="space-y-2">
                        {calls.map(call => (
                            <div key={call.id} className="flex items-center gap-4 p-3 rounded-xl bg-white/3">
                                <div className="w-2 h-2 rounded-full" style={{ background: OUTCOME_COLORS[call.outcome] || '#64748b' }} />
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-white capitalize">{call.outcome.replace('-', ' ')}</p>
                                    {call.notes && <p className="text-[11px] text-slate-500">{call.notes}</p>}
                                </div>
                                <div className="text-right text-[11px] text-slate-500">
                                    <p>{fmtDur(call.duration_secs)}</p>
                                    <p>{fmtDate(call.called_at)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Log Call Modal */}
            <Modal open={callOpen} onClose={() => setCallOpen(false)} title="Log a Call">
                <form onSubmit={handleLogCall} className="space-y-4">
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Outcome</label>
                        <select value={callForm.outcome} onChange={e => setCallForm({ ...callForm, outcome: e.target.value })} className={inp}>
                            {['answered', 'no-answer', 'voicemail', 'converted', 'follow-up', 'not-interested'].map(o => (
                                <option key={o} value={o}>{o.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Duration (seconds)</label>
                        <input type="number" min="0" value={callForm.duration_secs} onChange={e => setCallForm({ ...callForm, duration_secs: e.target.value })} className={inp} />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Notes</label>
                        <textarea value={callForm.notes} onChange={e => setCallForm({ ...callForm, notes: e.target.value })}
                            className={`${inp} resize-none h-20`} placeholder="What happened on the call?" />
                    </div>
                    <div className="flex gap-3 justify-end">
                        <button type="button" onClick={() => setCallOpen(false)} className="px-4 py-2 rounded-xl text-slate-400 text-sm border border-white/10">Cancel</button>
                        <button type="submit" disabled={loggingCall} className="px-6 py-2 rounded-xl bg-primary text-white text-sm font-bold glow-primary">
                            {loggingCall ? 'Logging...' : 'Log Call'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Debt Review Payment Tracking UI */}
            {lead.status === 'converted' && (
                <div className="glass-card rounded-2xl p-6 border border-emerald-500/30 bg-emerald-900/5 mt-6 mb-6">
                    <h3 className="text-lg font-black text-emerald-400 mb-4 flex items-center gap-2">💰 Debt Review Payment Tracking</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Select Pricing Plan</label>
                            <select 
                                value={lead.payment_plan || ''} 
                                onChange={async (e) => {
                                    const plan = parseInt(e.target.value) || null;
                                    await apiFetch(`/api/leads/${lead.id}`, { method: 'PUT', body: JSON.stringify({ ...lead, payment_plan: plan }) });
                                    fetchAll();
                                }}
                                className={inp}
                            >
                                <option value="">-- No Plan Selected --</option>
                                <option value="7000">Once-off Payment (R7000)</option>
                                <option value="4000">R4000 / month (2 months to hit R8000)</option>
                                <option value="2000">R2000 / month (4 months to hit R8000)</option>
                                <option value="1000">R1000 / month (8 months to hit R8000)</option>
                                <option value="800">R800 / month (10 months to hit R8000)</option>
                            </select>
                            
                            {lead.payment_plan && (
                                <div className="mt-4">
                                    <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Next Debit Date</label>
                                    <input 
                                        type="date" 
                                        className={inp}
                                        value={lead.next_debit_date ? new Date(lead.next_debit_date).toISOString().split('T')[0] : ''}
                                        onChange={async (e) => {
                                            await apiFetch(`/api/leads/${lead.id}`, { method: 'PUT', body: JSON.stringify({ ...lead, next_debit_date: e.target.value }) });
                                            fetchAll();
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                        
                        {lead.payment_plan && (
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs font-bold text-slate-500 uppercase">Payments Made</span>
                                        <span className="text-xl font-black text-white">{lead.payments_made || 0} <span className="text-sm text-slate-500">/ {lead.payment_plan === 7000 ? 1 : Math.round(8000 / lead.payment_plan)}</span></span>
                                    </div>
                                    <div className="w-full bg-white/5 rounded-full h-3 mb-4 overflow-hidden">
                                        <motion.div 
                                            className="h-full rounded-full bg-emerald-500" 
                                            initial={{ width: 0 }} 
                                            animate={{ width: `${Math.min(100, ((lead.payments_made || 0) / (lead.payment_plan === 7000 ? 1 : 8000 / lead.payment_plan)) * 100)}%` }} 
                                        />
                                    </div>
                                    
                                    <p className="text-sm text-slate-300 mb-1">
                                        Next Scheduled Debit: <span className="font-bold text-white">{lead.next_debit_date ? new Date(lead.next_debit_date).toLocaleDateString() : 'Not Set'}</span>
                                    </p>
                                </div>
                                
                                <button 
                                    onClick={async () => {
                                        const res = await apiFetch(`/api/leads/${lead.id}/payment`, { method: 'POST' });
                                        if(res.ok) fetchAll();
                                    }}
                                    className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all mt-4 glow-primary"
                                >
                                    ✓ Log Debit Order Paid
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Edit Lead Modal */}
            <Modal open={editing} onClose={() => setEditing(false)} title="Edit Lead" wide>
                <div className="grid grid-cols-2 gap-4">
                    {[
                        { label: 'Name', key: 'name' },
                        { label: 'Company', key: 'company' },
                        { label: 'Email', key: 'email' },
                        { label: 'Phone', key: 'phone' },
                        { label: 'Location', key: 'location' },
                        { label: 'Campaign', key: 'campaign' },
                        { label: 'Value', key: 'value' },
                    ].map(f => (
                        <div key={f.key} className={f.key === 'name' ? 'col-span-2' : ''}>
                            <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
                            <input value={(editForm as any)[f.key] || ''} onChange={e => setEditForm({ ...editForm, [f.key]: e.target.value })} className={inp} />
                        </div>
                    ))}
                    <div className="col-span-2 flex gap-3 justify-end mt-2">
                        <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-xl text-slate-400 text-sm border border-white/10">Cancel</button>
                        <button onClick={handleSaveEdit} className="px-6 py-2 rounded-xl bg-primary text-white text-sm font-bold glow-primary">Save Changes</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
