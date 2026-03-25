import React from 'react';
import { motion } from 'motion/react';
import type { Metric } from '../../types';

interface StatCardProps extends Metric {
    index?: number;
}

function formatDuration(secs: number): string {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
}

export default function StatCard({ label, value, change, trend, color, sub, index = 0 }: StatCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            className="glass-card rounded-2xl p-5 border border-white/5 hover:border-primary/20 transition-all group relative overflow-hidden"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">{label}</p>
            <div className="flex items-end justify-between">
                <p className="text-3xl font-black text-white leading-none" style={color ? { color } : {}}>{value}</p>
                {change !== undefined && (
                    <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${trend === 'up' ? 'text-emerald-400 bg-emerald-400/10' :
                            trend === 'down' ? 'text-red-400 bg-red-400/10' :
                                'text-slate-400 bg-slate-400/10'
                        }`}>
                        <span>{trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}</span>
                        <span>{Math.abs(change)}%</span>
                    </div>
                )}
            </div>
            {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
            <div className="absolute bottom-0 left-0 h-0.5 w-full bg-gradient-to-r from-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </motion.div>
    );
}
