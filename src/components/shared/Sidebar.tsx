import React from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import type { View } from '../../types';

interface SidebarProps {
    currentView: View;
    setView: (v: View) => void;
}

const adminNavItems = [
    { view: 'dashboard' as View, label: 'Dashboard', icon: '◉', desc: 'Overview' },
    { view: 'leads' as View, label: 'Leads', icon: '◎', desc: 'Manage' },
    { view: 'agents' as View, label: 'Agents', icon: '◈', desc: 'Fleet' },
    { view: 'campaigns' as View, label: 'Campaigns', icon: '⚑', desc: 'Operations' },
    { view: 'analytics' as View, label: 'Analytics', icon: '◇', desc: 'Reports' },
];

const agentNavItems = [
    { view: 'dashboard' as View, label: 'Dashboard', icon: '◉', desc: 'My Stats' },
    { view: 'my-leads' as View, label: 'My Leads', icon: '◎', desc: 'Manage' },
    { view: 'my-analytics' as View, label: 'Analytics', icon: '◇', desc: 'My Data' },
];

export default function Sidebar({ currentView, setView }: SidebarProps) {
    const { user, logout } = useAuth();
    const items = user?.role === 'admin' ? adminNavItems : agentNavItems;

    return (
        <aside className="w-64 h-screen flex flex-col glass-card border-r border-white/5 relative z-30 flex-shrink-0">
            {/* Header */}
            <div className="p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center glow-primary flex-shrink-0">
                        <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
                            <path d="M4 8h24M4 16h16M4 24h20" stroke="#ec5b13" strokeWidth="2.5" strokeLinecap="round" />
                            <circle cx="26" cy="24" r="4" fill="#ec5b13" />
                        </svg>
                    </div>
                    <div className="min-w-0">
                        <p className="text-white font-bold text-sm leading-tight truncate">ThinkOutsource</p>
                        <p className="text-primary text-[10px] font-semibold uppercase tracking-widest">CRM v2.0</p>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest px-3 mb-3">
                    {user?.role === 'admin' ? 'Admin Panel' : 'Agent Panel'}
                </p>
                {items.map(item => {
                    const active = currentView === item.view || (currentView === 'lead-detail' && item.view === (user?.role === 'admin' ? 'leads' : 'my-leads')) || (currentView === 'agent-detail' && item.view === 'agents');
                    return (
                        <motion.button
                            key={item.view}
                            onClick={() => setView(item.view)}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.97 }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group ${active
                                ? 'bg-primary/15 border border-primary/25 text-white'
                                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                                }`}
                        >
                            <span className={`text-lg ${active ? 'text-primary' : 'text-slate-500 group-hover:text-slate-300'}`}>{item.icon}</span>
                            <div>
                                <p className="text-sm font-semibold leading-tight">{item.label}</p>
                                <p className={`text-[10px] ${active ? 'text-primary/70' : 'text-slate-600'}`}>{item.desc}</p>
                            </div>
                            {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary glow-primary" />}
                        </motion.button>
                    );
                })}
            </nav>

            {/* User info + logout */}
            <div className="p-4 border-t border-white/5">
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                        {user?.name?.charAt(0) || '?'}
                    </div>
                    <div className="min-w-0">
                        <p className="text-white text-xs font-semibold truncate">{user?.name}</p>
                        <p className={`text-[10px] font-semibold uppercase tracking-widest ${user?.role === 'admin' ? 'text-primary' : 'text-accent-cyan'}`}>
                            {user?.role}
                        </p>
                    </div>
                </div>
                <motion.button
                    onClick={logout}
                    whileHover={{ x: 2 }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all text-xs font-semibold"
                >
                    <span>⎋</span> Sign out
                </motion.button>
            </div>

            {/* Status indicator */}
            <div className="px-5 pb-4">
                <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 glow-cyan" />
                    <span className="text-[9px] text-slate-600 uppercase tracking-widest font-bold">Live Sync Active</span>
                </div>
            </div>
        </aside>
    );
}
