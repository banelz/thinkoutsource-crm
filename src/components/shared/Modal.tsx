import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    wide?: boolean;
}

export default function Modal({ open, onClose, title, children, wide }: ModalProps) {
    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={e => e.target === e.currentTarget && onClose()}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        className={`glass-card rounded-2xl border border-white/10 shadow-2xl w-full ${wide ? 'max-w-2xl' : 'max-w-lg'}`}
                        style={{ background: 'rgba(20, 12, 8, 0.95)', backdropFilter: 'blur(32px)' }}
                    >
                        <div className="flex items-center justify-between p-6 border-b border-white/5">
                            <h3 className="text-white font-bold text-lg">{title}</h3>
                            <button onClick={onClose} className="text-slate-500 hover:text-white text-xl transition-colors">✕</button>
                        </div>
                        <div className="p-6">{children}</div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
