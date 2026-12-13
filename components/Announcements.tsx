import React, { useState, useMemo } from 'react';
import { GameState, UserProfile, Announcement } from '../types';
import { Eye, Plus, Trash2, X, AlertTriangle, Pin, Megaphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    gameState: GameState;
    user: UserProfile;
    onPatchState: (updates: Partial<GameState>) => void;
}

const CATEGORIES = [
    { id: 'ALL', label: 'ALL', bg: 'bg-[#FFD166]', text: 'text-[#1a1a1a]' },
    { id: 'GAME UPDATES', label: 'GAME UPDATES', bg: 'bg-[#E84855]', text: 'text-white' },
    { id: 'LEAGUE NEWS', label: 'LEAGUE NEWS', bg: 'bg-[#4EA5D9]', text: 'text-white' },
    { id: 'TWISTS', label: 'TWISTS', bg: 'bg-[#8338EC]', text: 'text-white' },
    { id: 'RESULTS', label: 'RESULTS', bg: 'bg-[#06D6A0]', text: 'text-[#1a1a1a]' },
] as const;

const ActionLines = ({ flip }: { flip?: boolean }) => (
    <div className={`flex flex-col gap-1.5 md:gap-2 justify-center ${flip ? 'scale-x-[-1]' : ''}`}>
        <div className="h-1.5 md:h-2.5 w-6 md:w-10 bg-[#1a1a1a] transform -rotate-[24deg] translate-y-3"></div>
        <div className="h-1.5 md:h-2.5 w-10 md:w-14 bg-[#1a1a1a]"></div>
        <div className="h-1.5 md:h-2.5 w-6 md:w-10 bg-[#1a1a1a] transform rotate-[24deg] -translate-y-3"></div>
    </div>
);

