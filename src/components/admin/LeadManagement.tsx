import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileUp } from 'lucide-react';
import { apiFetch } from '../../contexts/AuthContext';
import Modal from '../shared/Modal';
import type { Lead, LeadStatus, LeadPriority, Agent } from '../../types';
import type { View } from '../../types';

const STATUS_LABELS: Record<LeadStatus, string> = {
    new: 'New', contacted: 'Contacted', qualified: 'Qualified',
    proposal: 'Proposal', converted: 'Converted', lost: 'Lost', 'follow-up': 'Follow-Up'
};
const STATUS_COLORS: Record<string, string> = {
    new: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    contacted: 'text-violet-400 bg-violet-400/10 border-violet-400/20',
    qualified: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    proposal: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    converted: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    lost: 'text-red-400 bg-red-400/10 border-red-400/20',
    'follow-up': 'text-orange-300 bg-orange-300/10 border-orange-300/20',
};
const PRIORITY_COLORS: Record<string, string> = {
    high: 'text-red-400', medium: 'text-amber-400', low: 'text-slate-400'
};

interface LeadManagementProps {
    onSelectLead: (id: number) => void;
}

const emptyForm = { name: '', company: '', email: '', phone: '', location: '', status: 'new' as LeadStatus, priority: 'medium' as LeadPriority, score: '50', value: '', assigned_to: '' };

