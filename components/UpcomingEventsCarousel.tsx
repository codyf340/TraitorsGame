import React from 'react';
import { Calendar, ChevronLeft, ChevronRight, Shield, UserMinus, Crown } from 'lucide-react';

interface Event {
    id: string;
    name: string;
    time: string;
    icon: 'veto' | 'eviction' | 'hoh';
    active?: boolean;
}

interface UpcomingEventsCarouselProps {
    events: Event[];
}

export const UpcomingEventsCarousel: React.FC<UpcomingEventsCarouselProps> = ({ events }) => {
    const getIcon = (type: string) => {
        switch (type) {
            case 'veto': return <Shield size={20} className="text-[#00bfff]" />;
            case 'eviction': return <UserMinus size={20} className="text-[#ff4d4d]" />;
            case 'hoh': return <Crown size={20} className="text-[#ffd700]" />;
            default: return <Calendar size={20} className="text-[#8892b0]" />;
        }
    };

    const getBorderColor = (type: string) => {
        return 'border-[#1a1a1a]';
    };

    const getBgColor = (type: string) => {
        switch (type) {
            case 'veto': return 'bg-[#00E5FF]';
            case 'eviction': return 'bg-[#E84855]';
            case 'hoh': return 'bg-[#FFD166]';
            default: return 'bg-[#f2efe6]';
        }
    };

    const getTextColor = (type: string) => {
        switch(type) {
            case 'eviction': return 'text-[#Fdfbf7]';
            default: return 'text-[#1a1a1a]';
        }
    };

    return (
        <div className="w-full mb-8 relative z-10">
            <div className="flex justify-between items-center mb-4 px-1">
                <div className="inline-block bg-[#1a1a1a] px-3 py-1 border-4 border-[#1a1a1a] shadow-[4px_4px_0_#FFD166] transform rotate-1">
                    <h3 className="text-[10px] sm:text-xs font-black text-[#Fdfbf7] uppercase tracking-[0.2em] m-0">UPCOMING EVENTS</h3>
                </div>
                <div className="flex gap-2">
                    <button className="p-1.5 bg-[#f2efe6] border-2 border-[#1a1a1a] shadow-[2px_2px_0_#1a1a1a] hover:bg-[#FFD166] transition-colors transform active:translate-y-px"><ChevronLeft size={16} className="text-[#1a1a1a] stroke-[3]" /></button>
                    <button className="p-1.5 bg-[#f2efe6] border-2 border-[#1a1a1a] shadow-[2px_2px_0_#1a1a1a] hover:bg-[#FFD166] transition-colors transform active:translate-y-px"><ChevronRight size={16} className="text-[#1a1a1a] stroke-[3]" /></button>
                </div>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar px-1 snap-x">
                {events.map((event) => (
                    <div 
                        key={event.id}
                        className={`shrink-0 w-40 p-4 border-[4px] ${getBorderColor(event.icon)} ${getBgColor(event.icon)} shadow-[6px_6px_0_#1a1a1a] flex flex-col gap-3 relative group transition-transform hover:-translate-y-1 snap-start`}
                        style={{ transform: `rotate(${Math.random() * 2 - 1}deg)` }}
                    >
                        <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:scale-110 transition-transform mix-blend-overlay">
                            {getIcon(event.icon)}
                        </div>
                        
                        <div className="w-12 h-12 bg-[#Fdfbf7] border-4 border-[#1a1a1a] flex items-center justify-center transform -rotate-3 shadow-[2px_2px_0_#1a1a1a]">
                            <div className="transform rotate-3">
                                {getIcon(event.icon)}
                            </div>
                        </div>

                        <div className="flex flex-col mt-2 relative z-10">
                            <span className={`text-sm font-black uppercase tracking-tight leading-none ${getTextColor(event.icon)} mb-2`}>
                                {event.name}
                            </span>
                            <span className="text-[10px] font-black text-[#1a1a1a] bg-[#Fdfbf7] border-2 border-[#1a1a1a] px-2 py-0.5 self-start shadow-[2px_2px_0_#1a1a1a]">
                                {event.time}
                            </span>
                        </div>

                        {event.active && (
                            <div className="absolute top-2 right-2 flex items-center gap-1 z-20">
                                <div className="w-3 h-3 border-2 border-[#1a1a1a] bg-[#06D6A0] animate-pulse" />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};