const getTimeAgo = (timestamp: number) => {
    const diff = Math.max(1, Date.now() - timestamp);
    const mins = Math.max(1, Math.floor(diff / 60000));
    if (mins < 60) return `${mins} MIN${mins > 1 ? 'S' : ''} AGO`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} HOUR${hours > 1 ? 'S' : ''} AGO`;
    const days = Math.floor(hours / 24);
    return `${days} DAY${days > 1 ? 'S' : ''} AGO`;
};

const Announcements: React.FC<Props> = ({ gameState, user, onPatchState }) => {
    const isAdmin = user.role === 'admin';
    const announcements = gameState.announcements || [];
    
    const [filter, setFilter] = useState<string>('ALL');
    const [isCreating, setIsCreating] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');
    const [newType, setNewType] = useState<Announcement['type']>('update');

    const filteredAnnouncements = useMemo(() => {
        if (filter === 'ALL') return announcements;
        if (filter === 'GAME UPDATES') return announcements.filter(a => a.type === 'update');
        if (filter === 'LEAGUE NEWS') return announcements.filter(a => a.type === 'update'); // Fallback since we don't have this type
        if (filter === 'TWISTS') return announcements.filter(a => a.type === 'twist');
        if (filter === 'RESULTS') return announcements.filter(a => a.type === 'alert' || a.type === 'eviction');
        return announcements;
    }, [announcements, filter]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim() || !newContent.trim()) return;

        const newAnnouncement: Announcement = {
            id: `ann-${Date.now()}`,
            title: newTitle.trim(),
            content: newContent.trim(),
            timestamp: Date.now(),
            author: user.username,
            type: newType
        };

        onPatchState({
            announcements: [newAnnouncement, ...announcements]
        });

        setNewTitle('');
        setNewContent('');
        setNewType('update');
        setIsCreating(false);
    };

    const handleDelete = (id: string) => {
        if (!confirm('Are you sure you want to delete this announcement?')) return;
        
        onPatchState({
            announcements: announcements.filter(a => a.id !== id)
        });
    };

    const getThemeConfig = (type: string) => {
        switch (type) {
            case 'eviction':
                return {
                    bg: 'bg-[#E84855]',
                    headingColor: 'text-[#FFD166]',
                    iconNode: <AlertTriangle className="w-full h-full text-white p-2" strokeWidth={2.5} />
                };
            case 'twist': 
                return {
                    bg: 'bg-[#FF0054]',
                    headingColor: 'text-[#8338EC]',
                    iconNode: <Eye className="w-full h-full text-[#1a1a1a] p-2" strokeWidth={2.5} />
                };
            case 'alert':
                return {
                    bg: 'bg-[#FFD166]',
                    headingColor: 'text-[#E84855]',
                    iconNode: <Eye className="w-full h-full text-[#1a1a1a] p-2" strokeWidth={2.5} />
                };
            case 'update':
            default: 
                return {
                    bg: 'bg-[#4EA5D9]',
                    headingColor: 'text-[#E84855]',
                    iconNode: <Eye className="w-full h-full text-[#1a1a1a] p-2" strokeWidth={2.5} />
                };
        }
    };

    return (
        <div className="flex-1 flex flex-col min-h-screen relative overflow-hidden bg-[#Fdfbf7] font-sans selection:bg-amber-600/30">
            {/* Pop Art Dot Background */}
            <div className="absolute inset-0 opacity-[0.12] pointer-events-none mix-blend-multiply" style={{ backgroundImage: "radial-gradient(circle, #E84855 2px, transparent 2px)", backgroundSize: "20px 20px" }}></div>

            <div className="relative z-10 max-w-4xl mx-auto w-full flex flex-col h-full py-8 md:py-12 px-4 md:px-8 pb-24">
                
                {/* Header Title */}
                <div className="flex items-center justify-center gap-4 md:gap-8 mb-8">
                    <ActionLines />
                    <h1 className="text-4xl md:text-7xl font-black text-white px-2 py-1 transform -rotate-1 tracking-tighter" style={{ WebkitTextStroke: '3px #1a1a1a', paintOrder: 'stroke fill', textShadow: '4px 4px 0px #1a1a1a' }}>
                        ANNOUNCEMENTS
                    </h1>
                    <ActionLines flip />
                </div>

                {/* Category Filters */}
                <div className="flex flex-wrap gap-2 md:gap-4 mb-2">
                    {CATEGORIES.map((cat, idx) => {
                        const isSelected = filter === cat.id;
                        return (
                            <button
                                key={cat.id}
                                onClick={() => setFilter(cat.id)}
                                className={`${cat.bg} border-[3px] md:border-[4px] border-[#1a1a1a] px-3 md:px-6 py-1 md:py-2 transform ${idx % 2 === 0 ? '-rotate-2' : 'rotate-2'} transition-transform hover:scale-105 ${isSelected ? 'scale-110 shadow-[4px_4px_0_#1a1a1a] z-10' : 'shadow-[2px_2px_0_#1a1a1a] opacity-80'}`}
                            >
                                <span className={`${cat.text} font-black text-xs md:text-xl uppercase tracking-tighter italic`}>{cat.label}</span>
                            </button>
                        );
                    })}
                </div>
                
                {/* Underline for filters */}
                <div className="w-full h-2 md:h-3 bg-[#1a1a1a] mb-10 transform -rotate-1 relative z-0 shadow-[0_4px_0_rgba(0,0,0,0.1)]"></div>

                {isAdmin && !isCreating && (
                    <motion.button 
                        whileHover={{ scale: 1.05, rotate: 1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsCreating(true)}
                        className="bg-[#1a1a1a] text-white px-6 py-4 border-4 border-[#1a1a1a] shadow-[6px_6px_0_#06D6A0] font-black uppercase text-sm md:text-xl tracking-widest flex items-center justify-center gap-3 transition-all mx-auto mb-12 w-full md:w-auto"
                    >
                        <Plus size={24} strokeWidth={3} /> PUBLISH NEW ANNOUNCEMENT
                    </motion.button>
                )}

                {/* Create Form */}
                <AnimatePresence>
                    {isAdmin && isCreating && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-white border-8 border-[#1a1a1a] p-6 shadow-[12px_12px_0_#1a1a1a] relative overflow-hidden mb-12"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-3xl font-black text-[#1a1a1a] uppercase italic tracking-tighter leading-none" style={{ WebkitTextStroke: '1px #1a1a1a', color: '#FFD166', textShadow: '2px 2px 0px #1a1a1a' }}>NEW BROADCAST</h3>
                                <button onClick={() => setIsCreating(false)} className="bg-[#E84855] border-[3px] border-[#1a1a1a] text-white p-1 hover:scale-110 shadow-[2px_2px_0_#1a1a1a]">
                                    <X size={24} strokeWidth={3} />
                                </button>
                            </div>

                            <form onSubmit={handleCreate} className="space-y-5">
                                <div>
                                    <label className="block text-xs font-black text-[#1a1a1a] uppercase tracking-widest mb-2 px-2 bg-[#00E5FF] inline-block border-2 border-[#1a1a1a]">Type</label>
                                    <select 
                                        value={newType} 
                                        onChange={(e) => setNewType(e.target.value as any)}
                                        className="w-full bg-[#f2efe6] text-[#1a1a1a] p-3 border-4 border-[#1a1a1a] shadow-[4px_4px_0_#1a1a1a] outline-none uppercase font-black tracking-widest text-sm appearance-none"
                                    >
                                        <option value="update">GAME UPDATE</option>
                                        <option value="twist">TWIST ALERT</option>
                                        <option value="alert">IMPORTANT RESULT</option>
                                        <option value="eviction">EVICTION NOTICE</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-[#1a1a1a] uppercase tracking-widest mb-2 px-2 bg-[#FFD166] inline-block border-2 border-[#1a1a1a]">Headline</label>
                                    <input 
                                        type="text" 
                                        value={newTitle}
                                        onChange={(e) => setNewTitle(e.target.value)}
                                        placeholder="ENTER HEADLINE..."
                                        className="w-full bg-[#f2efe6] text-[#1a1a1a] p-3 border-4 border-[#1a1a1a] shadow-[4px_4px_0_#1a1a1a] outline-none font-black uppercase tracking-wider"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black text-[#1a1a1a] uppercase tracking-widest mb-2 px-2 bg-[#06D6A0] inline-block border-2 border-[#1a1a1a]">Information</label>
                                    <textarea 
                                        value={newContent}
                                        onChange={(e) => setNewContent(e.target.value)}
                                        placeholder="COMMUNICATE THE DETAILS..."
                                        rows={4}
                                        className="w-full bg-[#f2efe6] text-[#1a1a1a] p-3 border-4 border-[#1a1a1a] shadow-[4px_4px_0_#1a1a1a] outline-none font-bold resize-none"
                                    />
                                </div>
                                <button 
                                    type="submit"
                                    disabled={!newTitle.trim() || !newContent.trim()}
                                    className="w-full py-4 bg-[#E84855] text-white border-4 border-[#1a1a1a] shadow-[6px_6px_0_#1a1a1a] font-black uppercase text-xl md:text-2xl tracking-[0.1em] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#1a1a1a] disabled:opacity-50"
                                >
                                    PUBLISH NOW
                                </button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Announcement List */}
                <div className="space-y-6 md:space-y-8">
                    {filteredAnnouncements.length === 0 ? (
                        <div className="text-center py-20 bg-white border-8 border-[#1a1a1a] shadow-[8px_8px_0_#E84855] transform rotate-1">
                            <Megaphone className="text-[#1a1a1a]/30 mx-auto mb-6" size={80} strokeWidth={2} />
                            <h3 className="text-3xl font-black text-[#1a1a1a] uppercase italic tracking-tighter mb-2">NO NEWS YET</h3>
                            <p className="text-[#1a1a1a] font-bold uppercase tracking-widest text-[#1a1a1a]/60">Check back later for updates.</p>
                        </div>
                    ) : (
                        filteredAnnouncements.map((announcement, index) => {
                            const theme = getThemeConfig(announcement.type);
                            
                            return (
                                <motion.div 
                                    key={announcement.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="border-[5px] md:border-[8px] border-[#1a1a1a] rounded-xl flex flex-col bg-white shadow-[8px_8px_0_rgba(0,0,0,0.1)]"
                                >
                                    {/* Main Content Area */}
                                    <div className={`p-4 md:p-6 flex gap-3 md:gap-6 relative overflow-hidden ${theme.bg}`}>
                                        {/* Background Halftone in Card */}
                                        <div className="absolute inset-0 opacity-[0.25] pointer-events-none mix-blend-color-burn" style={{ backgroundImage: "radial-gradient(circle, #000000 1.5px, transparent 1.5px)", backgroundSize: "12px 12px" }}></div>
                                        
                                        {/* Time badge (top right absolute) */}
                                        <div className="absolute top-3 md:top-4 right-3 md:right-4 bg-white border-[3px] border-[#1a1a1a] px-2 py-0.5 md:px-3 md:py-1 z-20 shadow-[2px_2px_0_#1a1a1a]">
                                            <span className="font-black text-[#1a1a1a] text-[9px] md:text-sm uppercase tracking-widest whitespace-nowrap">
                                                {getTimeAgo(announcement.timestamp)}
                                            </span>
                                        </div>

                                        {/* Pin badge (if first) */}
                                        {index === 0 && filter === 'ALL' && (
                                            <div className="absolute -top-1 -left-1 bg-[#FFD166] border-[3px] border-[#1a1a1a] px-3 py-1 flex items-center gap-1 z-30 shadow-[3px_3px_0_#1a1a1a] transform -rotate-2">
                                                <Pin size={14} className="text-[#1a1a1a] fill-[#1a1a1a]" />
                                                <span className="font-black text-[#1a1a1a] text-xs uppercase italic tracking-widest">PINNED</span>
                                            </div>
                                        )}

                                        {/* Left Author Side */}
                                        <div className={`flex flex-col items-center flex-shrink-0 w-[60px] md:w-28 relative z-20 ${index === 0 && filter === 'ALL' ? 'mt-6 md:mt-8' : 'mt-2'}`}>
                                            <div className="w-14 h-14 md:w-24 md:h-24 bg-[#00E5FF] rounded-full border-[3px] md:border-[5px] border-[#1a1a1a] overflow-hidden mb-2 shadow-[2px_2px_0_#1a1a1a] flex items-center justify-center p-1 md:p-3 bg-white">
                                                {theme.iconNode}
                                            </div>
                                            <div className="bg-[#1a1a1a] text-white text-[8px] md:text-xs font-black px-1.5 md:px-3 py-0.5 md:py-1 uppercase text-center border-2 border-[#1a1a1a] shadow-[2px_2px_0_#Fdfbf7]">
                                                {announcement.author}
                                            </div>
                                        </div>

                                        {/* Right Bubble Side */}
                                        <div className={`flex-1 relative z-20 ${index === 0 && filter === 'ALL' ? 'mt-6 md:mt-8' : 'mt-2'}`}>
                                            <div className="bg-white border-[3px] md:border-[5px] border-[#1a1a1a] rounded-2xl md:rounded-[2rem] rounded-tl-sm md:rounded-tl-md p-3 md:p-6 shadow-[4px_4px_0_#1a1a1a] md:shadow-[6px_6px_0_#1a1a1a] min-h-[100px] flex flex-col justify-center translate-y-2 md:translate-y-0">
                                                <h3 className={`text-xl md:text-4xl font-black ${theme.headingColor} italic tracking-tighter uppercase mb-1 md:mb-2 leading-[0.9]`} style={{ WebkitTextStroke: '1px #1a1a1a', textShadow: '2px 2px 0px #1a1a1a' }}>
                                                    {announcement.title}
                                                </h3>
                                                <p className="text-[#1a1a1a] font-bold text-sm md:text-xl leading-tight">
                                                    {announcement.content}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bottom Action Bar */}
                                    <div className="bg-white px-4 md:px-6 py-2 md:py-3 flex items-center justify-end border-t-[4px] md:border-t-[8px] border-[#1a1a1a]">
                                        <div className="flex items-center gap-4">
                                            {isAdmin && (
                                                <button onClick={() => handleDelete(announcement.id)} className="text-[#E84855] font-black uppercase text-[10px] md:text-xs flex items-center gap-1 border-2 border-[#E84855] px-2 py-0.5 hover:bg-[#E84855] hover:text-white transition-colors">
                                                    <Trash2 size={14} strokeWidth={3} /> Delete
                                                </button>
                                            )}
                                            <div className="flex items-center gap-1 font-black text-[#1a1a1a] text-[10px] md:text-sm uppercase italic">
                                                <Pin size={18} strokeWidth={3} className="transform rotate-45 w-3.5 h-3.5 md:w-[18px] md:h-[18px]" /> PIN
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default Announcements;

