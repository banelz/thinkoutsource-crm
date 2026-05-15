import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/auth/Login';
import Sidebar from './components/shared/Sidebar';
import LeadDetail from './components/shared/LeadDetail';

// Admin pages
import AdminDashboard from './components/admin/AdminDashboard';
import LeadManagement from './components/admin/LeadManagement';
import AgentManagement from './components/admin/AgentManagement';
import AgentDetail from './components/admin/AgentDetail';
import AdminAnalytics from './components/admin/AdminAnalytics';
import CampaignManagement from './components/admin/CampaignManagement';
import IntegratedChannels from './components/admin/IntegratedChannels';
import UserSettings from './components/shared/UserSettings';

// Agent pages
import AgentDashboard from './components/agent/AgentDashboard';
import MyLeads from './components/agent/MyLeads';
import MyAnalytics from './components/agent/MyAnalytics';

import Signup from './components/auth/Signup';

import type { View } from './types';

function AppInner() {
  const { user, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null);

  // Expose global nav for auth (temporary for quick switching)
  (window as any).setCurrentView = (v: any) => {
    if (v === 'login' || v === 'signup') setAuthView(v);
    else setCurrentView(v);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background-dark flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return authView === 'login' ? <Login /> : <Signup />;
  }

  const handleSelectLead = (id: number) => {
    setSelectedLeadId(id);
    setCurrentView('lead-detail');
  };

  const handleSelectAgent = (id: number) => {
    setSelectedAgentId(id);
    setCurrentView('agent-detail');
  };

  const renderView = () => {
    if (currentView === 'settings') return <UserSettings />;
    
    if (currentView === 'lead-detail' && selectedLeadId !== null) {
      return <LeadDetail leadId={selectedLeadId} onBack={() => setCurrentView(user.role === 'admin' ? 'leads' : 'my-leads')} />;
    }
    if (currentView === 'agent-detail' && selectedAgentId !== null) {
      return <AgentDetail agentId={selectedAgentId} onBack={() => setCurrentView('agents')} />;
    }

    if (user.role === 'admin') {
      switch (currentView) {
        case 'dashboard': return <AdminDashboard />;
        case 'leads': return <LeadManagement onSelectLead={handleSelectLead} />;
        case 'agents': return <AgentManagement onSelectAgent={handleSelectAgent} />;
        case 'analytics': return <AdminAnalytics />;
        case 'campaigns': return <CampaignManagement />;
        case 'channels': return <IntegratedChannels />;
        default: return <AdminDashboard />;
      }
    } else {
      switch (currentView) {
        case 'dashboard': return <AgentDashboard onSelectLead={handleSelectLead} />;
        case 'my-leads': return <MyLeads onSelectLead={handleSelectLead} />;
        case 'my-analytics': return <MyAnalytics />;
        default: return <AgentDashboard onSelectLead={handleSelectLead} />;
      }
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background-dark">
      <Sidebar currentView={currentView} setView={(v) => { setCurrentView(v); }} />

      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Ambient background glows */}
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/8 blur-[140px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-15%] left-[-5%] w-[400px] h-[400px] bg-accent-cyan/6 blur-[120px] rounded-full pointer-events-none" />

        {/* Top header bar */}
        <header className="flex-shrink-0 flex items-center justify-between px-8 py-4 border-b border-white/5 glass-card z-10">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              {user.role === 'admin' ? 'Administration' : 'Agent Portal'}
            </p>
            <p className="text-sm font-semibold text-white capitalize">
              {currentView === 'lead-detail' ? 'Lead Detail' : currentView === 'agent-detail' ? 'Agent Detail' : currentView.replace('-', ' ')}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-glow" />
              <span className="text-[11px] text-slate-500 font-semibold hidden md:block">LIVE</span>
            </div>
            <button 
                onClick={() => setCurrentView('settings')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group"
            >
              <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xs font-black group-hover:scale-110 transition-transform">
                {user.name.charAt(0)}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-white leading-tight">{user.name}</p>
                <p className={`text-[9px] font-bold uppercase tracking-widest ${user.role === 'admin' ? 'text-primary' : 'text-accent-cyan'}`}>{user.role}</p>
              </div>
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView + String(selectedLeadId) + String(selectedAgentId)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="max-w-7xl mx-auto w-full"
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>

          <footer className="mt-16 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-600 border-t border-white/5 pt-6 gap-2 uppercase tracking-widest font-bold">
            <p>© 2026 ThinkOutsource BPO · thinkoutsource.co.za</p>
            <div className="flex gap-6">
              <a href="https://thinkoutsource.co.za" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">Website</a>
              <a href="#" className="hover:text-primary transition-colors">Support</a>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
