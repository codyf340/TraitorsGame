const fs = require('fs');
let content = fs.readFileSync('components/PredictionBoard.tsx', 'utf8');

content = content.replace(/bg-zinc-900 border-4 border-\[#1a1a1a\] shadow-\[12px_12px_0_#1a1a1a\] relative overflow-hidden transform rotate-1/g, 'bg-gradient-to-br from-[#111] to-[#0a0a0a] border-[2px] border-[#D4AF37]/50 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.9),inset_0_2px_15px_rgba(212,175,55,0.1)] relative overflow-hidden');

// Shadows and Borders
content = content.replace(/border-4 border-\[#1a1a1a\]/g, 'border border-[#D4AF37]/50 rounded-xl');
content = content.replace(/border-2 border-\[#1a1a1a\]/g, 'border border-[#D4AF37]/30 rounded-lg');
content = content.replace(/shadow-\[4px_4px_0_#1a1a1a\]/g, 'shadow-[0_4px_15px_rgba(0,0,0,0.8)]');
content = content.replace(/shadow-\[8px_8px_0_#1a1a1a\]/g, 'shadow-[0_8px_25px_rgba(0,0,0,0.9)]');
content = content.replace(/shadow-\[6px_6px_0_#1a1a1a\]/g, 'shadow-[0_6px_20px_rgba(0,0,0,0.8)]');
content = content.replace(/shadow-\[2px_2px_0_#1a1a1a\]/g, 'shadow-[0_2px_10px_rgba(0,0,0,0.6)]');

// Removes rotations, replacing with normal flow or hover bumps
content = content.replace(/transform (rotate-\d+|-rotate-\d+)/g, 'transform-none hover:-translate-y-1 transition-all');
content = content.replace(/transform-none hover:-translate-y-1 transition-all mt-1/g, 'mt-1');

// Color palletes mapped to casino theme
content = content.replace(/bg-\[#Fdfbf7\]\/90/g, 'bg-[#000]/90');
content = content.replace(/bg-\[#Fdfbf7\]/g, 'bg-[#1a1a1a]');
content = content.replace(/bg-\[#1a1a1a\]/g, 'bg-[#000]');
content = content.replace(/bg-\[#06D6A0\]/g, 'bg-gradient-to-b from-[#222] to-[#111] border border-[#D4AF37]');
content = content.replace(/bg-\[#FFD166\]/g, 'bg-gradient-to-b from-[#D4AF37] to-[#8B6508]');
content = content.replace(/bg-\[#E84855\]/g, 'bg-gradient-to-b from-[#8B0000] to-[#4A0000]');

content = content.replace(/text-\[#1a1a1a\]/g, 'text-white');
content = content.replace(/border-\[#1a1a1a\]/g, 'border-[#D4AF37]/30');
content = content.replace(/text-\[#Fdfbf7\]/g, 'text-[#D4AF37]');
content = content.replace(/text-\[#FFD166\]/g, 'text-black');
content = content.replace(/text-\[#E84855\]/g, 'text-[#D4AF37]');
content = content.replace(/text-\[#06D6A0\]/g, 'text-[#D4AF37]');
content = content.replace(/border-\[#FFD166\]/g, 'border-[#D4AF37]');

// Update Drop Shadows colors
content = content.replace(/#FFD166/g, 'rgba(212,175,55,0.8)');

// Fonts and general aesthetic
content = content.replace(/font-sans font-black/g, 'font-serif font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]');

fs.writeFileSync('components/PredictionBoard.tsx', content);
console.log('PredictionBoard updated!');
