import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { THEME } from '../constants';

interface IntroPageProps {
  onComplete: () => void;
}

const IntroPage: React.FC<IntroPageProps> = ({ onComplete }) => {
  const [text, setText] = useState("Someone is Always Watching");

  useEffect(() => {
    const timeout = setTimeout(() => {
      onComplete();
    }, 3500);

    return () => {
      clearTimeout(timeout);
    };
  }, [onComplete]);

  return (
    <div 
      className="fixed inset-0 bg-[#FFD166] z-50 flex flex-col items-center justify-center cursor-pointer overflow-hidden p-8"
      onClick={onComplete}
    >
        {/* Halftone / Comic Book Dots Background Map */}
        <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-multiply" style={{ backgroundImage: "radial-gradient(circle, #1a1a1a 2px, transparent 2px)", backgroundSize: "16px 16px" }}></div>
        
        {/* Paper Texture */}
        <div className="absolute inset-0 opacity-30 mix-blend-multiply pointer-events-none z-0" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/cream-paper.png')" }}></div>

        <div className="relative z-10 flex flex-col items-center gap-12 w-full max-w-2xl transform rotate-2">
           <div className="relative transform hover:scale-105 transition-transform duration-300">
              <div className="absolute inset-0 bg-[#1a1a1a] translate-x-4 translate-y-4"></div>
              <div className="bg-[#E84855] border-8 border-[#1a1a1a] p-12 relative z-10 overflow-hidden group">
                  {/* Sunburst effect behind eye */}
                  <div className="absolute inset-0 opacity-30 animate-spin-slow pointer-events-none flex items-center justify-center">
                       {[...Array(12)].map((_, i) => (
                           <div key={i} className="absolute w-[200%] h-4 bg-[#FFD166]" style={{ transform: `rotate(${i * 15}deg)` }}></div>
                       ))}
                  </div>
                  <Eye size={120} className="text-[#Fdfbf7] relative z-20 group-hover:scale-110 transition-transform duration-500" strokeWidth={2.5} />
              </div>
           </div>
           
           <div className="relative max-w-fit mx-auto transform -rotate-3 text-center">
              {/* Offset shadows for pop-art text */}
              <h1 className="font-sans font-black text-5xl md:text-7xl uppercase tracking-tighter text-[#1a1a1a] relative z-20 px-8 py-4 bg-[#06D6A0] border-8 border-[#1a1a1a] leading-none text-center">
                  {text}
              </h1>
              <div className="absolute top-0 left-0 w-full h-full bg-[#1a1a1a] translate-x-4 translate-y-4 z-10"></div>
           </div>

           <div className="bg-[#Fdfbf7] border-4 border-[#1a1a1a] px-6 py-2 shadow-[4px_4px_0_#1a1a1a] transform rotate-1 mt-8">
              <p className="text-[#1a1a1a] font-sans font-black text-sm uppercase tracking-widest flex items-center gap-2">
                 <span className="w-2 h-2 rounded-full bg-[#E84855] animate-ping"></span> Live Feeds Initializing
              </p>
           </div>
        </div>
    </div>
  );
};

export default IntroPage;
