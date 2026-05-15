import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth, apiFetch } from '../../contexts/AuthContext';
import { User, Shield, Lock, Mail, Phone, Building, Send, CheckCircle2, XCircle, Clock } from 'lucide-react';

export default function UserSettings() {
    const { user } = useAuth();
    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        department: user?.department || ''
    });
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [adminReason, setAdminReason] = useState('');
    const [requestStatus, setRequestStatus] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        if (user?.role === 'agent') {
            fetchRequestStatus();
        }
    }, [user]);

    const fetchRequestStatus = async () => {
        try {
            const res = await apiFetch('/api/users/admin-request/status');
            if (res.ok) {
                const data = await res.json();
                setRequestStatus(data);
            }
        } catch (err) {
            console.error('Failed to fetch request status');
        }
    };

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            const res = await apiFetch('/api/users/profile', {
                method: 'PUT',
                body: JSON.stringify(profileForm)
            });
            if (!res.ok) throw new Error((await res.json()).error);
            setMessage({ type: 'success', text: 'Profile updated successfully' });
            // Update local user data if possible or tell user to refresh
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            const res = await apiFetch('/api/users/password', {
                method: 'PUT',
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword
                })
            });
            if (!res.ok) throw new Error((await res.json()).error);
            setMessage({ type: 'success', text: 'Password changed successfully' });
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handleAdminRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            const res = await apiFetch('/api/users/admin-request', {
                method: 'POST',
                body: JSON.stringify({ reason: adminReason })
            });
            if (!res.ok) throw new Error((await res.json()).error);
            setMessage({ type: 'success', text: 'Request submitted successfully' });
            setAdminReason('');
            fetchRequestStatus();
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message });
        } finally {
            setLoading(false);
        }
    };

    const inp = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary/60 focus:bg-white/8 transition-all text-sm";
    const label = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1";

    return (
        <div className="space-y-8 pb-12">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Account Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage your profile, security, and permissions.</p>
                </div>
            </div>

            {message.text && (
                <motion.div 
                    initial={{ opacity: 0, y: -10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-2xl flex items-center gap-3 border ${
                        message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}
                >
                    {message.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                    <p className="text-sm font-medium">{message.text}</p>
                </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Profile Settings */}
                <div className="lg:col-span-2 space-y-8">
                    <section className="glass-card rounded-3xl border border-white/5 overflow-hidden">
                        <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                <User size={20} />
                            </div>
                            <h2 className="font-bold text-white uppercase tracking-wider text-sm">Profile Details</h2>
                        </div>
                        <div className="p-8">
                            <form onSubmit={handleProfileSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className={label}>Full Name</label>
                                        <div className="relative">
                                            <User size={16} className="absolute left-4 top-3 text-slate-500" />
                                            <input className={`${inp} pl-11`} value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} placeholder="Full Name" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className={label}>Email Address</label>
                                        <div className="relative">
                                            <Mail size={16} className="absolute left-4 top-3 text-slate-500" />
                                            <input type="email" className={`${inp} pl-11`} value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} placeholder="Email" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className={label}>Phone Number</label>
                                        <div className="relative">
                                            <Phone size={16} className="absolute left-4 top-3 text-slate-500" />
                                            <input className={`${inp} pl-11`} value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} placeholder="Phone" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className={label}>Department</label>
                                        <div className="relative">
                                            <Building size={16} className="absolute left-4 top-3 text-slate-500" />
                                            <input className={`${inp} pl-11`} value={profileForm.department} onChange={e => setProfileForm({...profileForm, department: e.target.value})} placeholder="Department" />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <button disabled={loading} type="submit" className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all glow-primary disabled:opacity-50">
                                        {loading ? 'Updating...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </section>

                    <section className="glass-card rounded-3xl border border-white/5 overflow-hidden">
                        <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-accent-cyan/10 text-accent-cyan">
                                <Lock size={20} />
                            </div>
                            <h2 className="font-bold text-white uppercase tracking-wider text-sm">Security & Password</h2>
                        </div>
                        <div className="p-8">
                            <form onSubmit={handlePasswordSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className={label}>Current Password</label>
                                        <input type="password" className={inp} value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} placeholder="••••••••" />
                                    </div>
                                    <div>
                                        <label className={label}>New Password</label>
                                        <input type="password" className={inp} value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} placeholder="••••••••" />
                                    </div>
                                    <div>
                                        <label className={label}>Confirm New Password</label>
                                        <input type="password" className={inp} value={passwordForm.confirmPassword} onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} placeholder="••••••••" />
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <button disabled={loading} type="submit" className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-6 py-2.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50">
                                        Update Password
                                    </button>
                                </div>
                            </form>
                        </div>
                    </section>
                </div>

                {/* Admin Access Section */}
                <div className="space-y-8">
                    <section className="glass-card rounded-3xl border border-white/5 overflow-hidden">
                        <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                                <Shield size={20} />
                            </div>
                            <h2 className="font-bold text-white uppercase tracking-wider text-sm">Admin Privileges</h2>
                        </div>
                        <div className="p-8">
                            {user?.role === 'admin' ? (
                                <div className="text-center py-6">
                                    <div className="w-12 h-12 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Shield size={24} />
                                    </div>
                                    <h3 className="text-white font-bold mb-1">Administrator Active</h3>
                                    <p className="text-slate-500 text-xs leading-relaxed">You already have full system access. Use the sidebar to manage agents, leads, and analytics.</p>
                                </div>
                            ) : requestStatus ? (
                                <div className="space-y-6">
                                    <div className={`p-4 rounded-2xl border ${
                                        requestStatus.status === 'pending' ? 'bg-amber-500/5 border-amber-500/20' : 
                                        requestStatus.status === 'approved' ? 'bg-emerald-500/5 border-emerald-500/20' : 
                                        'bg-red-500/5 border-red-500/20'
                                    }`}>
                                        <div className="flex items-center gap-3 mb-3">
                                            {requestStatus.status === 'pending' ? <Clock className="text-amber-500" size={18} /> :
                                             requestStatus.status === 'approved' ? <CheckCircle2 className="text-emerald-500" size={18} /> :
                                             <XCircle className="text-red-500" size={18} />}
                                            <span className={`text-xs font-bold uppercase tracking-widest ${
                                                requestStatus.status === 'pending' ? 'text-amber-500' : 
                                                requestStatus.status === 'approved' ? 'text-emerald-500' : 
                                                'text-red-500'
                                            }`}>
                                                Request {requestStatus.status}
                                            </span>
                                        </div>
                                        <p className="text-slate-400 text-xs italic mb-2">"{requestStatus.reason}"</p>
                                        <p className="text-[10px] text-slate-500 font-semibold tracking-wide">Submitted: {new Date(requestStatus.created_at).toLocaleDateString()}</p>
                                        
                                        {requestStatus.admin_notes && (
                                            <div className="mt-4 pt-4 border-t border-white/5">
                                                <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Admin Response:</p>
                                                <p className="text-xs text-white leading-relaxed">{requestStatus.admin_notes}</p>
                                            </div>
                                        )}
                                    </div>
                                    {requestStatus.status === 'rejected' && (
                                        <button onClick={() => setRequestStatus(null)} className="w-full bg-white/5 hover:bg-white/10 text-white text-[11px] font-bold py-2 rounded-lg transition-all">
                                            Try Again
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <form onSubmit={handleAdminRequest} className="space-y-4">
                                    <p className="text-slate-500 text-xs leading-relaxed mb-4">Apply for administrative access to manage agents, campaigns, and system-wide analytics.</p>
                                    <div>
                                        <label className={label}>Reason for Request</label>
                                        <textarea 
                                            className={`${inp} min-h-[100px] resize-none`} 
                                            value={adminReason} 
                                            onChange={e => setAdminReason(e.target.value)}
                                            placeholder="Please describe why you need admin access..."
                                            required
                                        />
                                    </div>
                                    <button disabled={loading} type="submit" className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2">
                                        <Send size={16} />
                                        Submit Request
                                    </button>
                                </form>
                            )}
                        </div>
                    </section>

                    <section className="glass-card rounded-3xl border border-white/5 p-8 bg-gradient-to-br from-primary/10 to-transparent">
                        <h3 className="text-white font-bold mb-2">Need Help?</h3>
                        <p className="text-slate-400 text-xs leading-relaxed mb-6">If you're having trouble accessing certain features or need immediate assistance, contact our support team.</p>
                        <a href="mailto:support@thinkoutsource.co.za" className="text-primary text-xs font-bold hover:underline">support@thinkoutsource.co.za</a>
                    </section>
                </div>
            </div>
        </div>
    );
}
