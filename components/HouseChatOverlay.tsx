import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Users, User } from 'lucide-react';
import { AvatarDisplay } from './AvatarDisplay';

interface Message {
    id: string;
    sender: any;
    text: string;
    time: string;
    isPrivate?: boolean;
}

interface HouseChatOverlayProps {
    messages: Message[];
    onSendMessage: (text: string) => void;
    currentUser: any;
}

export const HouseChatOverlay: React.FC<HouseChatOverlayProps> = ({
    messages,
    onSendMessage,
    currentUser
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [inputText, setInputText] = useState('');
    const [chatTab, setChatTab] = useState<'house' | 'alliance'>('house');

    const handleSend = () => {
        if (!inputText.trim()) return;
        onSendMessage(inputText);
        setInputText('');
    };

    return (
        <div className="fixed bottom-20 right-4 z-[60]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20, rotate: -3 }}
                        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20, rotate: -3 }}
                        className="w-80 h-[500px] bg-white border-[6px] border-black rounded-[32px] shadow-[12px_12px_0_#1a1a1a] flex flex-col overflow-hidden mb-6 relative"
                    >
                        <div className="absolute inset-0 halftone-pattern opacity-[0.03] pointer-events-none"></div>

                        {/* Header */}
                        <div className="p-4 bg-[#FF006E] border-b-[4px] border-black flex justify-between items-center relative overflow-hidden shrink-0">
                            <div className="absolute inset-0 halftone-pattern opacity-10 pointer-events-none mix-blend-overlay"></div>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="bg-white p-1.5 rounded-lg border-2 border-black">
                                    <MessageSquare size={16} className="text-[#FF006E]" />
                                </div>
                                <span className="text-sm font-black text-white uppercase tracking-tighter" style={{ textShadow: '1px 1px 0 black' }}>House Chat</span>
                            </div>
                            <motion.button 
                                whileHover={{ scale: 1.1, rotate: 90 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => setIsOpen(false)}
                                className="bg-white text-black p-1.5 rounded-lg border-[3px] border-black shadow-[3px_3px_0_#1a1a1a] transition-all relative z-10"
                            >
                                <X size={16} strokeWidth={4} />
                            </motion.button>
                        </div>

                        {/* Tabs */}
                        <div className="flex bg-zinc-100 border-b-[4px] border-black shrink-0">
                            <button 
                                onClick={() => setChatTab('house')}
                                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${chatTab === 'house' ? 'bg-[#FFD166] text-black border-r-2 border-black' : 'text-zinc-500 hover:text-black border-r-2 border-black'}`}
                            >
                                Public
                            </button>
                            <button 
                                onClick={() => setChatTab('alliance')}
                                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${chatTab === 'alliance' ? 'bg-[#8338EC] text-white' : 'text-zinc-500 hover:text-black'}`}
                            >
                                Alliance
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-6 relative z-10 bg-white">
                            {messages.filter(m => chatTab === 'house' ? !m.isPrivate : m.isPrivate).map((msg, idx) => (
                                <div key={msg.id} className={`flex gap-3 ${msg.sender.id === currentUser.id ? 'flex-row-reverse' : ''}`}>
                                    <motion.div 
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="shrink-0"
                                    >
                                        <AvatarDisplay user={msg.sender} className={`w-10 h-10 rounded-full border-[3px] border-black shadow-[3px_3px_0_#1a1a1a] ${msg.sender.id === currentUser.id ? 'bg-[#FFD166]' : 'bg-[#00E5FF]'}`} />
                                    </motion.div>
                                    <div className={`flex flex-col max-w-[75%] ${msg.sender.id === currentUser.id ? 'items-end' : 'items-start'}`}>
                                        <div className="flex items-center gap-2 mb-1 px-1">
                                            <span className="text-[10px] font-black uppercase tracking-wider bg-black text-white px-2 py-0.5 rounded-lg border-2 border-transparent">{msg.sender.username}</span>
                                        </div>
                                        <motion.div 
                                            initial={{ x: msg.sender.id === currentUser.id ? 20 : -20, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            className={`p-3 rounded-2xl text-xs font-bold border-[3px] border-black shadow-[4px_4px_0_#1a1a1a] relative ${msg.sender.id === currentUser.id ? 'bg-[#FFD166] text-black rounded-tr-none' : 'bg-white text-black rounded-tl-none'}`}
                                        >
                                            {msg.text}
                                            <div className={`absolute top-0 w-3 h-3 ${msg.sender.id === currentUser.id ? '-right-2 border-r-[3px] border-t-[3px]' : '-left-2 border-l-[3px] border-t-[3px]'} border-black ${msg.sender.id === currentUser.id ? 'bg-[#FFD166]' : 'bg-white'} transform ${msg.sender.id === currentUser.id ? 'rotate-45 translate-y-1' : '-rotate-45 translate-y-1'}`} style={{ clipPath: msg.sender.id === currentUser.id ? 'polygon(100% 0, 0 0, 100% 100%)' : 'polygon(0 0, 100% 0, 0 100%)' }}></div>
                                        </motion.div>
                                        <span className="text-[8px] text-zinc-500 font-black uppercase tracking-widest mt-1.5 px-1">{msg.time}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input */}
                        <div className="p-4 bg-zinc-100 border-t-[4px] border-black flex gap-2 shrink-0 relative overflow-hidden">
                            <div className="absolute inset-0 halftone-pattern opacity-[0.05] pointer-events-none"></div>
                            <input 
                                type="text" 
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="SPEAK UP!"
                                className="flex-1 bg-white border-[3px] border-black rounded-xl px-4 py-3 text-xs text-black font-bold placeholder:text-zinc-400 focus:outline-none focus:translate-y-[-2px] transition-transform shadow-[4px_4px_0_#1a1a1a] relative z-10"
                            />
                            <motion.button 
                                whileHover={{ scale: 1.1, rotate: 5 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleSend}
                                className="bg-[#06D6A0] text-black p-3 rounded-xl border-[3px] border-black shadow-[4px_4px_0_#1a1a1a] transition-all relative z-10 flex items-center justify-center"
                            >
                                <Send size={20} strokeWidth={3} className="translate-x-0.5 -translate-y-0.5" />
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button 
                whileHover={{ scale: 1.1, rotate: 10 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`w-16 h-16 rounded-full flex items-center justify-center border-[4px] border-black shadow-[6px_6px_0_#1a1a1a] transition-all relative ${isOpen ? 'bg-[#E84855] text-white' : 'bg-[#00E5FF] text-black'}`}
            >
                {isOpen ? <X size={32} strokeWidth={4} /> : <MessageSquare size={32} strokeWidth={3} />}
                {!isOpen && messages.length > 0 && (
                    <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1.2 }}
                        className="absolute -top-1 -right-1 w-7 h-7 bg-[#FF006E] text-white text-[10px] font-black rounded-full flex items-center justify-center border-[3px] border-black shadow-[2px_2px_0_#1a1a1a]"
                    >
                        {messages.length > 9 ? '9+' : messages.length}
                    </motion.div>
                )}
            </motion.button>
        </div>
    );
};
