import fs from "fs";

let code = fs.readFileSync("App.tsx", "utf8");

const bannerStart = `{/* Dark Mode Pop-Art Welcome Banner */}`;
const globalCountdownStart = `{/* Global Countdown Console - Repositioned for impact */}`;
const heroStart = `{/* Hero Section - Brutalist Pop-Art Poster */}`;
const dailySpinStart = `{/* Daily Spin Card - Pop Art Style */}`;

const beginIdx = code.indexOf(bannerStart);
const cdIdx = code.indexOf(globalCountdownStart);
const heroIdx = code.indexOf(heroStart);
const endIdx = code.indexOf(dailySpinStart);

if (beginIdx > -1 && cdIdx > -1 && heroIdx > -1 && endIdx > -1) {
    const banner = code.substring(beginIdx, cdIdx);
    const countdown = code.substring(cdIdx, heroIdx);
    const hero = code.substring(heroIdx, endIdx);

    // Let's modify the hero to include the countdown
    let modifiedHero = hero.replace(
        `<div className="flex flex-col items-center w-full z-10">`,
        `<div className="flex flex-col md:flex-row items-center justify-center gap-6 w-full z-10">`
    );
    modifiedHero = modifiedHero.replace(
        `</div>\n                            </div>\n                        </div>`,
        `</div>\n                                \n                                <div className="bg-[#1a1a1a] border-4 border-[#1a1a1a] shadow-[6px_6px_0_#06D6A0] p-1.5 inline-block hover:-translate-y-1 hover:translate-x-1 hover:shadow-[3px_3px_0_#06D6A0] transition-all transform -rotate-1">\n                                    <CountdownTimer targetDate={gameState.countdownTarget || getNextShowTime().date} label={gameState.countdownLabel || getNextShowTime().label} isAdmin={user.role === 'admin'} onUpdate={(target, label) => patchGameState({ countdownTarget: target, countdownLabel: label })} />\n                                </div>\n                            </div>\n                        </div>`
    );

    // Also let's make the Hero section a bit more compact so it's not huge
    modifiedHero = modifiedHero.replace(
        `className="relative bg-[#Fdfbf7] border-[8px] border-[#1a1a1a] shadow-[16px_16px_0_#1a1a1a] p-8 md:p-14 flex flex-col items-center z-10 overflow-hidden group mb-12"`,
        `className="relative bg-[#Fdfbf7] border-[8px] border-[#1a1a1a] shadow-[16px_16px_0_#1a1a1a] p-6 md:p-10 flex flex-col items-center z-10 overflow-hidden group mb-10 rounded-2xl"`
    );
    modifiedHero = modifiedHero.replace(
        `className="h-32 md:h-48 w-auto`,
        `className="h-24 md:h-36 w-auto`
    );
    modifiedHero = modifiedHero.replace(
        `text-3xl md:text-5xl`,
        `text-2xl md:text-4xl`
    );
    modifiedHero = modifiedHero.replace(
        `text-xl md:text-3xl`,
        `text-lg md:text-2xl`
    );

    // Swap order: Hero (with appended countdown) -> Banner
    let newCode = code.substring(0, beginIdx) + modifiedHero + "\n\n                        " + banner + code.substring(endIdx);
    
    fs.writeFileSync("App.tsx", newCode);
    console.log("REORDER SUCCESS");
} else {
    console.log("COULD NOT FIND SECTIONS");
}
