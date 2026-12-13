
import React from 'react';
import { X, HelpCircle } from 'lucide-react';
import { FAQs } from './FAQData';

interface FAQModalProps {
    pageId: string;
    onClose: () => void;
}

export const FAQModal: React.FC<FAQModalProps> = ({ pageId, onClose }) => {
    const faq = FAQs[pageId];
    if (!faq) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-stone-950 border border-stone-800 rounded-3xl p-6 shadow-2xl relative">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-white flex items-center gap-2"><HelpCircle className="text-[#D4AF37]" /> FAQ</h2>
                    <button onClick={onClose} className="text-stone-400 hover:text-white"><X /></button>
                 </div>
                 <div className="space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {faq.map((item, i) => (
                        <div key={i} className="border-b border-stone-800 pb-4">
                            <h3 className="font-bold text-[#D4AF37] mb-1">{item.q}</h3>
                            <p className="text-sm text-stone-300 leading-relaxed">{item.a}</p>
                        </div>
                    ))}
                 </div>
            </div>
        </div>
    );
};
