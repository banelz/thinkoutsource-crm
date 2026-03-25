import React from 'react';
import { LayoutDashboard, Map, BarChart3, Users, Settings, Rocket, LogOut } from 'lucide-react';
import { View } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
}

export default function Sidebar({ currentView, setView }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'fleet-map', label: 'Fleet Map', icon: Map },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'agents', label: 'Agents', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-72 glass-card border-r border-white/5 flex flex-col p-6 z-20">
      <div className="flex items-center gap-3 mb-12">
        <div className="size-10 bg-primary rounded-xl flex items-center justify-center glow-primary">
          <Rocket className="text-white size-6" />
        </div>
        <h2 className="text-xl font-black tracking-tighter text-slate-100">ThinkOutsource</h2>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as View)}
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all",
              currentView === item.id 
                ? "bg-primary text-white glow-primary" 
                : "text-slate-400 hover:bg-white/5"
            )}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-white/5">
        <div className="flex items-center gap-3 p-2">
          <div className="size-10 rounded-full bg-gradient-to-tr from-accent-purple to-accent-cyan p-0.5">
            <div className="size-full rounded-full bg-background-dark overflow-hidden">
              <img 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDCoKRSja-ZHE6EBbt755nH6f8VQSzgNmaSd8dGnadkLMoAA1bKE54iwDvREARG-6r7nVu0N4JhsZrKtG0C7mU8M7dXfs6yEoIDElgYuuYm1t5gXqb3YlhI7LtlgCQdqL29C6xfR1ij7x8wXJCfcQSSHZN4QLlWby-AuRhLvaXt9h_RX3GU7z6659vMMwEXlduRFPI2c2E1I24oepfqbl0Q1SrdQ4nkTYqAhVgZblHAoRLcylF14s01fhmpc8KS8rOTdpYOisM9Ph4" 
                alt="Sarah Jenkins" 
              />
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-100">Sarah Jenkins</p>
            <p className="text-xs text-slate-500">Tier 3 Senior Agent</p>
          </div>
        </div>
        <button className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all">
          <LogOut size={14} />
          <span className="text-xs font-bold uppercase tracking-wider">End Shift</span>
        </button>
      </div>
    </aside>
  );
}
