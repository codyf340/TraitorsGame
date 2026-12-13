import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, Shield, Crown, UserMinus, MessageSquare } from 'lucide-react';

interface LogEntry {
    id: string;
    type: 'nomination' | 'veto' | 'hoh' | 'eviction' | 'chat';
    message: string;
    time: string;
}

interface ActivityLogProps {
    logs: LogEntry[];
}

export const ActivityLog: React.FC<ActivityLogProps> = ({ logs }) => {
    const getIcon = (type: string) => {
        switch (type) {
            case 'nomination': return <Target size={14} className="text-[#ff4d4d]" />;
            case 'veto': return <Shield size={14} className="text-[#00bfff]" />;
            case 'hoh': return <Crown size={14} className="text-[#ffd700]" />;
            case 'eviction': return <UserMinus size={14} className="text-[#ff4d4d]" />;
            default: return <MessageSquare size={14} className="text-[#8892b0]" />;
        }
    };

    return (
        <div className="w-full bg-[#FFD166] border-[6px] border-[#1a1a1a] shadow-[8px_8px_0_#1a1a1a] p-4 sm:p-6 mb-4 transform rotate-1 hover:-rotate-1 transition-all">
            <div className="inline-block bg-[#1a1a1a] border-4 border-[#1a1a1a] shadow-[4px_4px_0_#00E5FF] px-3 py-1 mb-6 transform -rotate-1 relative z-10">
                <h3 className="text-[#Fdfbf7] text-xs sm:text-sm font-black uppercase tracking-[0.2em] m-0 leading-none">ACTIVITY LOG</h3>
            </div>
            
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                <AnimatePresence initial={false}>
                    {logs.map((log) => (
                        <motion.div 
                            key={log.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex gap-4 items-start p-3 bg-[#Fdfbf7] border-4 border-[#1a1a1a] shadow-[4px_4px_0_#1a1a1a] transform hover:translate-x-1 hover:-translate-y-1 transition-all"
                        >
                            <div className="mt-1 shrink-0 bg-[#1a1a1a] p-1.5 border-2 border-[#1a1a1a]">
                                {getIcon(log.type)}
                            </div>
                            <div className="flex flex-col gap-1">
                                <p className="text-xs sm:text-sm text-[#1a1a1a] font-bold leading-tight uppercase tracking-wide">
                                    {log.message}
                                </p>
                                <span className="text-[10px] font-black text-[#1a1a1a] bg-[#00E5FF] border-2 border-[#1a1a1a] self-start px-2 py-0.5 mt-1 transform rotate-1">
                                    {log.time}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};
