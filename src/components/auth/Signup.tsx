import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import { apiFetch } from '../../contexts/AuthContext';

export default function Signup() {
    const { login } = useAuth(); // We'll manually login after signup or redirect
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'agent', department: 'General', phone: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await apiFetch('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify(form)
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Registration failed');

            // Auto login after signup
            // In a real app, we might just store the token from data and update context
            window.location.reload(); // Simplest way to refresh state with new token in localStorage (if our context handles it)
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
        }
    };

    const inp = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-primary/60 focus:bg-white/8 transition-all text-sm";

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-background-dark">
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[150px] animate-pulse-glow" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-accent-cyan/10 rounded-full blur-[130px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-lg px-4"
            >
                <motion.div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-white tracking-tight">Join ThinkOutsource</h1>
                    <p className="text-slate-400 text-sm mt-1">Create your professional CRM account</p>
                </motion.div>

                <motion.div className="glass-card rounded-3xl p-8 border border-white/10" style={{ background: 'rgba(20, 12, 8, 0.8)', backdropFilter: 'blur(24px)' }}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Full Name</label>
                                <input required className={inp} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Doe" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Email</label>
                                <input type="email" required className={inp} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@company.com" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Password</label>
                                <input type="password" required className={inp} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Role</label>
                                <select className={inp} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                                    <option value="agent">Call Agent</option>
                                    <option value="admin">Administrator</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Department</label>
                                <input className={inp} value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} placeholder="Support" />
                            </div>
                        </div>

                        {error && <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">{error}</div>}

                        <motion.button
                            type="submit"
                            disabled={loading}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all glow-primary disabled:opacity-50 mt-4"
                        >
                            {loading ? 'Creating Account...' : 'Register Account →'}
                        </motion.button>
                    </form>

                    <p className="text-slate-500 text-xs text-center mt-6">
                        Already have an account?{' '}
                        <button onClick={() => (window as any).setCurrentView('login')} className="text-primary hover:underline font-bold">Sign in</button>
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}
