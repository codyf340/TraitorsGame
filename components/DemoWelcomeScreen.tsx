import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Dices, Club, Spade, Heart, Diamond } from 'lucide-react';
import { UserProfile } from '../types';

interface DemoWelcomeScreenProps {
    onClose: () => void;
    allUsers?: UserProfile[];
}

export const DemoWelcomeScreen: React.FC<DemoWelcomeScreenProps> = ({ onClose }) => {
    return (
        <AnimatePresence>
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4"
            >
                {/* Casino-themed animated background elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
                    <div className="absolute top-10 left-10 text-[#E84855] rotate-12"><Heart size={64} fill="currentColor" /></div>
                    <div className="absolute bottom-20 left-20 text-[#D4AF37] -rotate-12"><Spade size={80} fill="currentColor" /></div>
                    <div className="absolute top-20 right-20 text-[#E84855] rotate-45"><Diamond size={72} fill="currentColor" /></div>
                    <div className="absolute bottom-10 right-32 text-[#D4AF37] -rotate-6"><Club size={56} fill="currentColor" /></div>
                </div>

                <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="w-full max-w-lg bg-gradient-to-b from-[#1a0f0f] to-[#0a0a0a] border-2 border-[#D4AF37] rounded-3xl p-1 relative overflow-hidden shadow-[0_0_80px_rgba(212,175,55,0.2)]"
                >
                    {/* Inner gold border */}
                    <div className="w-full h-full border border-[#D4AF37]/30 rounded-[22px] p-8 relative">
                        <button 
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 text-gray-500 hover:text-white bg-black/50 rounded-full hover:bg-[#E84855] transition-all z-20"
                        >
                            <X size={20} />
                        </button>
                        
                        <div className="relative z-10 text-center flex flex-col items-center">
                            <motion.div 
                                animate={{ rotate: [0, 10, -10, 0] }}
                                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                                className="w-24 h-24 mx-auto bg-gradient-to-br from-[#8B0000] to-black border-2 border-[#D4AF37] rounded-full flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(232,72,85,0.4)] relative"
                            >
                                <Dices size={44} className="text-[#D4AF37]" strokeWidth={1.5} />
                                <div className="absolute -bottom-2 -right-2 bg-black border border-[#D4AF37] rounded-full p-1.5">
                                    <Spade size={16} className="text-[#D4AF37] fill-current" />
                                </div>
                            </motion.div>
                            
                            <h2 className="text-4xl font-black font-serif text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#FFF2CD] to-[#D4AF37] uppercase tracking-widest mb-6 drop-shadow-md">
                                Guest Preview
                            </h2>
                            
                            <div className="w-16 h-1 bg-[#D4AF37]/50 mx-auto mb-8 rounded-full"></div>

                            <h3 className="text-xl font-bold text-white uppercase tracking-[0.1em] mb-4 leading-relaxed">
                                Welcome to the Season 4 Pool
                            </h3>
                            
                            <p className="text-gray-400 font-medium mb-10 leading-relaxed text-sm max-w-[80%] mx-auto">
                                Look around the pool, view the Season 4 cast, and check the weekly picks board.
                            </p>

                            <button
                                onClick={onClose}
                                className="w-full py-4 relative group overflow-hidden rounded-xl border border-[#D4AF37]/50 shadow-[0_5px_15px_rgba(212,175,55,0.4)]"
                            >
                                <div className="absolute inset-0 bg-gradient-to-b from-[#D4AF37] to-[#8B6508] transition-transform duration-300 group-hover:scale-105"></div>
                                <span className="relative z-10 text-black font-black uppercase tracking-widest text-lg drop-shadow-[0_1px_1px_rgba(255,255,255,0.5)]">
                                    Enter The Pool
                                </span>
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
