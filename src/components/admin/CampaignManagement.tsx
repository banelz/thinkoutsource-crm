import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch, getApiUrl } from '../../lib/api';
import { Campaign, Agent } from '../../types';
import Modal from '../shared/Modal';

export default function CampaignManagement() {
    const [campaigns, setCampaigns] = useState<any[]>([]);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState<any>(null);
    const [assignedAgents, setAssignedAgents] = useState<number[]>([]);

    // Facebook leads state
    const [unassignedLeads, setUnassignedLeads] = useState<any[]>([]);
    const [isAssignLeadModalOpen, setIsAssignLeadModalOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState<any>(null);
    const [selectedAgentForLead, setSelectedAgentForLead] = useState<number | null>(null);
    const [newCampaign, setNewCampaign] = useState({ name: '', description: '', status: 'active' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [cRes, aRes, lRes] = await Promise.all([
                apiFetch('/api/campaigns'),
                apiFetch('/api/agents'),
                apiFetch('/api/leads')
            ]);
            setCampaigns(await cRes.json());
            setAgents(await aRes.json());
            const allLeads = await lRes.json();
            setUnassignedLeads(allLeads.filter((l: any) => l.campaign === 'Facebook CRM' && !l.assigned_to));
        } catch (err) {
            console.error('Failed to fetch campaign data', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCampaign = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await apiFetch('/api/campaigns', {
                method: 'POST',
                body: JSON.stringify(newCampaign)
            });
            if (res.ok) {
                setIsCreateModalOpen(false);
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleOpenAssign = async (campaign: any) => {
        setSelectedCampaign(campaign);
        try {
            const res = await apiFetch(`/api/campaigns/${campaign.id}/agents`);
            const data = await res.json();
            setAssignedAgents(data.map((a: any) => a.id));
            setIsAssignModalOpen(true);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSaveAssignments = async () => {
        try {
            const res = await apiFetch(`/api/campaigns/${selectedCampaign.id}/agents`, {
                method: 'POST',
                body: JSON.stringify({ agentIds: assignedAgents })
            });
            if (res.ok) setIsAssignModalOpen(false);
        } catch (err) {
            console.error(err);
        }
    };

    const toggleAgent = (id: number) => {
        setAssignedAgents(prev =>
            prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
        );
    };

    if (loading) return <div className="animate-pulse space-y-4 pt-10 text-center text-slate-500">Loading campaign architecture...</div>;

    const inp = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-primary/60 transition-all";

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-black text-white tracking-tight">Campaign Strategy</h2>
                    <p className="text-slate-400 text-sm">Assign agents to operations and manage lead acquisition</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => setIsImportModalOpen(true)}
                        className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 transition-all flex items-center gap-2"
                    >
                        📥 Import Leads
                    </button>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all glow-primary"
                    >
                        + New Campaign
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaigns.map((c) => (
                    <motion.div
                        key={c.id}
                        layoutId={`c-${c.id}`}
                        className="glass-card p-6 rounded-3xl border border-white/10 flex flex-col justify-between"
                    >
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-white">{c.name}</h3>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${c.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-500/20 text-slate-400'}`}>
                                    {c.status}
                                </span>
                            </div>
                            <p className="text-slate-400 text-xs mb-6 line-clamp-2">{c.description || 'No description provided.'}</p>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={() => handleOpenAssign(c)}
                                className="w-full py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold hover:bg-white/10 transition-all"
                            >
                                Manage Agent Assignments
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Facebook CRM Integration Section */}
            <div className="mt-12">
                <div className="flex justify-between items-end mb-6">
                    <div>
                        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                            <span className="text-blue-500 font-serif italic text-3xl leading-none">f</span> Facebook CRM Integration
                        </h2>
                        <p className="text-slate-400 text-sm">Incoming unassigned leads from Facebook Lead Ads</p>
                    </div>
                    <button onClick={fetchData} className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 transition-all">
                        ↻ Refresh Leads
                    </button>
                </div>

                {unassignedLeads.length === 0 ? (
                    <div className="glass-card p-8 rounded-3xl border border-white/10 text-center">
                        <p className="text-slate-400">No unassigned Facebook leads currently.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {unassignedLeads.map((lead) => (
                            <div key={lead.id} className="glass-card p-6 rounded-3xl border border-blue-500/20 bg-blue-900/5 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-bl-full -z-10 blur-xl"></div>
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-bold text-white">{lead.name}</h3>
                                    <span className="text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest bg-blue-500/20 text-blue-400">
                                        New Lead
                                    </span>
                                </div>
                                <div className="space-y-2 mb-6">
                                    <p className="text-slate-300 text-sm flex items-center gap-2">✉️ {lead.email || 'No email'}</p>
                                    <p className="text-slate-300 text-sm flex items-center gap-2">📱 {lead.phone || 'No phone'}</p>
                                    <p className="text-slate-500 text-xs mt-2">Received: {new Date(lead.created_at).toLocaleString()}</p>
                                </div>
                                <button
                                    onClick={() => { setSelectedLead(lead); setSelectedAgentForLead(null); setIsAssignLeadModalOpen(true); }}
                                    className="w-full py-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold hover:bg-blue-500 hover:text-white transition-all"
                                >
                                    Assign to Agent
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Campaign Modal */}
            <Modal open={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Architecture: New Campaign">
                <form onSubmit={handleCreateCampaign} className="space-y-4 p-2">
                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Campaign Name</label>
                        <input required className={inp} value={newCampaign.name} onChange={e => setNewCampaign({ ...newCampaign, name: e.target.value })} placeholder="e.g. Q1 Enterprise Sales" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Context / Description</label>
                        <textarea className={inp} rows={3} value={newCampaign.description} onChange={e => setNewCampaign({ ...newCampaign, description: e.target.value })} placeholder="Main objectives for this campaign..." />
                    </div>
                    <button type="submit" className="w-full py-4 bg-primary text-white font-bold rounded-2xl glow-primary mt-4">Initialize Campaign →</button>
                </form>
            </Modal>

            {/* Assign Agents Modal */}
            <Modal open={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} title={`Assign Agents: ${selectedCampaign?.name}`}>
                <div className="space-y-4 p-2">
                    <p className="text-slate-400 text-xs mb-4">Selected agents will receive 500% of their daily target in unqualified leads from this campaign at shift start.</p>
                    <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                        {agents.map(a => (
                            <div
                                key={a.id}
                                onClick={() => toggleAgent(a.id)}
                                className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${assignedAgents.includes(a.id) ? 'bg-primary/20 border-primary/40' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                            >
                                <div>
                                    <p className="text-sm font-bold text-white">{a.name}</p>
                                    <p className="text-[10px] text-slate-500">{a.department}</p>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${assignedAgents.includes(a.id) ? 'bg-primary border-primary' : 'border-white/10'}`}>
                                    {assignedAgents.includes(a.id) && <span className="text-white text-[10px]">✓</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                    <button onClick={handleSaveAssignments} className="w-full py-4 bg-primary text-white font-bold rounded-2xl glow-primary mt-4">Save Strategy Assignments</button>
                </div>
            </Modal>

            {/* Assign Facebook Lead Modal */}
            <Modal open={isAssignLeadModalOpen} onClose={() => setIsAssignLeadModalOpen(false)} title={`Assign Lead: ${selectedLead?.name}`}>
                <div className="space-y-4 p-2">
                    <p className="text-slate-400 text-xs mb-4">Select an agent to handle this incoming Facebook lead.</p>
                    <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                        {agents.map(a => (
                            <div
                                key={a.id}
                                onClick={() => setSelectedAgentForLead(a.id)}
                                className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${selectedAgentForLead === a.id ? 'bg-blue-500/20 border-blue-500/40' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                            >
                                <div>
                                    <p className="text-sm font-bold text-white">{a.name}</p>
                                    <p className="text-[10px] text-slate-500">{a.department}</p>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${selectedAgentForLead === a.id ? 'bg-blue-500 border-blue-500' : 'border-white/10'}`}>
                                    {selectedAgentForLead === a.id && <span className="text-white text-[10px]">✓</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                    <button 
                        disabled={!selectedAgentForLead}
                        onClick={async () => {
                            if (!selectedAgentForLead) return;
                            try {
                                const res = await apiFetch(`/api/leads/${selectedLead.id}`, {
                                    method: 'PUT',
                                    body: JSON.stringify({ assigned_to: selectedAgentForLead })
                                });
                                if (res.ok) {
                                    setIsAssignLeadModalOpen(false);
                                    fetchData();
                                }
                            } catch (err) {
                                console.error('Failed to assign lead', err);
                            }
                        }} 
                        className="w-full py-4 bg-blue-500 text-white font-bold rounded-2xl glow-cyan mt-4 disabled:opacity-50 transition-all hover:bg-blue-600 cursor-pointer"
                    >
                        Confirm Assignment
                    </button>
                </div>
            </Modal>

            {/* Import Leads Modal */}
            <ImportModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} campaigns={campaigns} />
        </div>
    );
}

function ImportModal({ isOpen, onClose, campaigns }: any) {
    const [mode, setMode] = useState<'excel' | 'bulk'>('excel');
    const [selectedCampaignId, setSelectedCampaignId] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [bulkJson, setBulkJson] = useState('');
    const [uploading, setUploading] = useState(false);

    const handleImport = async () => {
        setUploading(true);
        try {
            if (mode === 'excel') {
                if (!file) return;
                const formData = new FormData();
                formData.append('file', file);
                // We don't use apiFetch for multipart easily, let's just use native fetch with token
                const token = localStorage.getItem('to_token');
                const res = await fetch(`${getApiUrl()}/api/leads/import/excel`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                if (res.ok) {
                    alert('Excel Import Successful');
                    onClose();
                }
            } else {
                const leads = JSON.parse(bulkJson);
                const res = await apiFetch('/api/leads/import/bulk', {
                    method: 'POST',
                    body: JSON.stringify({ leads })
                });
                if (res.ok) {
                    alert('Bulk Import Successful');
                    onClose();
                }
            }
        } catch (err) {
            console.error(err);
            alert('Import failed. Check console.');
        } finally {
            setUploading(false);
        }
    };

    const inp = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-primary/60 transition-all";

    return (
        <Modal open={isOpen} onClose={onClose} title="Advanced Lead Acquisition">
            <div className="space-y-6 p-2">
                <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5">
                    <button onClick={() => setMode('excel')} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'excel' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Excel Import</button>
                    <button onClick={() => setMode('bulk')} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'bulk' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>Bulk JSON API</button>
                </div>

                {mode === 'excel' ? (
                    <div className="space-y-4">
                        <div className="p-8 border-2 border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center gap-4 bg-white/2 hover:bg-white/5 transition-all text-center">
                            <span className="text-4xl text-primary/40">📊</span>
                            <div>
                                <p className="text-white font-bold text-sm">Drop Excel file here</p>
                                <p className="text-slate-500 text-[10px] mt-1 uppercase tracking-widest">Supports .xlsx, .xls, .csv</p>
                            </div>
                            <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" id="excel-file" />
                            <label htmlFor="excel-file" className="cursor-pointer px-4 py-2 bg-white/10 rounded-xl text-white text-xs font-bold hover:bg-white/15 transition-all">Select File</label>
                            {file && <p className="text-primary text-xs font-bold">Selected: {file.name}</p>}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">JSON Array Data</label>
                        <textarea
                            className={`${inp} font-mono text-[10px]`}
                            rows={8}
                            placeholder='[ { "name": "John Doe", "email": "john@example.com", "phone": "..." }, ... ]'
                            value={bulkJson}
                            onChange={e => setBulkJson(e.target.value)}
                        />
                    </div>
                )}

                <button
                    onClick={handleImport}
                    disabled={uploading}
                    className="w-full py-4 bg-primary text-white font-bold rounded-2xl glow-primary disabled:opacity-50"
                >
                    {uploading ? 'Processing Architecture...' : 'Finalize Import →'}
                </button>
            </div>
        </Modal>
    );
}
