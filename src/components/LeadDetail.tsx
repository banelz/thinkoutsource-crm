import React from 'react';
import { User, Mail, Phone, MapPin, MessageSquare, History, PhoneCall, Save, ChevronLeft } from 'lucide-react';
import { MOCK_LEADS } from '../constants';
import { motion } from 'motion/react';

interface LeadDetailProps {
  onBack: () => void;
}

export default function LeadDetail({ onBack }: LeadDetailProps) {
  const lead = MOCK_LEADS[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Lead Management View</h1>
            <p className="text-slate-400 text-sm">Managing operational excellence for modern enterprise.</p>
          </div>
        </div>
        <div className="flex items-center bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl">
          <span className="relative flex h-3 w-3 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <span className="text-emerald-400 text-sm font-semibold uppercase tracking-wider">Status: Active Lead</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Profile & Form */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center space-x-4 mb-8">
              <div className="h-16 w-16 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                <User size={32} />
              </div>
              <div>
                <h2 className="text-xl font-bold">{lead.name}</h2>
                <p className="text-primary text-sm font-medium">{lead.company}</p>
                <p className="text-slate-500 text-xs">ID: {lead.id}</p>
              </div>
            </div>
            
            <form className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Full Name</label>
                <input 
                  className="w-full bg-surface-dark border-white/10 rounded-xl text-sm focus:border-primary focus:ring-primary text-slate-100 py-2 px-4" 
                  type="text" 
                  defaultValue={lead.name}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Email Address</label>
                <input 
                  className="w-full bg-surface-dark border-white/10 rounded-xl text-sm focus:border-primary focus:ring-primary text-slate-100 py-2 px-4" 
                  type="email" 
                  defaultValue={lead.email}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Phone Number</label>
                <input 
                  className="w-full bg-surface-dark border-white/10 rounded-xl text-sm focus:border-primary focus:ring-primary text-slate-100 py-2 px-4" 
                  type="tel" 
                  defaultValue={lead.phone}
                />
              </div>
              <button className="w-full mt-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors text-sm">
                Update Information
              </button>
            </form>
          </div>

          <div className="glass-card rounded-2xl p-6 border-primary/30">
            <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-4">Direct Communication</h3>
            <p className="text-sm text-slate-400 mb-6">Initiate an encrypted VOIP call directly from your agent dashboard to sync with Lead CRM.</p>
            <button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all glow-primary">
              <PhoneCall size={20} />
              <span className="text-lg">Initiate Call Now</span>
            </button>
          </div>
        </aside>

        {/* Right Column: Notes & History */}
        <section className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <MessageSquare className="text-primary size-5" />
                Interaction Notes
              </h3>
              <span className="text-xs text-slate-500">Auto-saving enabled</span>
            </div>
            <textarea 
              className="w-full h-32 bg-surface-dark border-white/10 rounded-xl text-sm focus:border-primary focus:ring-primary placeholder-slate-600 mb-4 p-4 text-slate-100" 
              placeholder="Type your notes about the latest interaction here..."
            ></textarea>
            <div className="flex justify-end">
              <button className="bg-primary px-6 py-2 rounded-xl font-semibold text-sm hover:brightness-110 transition-all flex items-center gap-2">
                <Save size={16} />
                Save Note
              </button>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white/5">
              <h3 className="font-bold">Contact History</h3>
            </div>
            <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto custom-scrollbar">
              {[
                { type: 'OUTBOUND CALL', date: 'Oct 24, 2023 - 14:30', content: 'Discussed offshore outsourcing hubs. Client interested in the Cape Town facility specifically for night-shift support. Requested pricing for 20 FTEs.', author: 'SJ', authorName: 'Sarah Jenkins' },
                { type: 'FOLLOW UP REQUIRED', date: 'Oct 22, 2023 - 09:15', content: 'Initial lead qualification complete. Client is looking for high-quality lead generation and SDR training solutions. Scalability is their main concern.', author: 'MA', authorName: 'Mark Admin', color: 'text-amber-500', bg: 'bg-amber-500/10' },
                { type: 'SYSTEM IMPORT', date: 'Oct 20, 2023 - 18:00', content: 'Lead imported from Web Proposal request form. Primary interest: Customer Service Support.', author: 'SYS', authorName: 'Automated Sync', color: 'text-blue-500', bg: 'bg-blue-500/10' },
              ].map((item, i) => (
                <div key={i} className="p-6 hover:bg-white/5 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${item.bg || 'bg-primary/10'} ${item.color || 'text-primary'}`}>{item.type}</span>
                    <span className="text-[10px] text-slate-500 italic">{item.date}</span>
                  </div>
                  <p className="text-sm text-slate-300">{item.content}</p>
                  <div className="mt-3 flex items-center space-x-2 text-xs text-slate-500">
                    <div className="h-5 w-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold">{item.author}</div>
                    <span>{item.authorName}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
