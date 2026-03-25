import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
        } catch (err: any) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-background-dark">
            {/* Animated background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[150px] animate-pulse-glow" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent-cyan/10 rounded-full blur-[130px]" style={{ animationDelay: '1s', animation: 'pulse-glow 3s infinite' }} />
                <div className="absolute top-[40%] left-[50%] w-[300px] h-[300px] bg-accent-purple/10 rounded-full blur-[100px]" />
                {/* Grid lines */}
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(236,91,19,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(236,91,19,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="relative z-10 w-full max-w-md px-4"
            >
                {/* Logo area */}
                <motion.div className="text-center mb-10" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 mb-4 glow-primary">
                        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                            <path d="M4 8h24M4 16h16M4 24h20" stroke="#ec5b13" strokeWidth="2.5" strokeLinecap="round" />
                            <circle cx="26" cy="24" r="4" fill="#ec5b13" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight">ThinkOutsource</h1>
                    <p className="text-slate-400 text-sm mt-1 tracking-widest uppercase font-medium">CRM Command Centre</p>
                </motion.div>

                {/* Card */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card rounded-3xl p-8 border border-white/10"
                    style={{ background: 'rgba(20, 12, 8, 0.8)', backdropFilter: 'blur(24px)' }}
                >
                    <h2 className="text-xl font-bold text-white mb-1">Welcome back</h2>
                    <p className="text-slate-400 text-sm mb-6">Sign in to your dashboard</p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="you@thinkoutsource.co.za"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-primary/60 focus:bg-white/8 transition-all text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-primary/60 focus:bg-white/8 transition-all text-sm"
                            />
                        </div>

                        {error && (
                            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                                className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                                <span>⚠</span> {error}
                            </motion.div>
                        )}

                        <motion.button
                            type="submit"
                            disabled={loading}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all glow-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Authenticating...
                                </>
                            ) : 'Sign In →'}
                        </motion.button>
                    </form>

                    <div className="relative flex items-center justify-center py-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-white/10"></div>
                        </div>
                        <span className="relative bg-[#140c08] px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Or continue with</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => window.location.href = '/api/auth/google'}
                        className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-3 text-sm"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Google Account
                    </button>

                    <p className="text-slate-500 text-xs text-center mt-6">
                        Don't have an account?{' '}
                        <button
                            type="button"
                            onClick={() => (window as any).setCurrentView('signup')}
                            className="text-primary hover:underline font-bold"
                        >
                            Sign up here
                        </button>
                    </p>
                </motion.div>

                <div className="mt-8 text-center space-y-1">
                    <p className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">
                        © 2026 ThinkOutsource BPO · South Africa
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
