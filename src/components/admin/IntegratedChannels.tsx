import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch, useAuth } from '../../contexts/AuthContext';
import Modal from '../shared/Modal';

type Tab = 'connections' | 'email' | 'automations';

function ConnectionsTab() {
    const SOCIALS = [
        { id: 'whatsapp', name: 'WhatsApp Business', desc: 'Connect your business number to send automated templates.', icon: '💬', color: '#25D366', connected: true },
        { id: 'facebook', name: 'Meta Facebook', desc: 'Sync Facebook CRM leads directly into the platform.', icon: '📘', color: '#1877F2', connected: true },
        { id: 'instagram', name: 'Instagram Direct', desc: 'Manage DM replies and auto-responses.', icon: '📸', color: '#E4405F', connected: false },
        { id: 'linkedin', name: 'LinkedIn', desc: 'Import B2B leads and automate Outreach.', icon: '💼', color: '#0A66C2', connected: false }
    ];

    const [accounts, setAccounts] = useState(SOCIALS);
    type ConfigType = 'meta' | 'linkedin' | 'whatsapp' | 'email' | null;
    const [configOpen, setConfigOpen] = useState<ConfigType>(null);
    const [config, setConfig] = useState({ 
        META_APP_ID: '', META_APP_SECRET: '', 
        LINKEDIN_CLIENT_ID: '', LINKEDIN_CLIENT_SECRET: '', 
        WA_ACCOUNT_ID: '', WA_TOKEN: '',
        SENDGRID_API_KEY: '',
        SENDER_EMAIL: 'admin@thinkoutsource.co.za'
    });
    const [status, setStatus] = useState<any>({ metaConfigured: false, linkedinConfigured: false, emailConfigured: false });
    const [connected, setConnected] = useState<any[]>([]);

    useEffect(() => {
        apiFetch('/api/integrations/settings').then(r => r.json()).then(setStatus).catch(() => {});
        apiFetch('/api/integrations/status').then(r => r.json()).then(setConnected).catch(() => {});
    }, []);

    const isConnected = (provider: string) => connected.some(c => c.provider === provider);

    const handleSaveConfig = async () => {
        if (configOpen === 'whatsapp') {
            await apiFetch('/api/integrations/whatsapp/config', { method: 'POST', body: JSON.stringify({ accountId: config.WA_ACCOUNT_ID, token: config.WA_TOKEN }) });
        } else if (configOpen === 'email') {
            await apiFetch('/api/integrations/settings', { method: 'POST', body: JSON.stringify({ SENDGRID_API_KEY: config.SENDGRID_API_KEY, SENDER_EMAIL: config.SENDER_EMAIL }) });
        } else {
            await apiFetch('/api/integrations/settings', { method: 'POST', body: JSON.stringify(config) });
        }
        setConfigOpen(null);
        apiFetch('/api/integrations/settings').then(r => r.json()).then(setStatus);
        apiFetch('/api/integrations/status').then(r => r.json()).then(setConnected).catch(() => {});
    };

    const toggleConnect = (id: string) => {
        if (id === 'facebook' || id === 'instagram') {
            if (!status.metaConfigured) return setConfigOpen('meta');
            window.location.href = `http://localhost:5001/api/integrations/meta/auth?token=${localStorage.getItem('token')}`;
        } else if (id === 'linkedin') {
            if (!status.linkedinConfigured) return setConfigOpen('linkedin');
            window.location.href = `http://localhost:5001/api/integrations/linkedin/auth?token=${localStorage.getItem('token')}`;
        } else if (id === 'whatsapp') {
            setConfigOpen('whatsapp');
        }
    };

    const inp = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary/50 text-sm";

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accounts.map(social => (
                <div key={social.id} className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden group">
                    <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity" style={{ background: social.color }} />
                    <div className="flex items-start justify-between mb-4 relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg" style={{ background: `${social.color}20`, border: `1px solid ${social.color}40`, color: social.color }}>
                                {social.icon}
                            </div>
                            <div>
                                <h3 className="text-white font-bold text-lg">{social.name}</h3>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className={`w-2 h-2 rounded-full ${isConnected(social.id === 'instagram' ? 'meta' : social.id) ? 'bg-emerald-400 glow-cyan' : 'bg-slate-600'}`} />
                                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{isConnected(social.id === 'instagram' ? 'meta' : social.id) ? 'Connected Active' : 'Not Connected'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <p className="text-sm text-slate-400 mb-6 relative z-10 leading-relaxed min-h-[40px]">{social.desc}</p>
                    <button
                        onClick={() => toggleConnect(social.id)}
                        className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all relative z-10 ${isConnected(social.id === 'instagram' ? 'meta' : social.id) ? 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10' : 'text-white shadow-lg'}`}
                        style={!isConnected(social.id === 'instagram' ? 'meta' : social.id) ? { background: social.color } : {}}
                    >
                        {isConnected(social.id === 'instagram' ? 'meta' : social.id) ? 'Reconnect Account' : `Connect ${social.name}`}
                    </button>
                </div>
            ))}

            <Modal open={!!configOpen} onClose={() => setConfigOpen(null)} title={`${configOpen === 'meta' ? 'Meta' : configOpen === 'linkedin' ? 'LinkedIn' : 'WhatsApp'} API Configuration`} wide>
                <div className="space-y-4">
                    <p className="text-sm text-slate-400 mb-4 bg-primary/10 border border-primary/20 p-4 rounded-xl">
                        {configOpen === 'meta' && "To securely authenticate, provide your Meta App ID and Secret from the Meta Developer dashboard."}
                        {configOpen === 'linkedin' && "To securely authenticate, provide your LinkedIn Client ID and Secret from the LinkedIn Developer dashboard."}
                        {configOpen === 'whatsapp' && "Enter your WhatsApp Business Account ID and Permanent System User Token from the Meta Business Suite."}
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        {configOpen === 'meta' && (
                            <>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Meta App ID</label>
                                    <input value={config.META_APP_ID} onChange={e=>setConfig({...config, META_APP_ID: e.target.value})} className={inp} placeholder="e.g. 129381203" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Meta App Secret</label>
                                    <input value={config.META_APP_SECRET} onChange={e=>setConfig({...config, META_APP_SECRET: e.target.value})} type="password" className={inp} placeholder="••••••••••••" />
                                </div>
                            </>
                        )}
                        {configOpen === 'linkedin' && (
                            <>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">LinkedIn Client ID</label>
                                    <input value={config.LINKEDIN_CLIENT_ID} onChange={e=>setConfig({...config, LINKEDIN_CLIENT_ID: e.target.value})} className={inp} placeholder="e.g. 78a9sx2..." />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">LinkedIn Client Secret</label>
                                    <input value={config.LINKEDIN_CLIENT_SECRET} onChange={e=>setConfig({...config, LINKEDIN_CLIENT_SECRET: e.target.value})} type="password" className={inp} placeholder="••••••••••••" />
                                </div>
                            </>
                        )}
                        {configOpen === 'whatsapp' && (
                            <>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">WhatsApp Business Account ID</label>
                                    <input value={config.WA_ACCOUNT_ID} onChange={e=>setConfig({...config, WA_ACCOUNT_ID: e.target.value})} className={inp} placeholder="e.g. 1029384756..." />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">System User Token</label>
                                    <input value={config.WA_TOKEN} onChange={e=>setConfig({...config, WA_TOKEN: e.target.value})} type="password" className={inp} placeholder="EAAG..." />
                                </div>
                            </>
                        )}
                        {configOpen === 'email' && (
                            <>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">SendGrid API Key</label>
                                    <input value={config.SENDGRID_API_KEY} onChange={e=>setConfig({...config, SENDGRID_API_KEY: e.target.value})} type="password" className={inp} placeholder="SG.xxxxxxxxxxxx" />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Verified Sender Email</label>
                                    <input value={config.SENDER_EMAIL} onChange={e=>setConfig({...config, SENDER_EMAIL: e.target.value})} className={inp} placeholder="admin@thinkoutsource.co.za" />
                                </div>
                            </>
                        )}
                    </div>
                    <div className="flex justify-end pt-4 gap-3">
                        <button onClick={() => setConfigOpen(null)} className="px-5 py-2 rounded-xl text-slate-400 font-bold border border-white/10 hover:bg-white/5 transition-all">Cancel</button>
                        <button onClick={handleSaveConfig} className="px-5 py-2 rounded-xl bg-primary text-white font-black glow-primary transition-all">Save & Continue</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

function EmailComposerTab() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const [subject, setSubject] = useState('');
    const [to, setTo] = useState('');
    const [body, setBody] = useState('');
    const [bulkMode, setBulkMode] = useState(false);
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [progress, setProgress] = useState(0);

    const handleSend = async () => {
        if((!bulkMode && !to) || !subject || !body) return;
        setSending(true);
        setProgress(0);
        
        try {
            const r = await apiFetch('/api/integrations/email/send', {
                method: 'POST',
                body: JSON.stringify({
                    to: bulkMode ? 'ALL_LEADS' : to,
                    subject,
                    body
                })
            });
            
            if (r.ok) {
                setSent(true);
                setTimeout(() => { setSent(false); setTo(''); setSubject(''); setBody(''); setBulkMode(false); }, 3000);
            } else {
                const d = await r.json();
                alert(d.error || 'Failed to send email. Ensure SendGrid is configured.');
            }
        } catch (err) {
            alert('Server error dispatching email.');
        } finally {
            setSending(false);
        }
    };

    const inp = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 text-sm";

    return (
        <div className="glass-card rounded-2xl p-8 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 to-blue-500" />
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-black text-white">Direct Email Blast</h2>
                    <p className="text-slate-400 text-sm mt-1">Send HTML emails to current leads using the CRM Admin Gateway.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => (window as any).openEmailConfig()} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white text-[10px] font-bold uppercase hover:bg-white/10 transition-all">⚙️ Setup SendGrid</button>
                    <div className="px-3 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 text-[10px] font-bold tracking-widest uppercase flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                        Infrastructure Live
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                {isAdmin && (
                    <div className="flex items-center gap-3 bg-white/3 p-4 rounded-2xl border border-white/5 mb-2">
                        <button 
                            onClick={() => setBulkMode(!bulkMode)}
                            className={`w-12 h-6 rounded-full transition-all relative ${bulkMode ? 'bg-primary' : 'bg-slate-700'}`}
                        >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${bulkMode ? 'left-7' : 'left-1'}`} />
                        </button>
                        <div>
                            <p className="text-white font-bold text-xs uppercase tracking-wider">Bulk Blast Mode</p>
                            <p className="text-slate-500 text-[10px]">When enabled, this will send to **ALL LEADS** in the CRM database.</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">To (Email Address)</label>
                        <input 
                            disabled={bulkMode}
                            value={bulkMode ? "ALL_SYSTEM_LEADS" : to} 
                            onChange={e=>setTo(e.target.value)} 
                            type="email" 
                            placeholder="customer@example.com" 
                            className={`${inp} disabled:opacity-50 disabled:bg-white/2`} 
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Compose As</label>
                        <select className={inp} defaultValue="admin">
                            <option value="admin">System Admin (admin@thinkoutsource.co.za)</option>
                            <option value="bounces">No Reply (noreply@thinkoutsource.co.za)</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Subject</label>
                    <input value={subject} onChange={e=>setSubject(e.target.value)} type="text" placeholder="Welcome aboard!" className={inp} />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Message Body</label>
                    <textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="Type your email content here. HTML tags supported." className={`${inp} h-40 resize-none font-mono text-cyan-50/80`} />
                </div>
                
                <div className="flex justify-end pt-2">
                    <button 
                        onClick={handleSend} 
                        disabled={sending || sent || (!bulkMode && !to) || !subject || !body}
                        className="px-8 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-black hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2"
                    >
                        {sending ? 'Dispatching Bulk...' : sent ? '✓ All Emails Dispatched!' : '✈ Send Secure Blast'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function AutomationsTab() {
    return (
        <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6 border border-white/5 bg-gradient-to-br from-primary/10 to-transparent">
                <h2 className="text-xl font-black text-white">Omnichannel Automations Engine</h2>
                <p className="text-slate-400 text-sm mt-1">Visually design IF-THEN workflows spanning SMS, WhatsApp, and Emails to auto-nurture your pipeline.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Active Workflows</h3>
                    {[
                        { title: 'New Facebook Lead Greeting', status: 'active', trig: 'New Lead via Meta API', act: 'Send WhatsApp Greeting' },
                        { title: 'Converted Lead Invoice', status: 'active', trig: 'Status = Converted', act: 'Send Email PDF' },
                        { title: 'Follow-up SMS Blast', status: 'paused', trig: 'No Answer > 2 Days', act: 'Send SMS "Still interested?"' }
                    ].map(flow => (
                        <div key={flow.title} className="glass-card p-4 rounded-xl border border-white/5 hover:border-primary/30 transition-all cursor-pointer">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="text-white font-bold text-sm leading-tight pr-4">{flow.title}</h4>
                                <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${flow.status === 'active' ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                            </div>
                            <div className="text-[10px] text-slate-400 space-y-1 mt-3 border-t border-white/5 pt-2">
                                <p><span className="text-primary font-bold">IF:</span> {flow.trig}</p>
                                <p><span className="text-cyan-400 font-bold">THEN:</span> {flow.act}</p>
                            </div>
                        </div>
                    ))}
                    <button className="w-full py-3 rounded-xl border border-dashed border-white/20 text-slate-400 hover:text-white hover:border-white/40 font-bold text-sm transition-all">
                        + Create New Automation
                    </button>
                </div>

                <div className="lg:col-span-2 glass-card rounded-2xl p-8 border border-white/5 flex flex-col items-center justify-center min-h-[400px] text-center bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LCAyNTUsLCAyNTUsIDAuMDUpIi8+PC9zdmc+')]">
                    <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-3xl mb-4 shadow-[0_0_30px_rgba(236,91,19,0.3)]">
                        ⚡
                    </div>
                    <h3 className="text-lg font-black text-white mb-2">Builder Canvas</h3>
                    <p className="text-slate-400 text-sm max-w-sm mb-6">Select a workflow from the left sidebar to edit its trigger conditions and sequenced timeline actions.</p>
                </div>
            </div>
        </div>
    );
}

export default function IntegratedChannels() {
    const [activeTab, setActiveTab] = useState<Tab>('connections');
    const [configTrigger, setConfigTrigger] = useState(0);
    const [configOpen, setConfigOpen] = useState<any>(null); // Lifted for the trigger

    useEffect(() => {
        if (configTrigger > 0) setConfigOpen('email');
    }, [configTrigger]);

    useEffect(() => {
        (window as any).openEmailConfig = () => {
            setActiveTab('connections');
            setConfigTrigger(prev => prev + 1);
        };
    }, []);

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Integrated Channels</h1>
                    <p className="text-slate-400 text-sm mt-1">Manage social accounts, email campaigns, and omnichannel automations.</p>
                </div>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/5 pb-2">
                {[
                    { id: 'connections', label: '🤝 Social Connections', activeColor: 'bg-primary/20 text-primary border-primary/30 shadow-[0_0_15px_rgba(236,91,19,0.15)]' },
                    { id: 'email', label: '✉️ Direct Email Composer', activeColor: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.15)]' },
                    { id: 'automations', label: '⚡ Automations Engine', activeColor: 'bg-violet-500/20 text-violet-400 border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.15)]' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as Tab)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all border ${activeTab === tab.id ? tab.activeColor : 'text-slate-400 hover:bg-white/5 hover:text-white border-transparent'}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Switcher */}
            <AnimatePresence mode="wait">
                 <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -10 }}
                    transition={{ duration: 0.2 }}
                 >
                     {activeTab === 'connections' && <ConnectionsTab />}
                     {activeTab === 'email' && <EmailComposerTab />}
                     {activeTab === 'automations' && <AutomationsTab />}
                 </motion.div>
            </AnimatePresence>
        </div>
    );
}