export default function LeadManagement({ onSelectLead }: LeadManagementProps) {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [addOpen, setAddOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchLeads = async () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (statusFilter) params.set('status', statusFilter);
        const r = await apiFetch(`/api/leads?${params}`);
        const data = await r.json();
        setLeads(Array.isArray(data) ? data : []);
        setLoading(false);
    };

    useEffect(() => { fetchLeads(); }, [search, statusFilter]);
    useEffect(() => {
        apiFetch('/api/agents').then(r => r.json()).then(data => Array.isArray(data) && setAgents(data));
    }, []);

    const handleStatusChange = async (id: number, status: LeadStatus) => {
        await apiFetch(`/api/leads/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
        setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this lead?')) return;
        await apiFetch(`/api/leads/${id}`, { method: 'DELETE' });
        setLeads(prev => prev.filter(l => l.id !== id));
    };

    const handleAddLead = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true); setError('');
        const r = await apiFetch('/api/leads', {
            method: 'POST',
            body: JSON.stringify({ ...form, score: parseInt(form.score) || 50, assigned_to: form.assigned_to ? parseInt(form.assigned_to) : null }),
        });
        if (r.ok) {
            setAddOpen(false);
            setForm(emptyForm);
            fetchLeads();
        } else {
            const d = await r.json();
            setError(d.error || 'Failed to create lead');
        }
        setSaving(false);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const r = await apiFetch('/api/leads/import/excel', {
                method: 'POST',
                // apiFetch handles Authorization header, but we need to let the browser set the Content-Type with boundary
                body: formData,
            });
            
            if (r.ok) {
                const data = await r.json();
                alert(`Successfully imported ${data.count} leads.`);
                fetchLeads();
            } else {
                const d = await r.json();
                alert(d.error || 'Failed to import leads.');
            }
        } catch (err) {
            alert('An error occurred during upload.');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const inp = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary/50 text-sm';

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Lead Management</h1>
                    <p className="text-slate-400 text-sm mt-1">{leads.length} leads total</p>
                </div>
                <div className="flex gap-3">
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileUpload} 
                        accept=".xlsx, .xls, .csv" 
                        className="hidden" 
                    />
                    <motion.button 
                        onClick={() => fileInputRef.current?.click()} 
                        disabled={uploading}
                        whileHover={{ scale: 1.03 }} 
                        whileTap={{ scale: 0.97 }}
                        className="flex items-center gap-2 bg-white/5 border border-white/10 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-white/10 transition-colors disabled:opacity-50"
                    >
                        <FileUp size={16} className={uploading ? "animate-pulse" : ""} />
                        {uploading ? 'Uploading...' : 'Upload Excel'}
                    </motion.button>
                    <motion.button onClick={() => setAddOpen(true)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm glow-primary">
                        + Add Lead
                    </motion.button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-3 flex-wrap">
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, company, email..."
                    className="flex-1 min-w-[200px] bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary/40 text-sm" />
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-slate-300 focus:outline-none focus:border-primary/40 text-sm">
                    <option value="">All Statuses</option>
                    {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
            </div>

            {/* Table */}
            <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/5">
                            {['Lead', 'Company', 'Status', 'Priority', 'Score', 'Assigned To', 'Calls', 'Actions'].map(h => (
                                <th key={h} className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={8} className="py-12 text-center text-slate-500">Loading leads...</td></tr>
                        ) : leads.length === 0 ? (
                            <tr><td colSpan={8} className="py-12 text-center text-slate-500">No leads found</td></tr>
                        ) : leads.map((lead, i) => (
                            <motion.tr key={lead.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                                className="border-b border-white/3 hover:bg-white/3 transition-colors group">
                                <td className="px-4 py-3">
                                    <button onClick={() => onSelectLead(lead.id)} className="text-sm font-semibold text-white hover:text-primary transition-colors text-left">
                                        {lead.name}
                                    </button>
                                    <p className="text-[10px] text-slate-500">{lead.email}</p>
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-300">{lead.company}</td>
                                <td className="px-4 py-3">
                                    <select value={lead.status} onChange={e => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                                        className={`text-[11px] font-bold px-2 py-1 rounded-lg border uppercase tracking-wide bg-transparent cursor-pointer focus:outline-none ${STATUS_COLORS[lead.status] || ''}`}>
                                        {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                                    </select>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`text-xs font-bold uppercase ${PRIORITY_COLORS[lead.priority]}`}>{lead.priority}</span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-1.5 bg-white/10 rounded-full"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${lead.score}%` }} /></div>
                                        <span className="text-xs text-slate-300 font-semibold">{lead.score}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-400">{lead.assigned_to_name || '—'}</td>
                                <td className="px-4 py-3 text-sm text-slate-400">{lead.call_count ?? 0}</td>
                                <td className="px-4 py-3">
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => onSelectLead(lead.id)} className="text-xs text-primary hover:underline">View</button>
                                        <button onClick={() => handleDelete(lead.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                                    </div>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Lead Modal */}
            <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add New Lead" wide>
                <form onSubmit={handleAddLead} className="grid grid-cols-2 gap-4">
                    <div className="col-span-2"><label className="block text-xs text-slate-400 mb-1">Full Name *</label><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inp} placeholder="John Smith" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Company</label><input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} className={inp} placeholder="Acme Corp" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inp} placeholder="john@acme.com" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Phone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={inp} placeholder="+27 11 000 0000" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Location</label><input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className={inp} placeholder="Cape Town, SA" /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Status</label>
                        <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as LeadStatus })} className={`${inp} cursor-pointer`}>
                            {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                    </div>
                    <div><label className="block text-xs text-slate-400 mb-1">Priority</label>
                        <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as LeadPriority })} className={`${inp} cursor-pointer`}>
                            <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                        </select>
                    </div>
                    <div><label className="block text-xs text-slate-400 mb-1">Score (0–100)</label><input type="number" min="0" max="100" value={form.score} onChange={e => setForm({ ...form, score: e.target.value })} className={inp} /></div>
                    <div><label className="block text-xs text-slate-400 mb-1">Value (e.g. R50,000)</label><input value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} className={inp} placeholder="R50,000" /></div>
                    <div className="col-span-2"><label className="block text-xs text-slate-400 mb-1">Assign To Agent</label>
                        <select value={form.assigned_to} onChange={e => setForm({ ...form, assigned_to: e.target.value })} className={`${inp} cursor-pointer`}>
                            <option value="">Unassigned</option>
                            {agents.map(a => <option key={a.id} value={a.id}>{a.name} ({a.department})</option>)}
                        </select>
                    </div>
                    {error && <div className="col-span-2 text-red-400 text-sm bg-red-500/10 rounded-xl px-4 py-2">{error}</div>}
                    <div className="col-span-2 flex gap-3 justify-end mt-2">
                        <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-sm border border-white/10 hover:border-white/20 transition-all">Cancel</button>
                        <button type="submit" disabled={saving} className="px-6 py-2 rounded-xl bg-primary text-white text-sm font-bold glow-primary disabled:opacity-50">
                            {saving ? 'Saving...' : 'Create Lead'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
