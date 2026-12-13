
import React from 'react';
import { Globe, History, Info, Star, Users, Zap, Award, Tv } from 'lucide-react';

const HistoryPage: React.FC = () => {
  const internationalFacts = [
    {
      country: "Netherlands",
      fact: "The 'Mother of all reality shows.' The first season in 1999 was so experimental that houseguests were allowed to leave for a few hours to vote in national elections!",
      icon: <Globe className="text-bb-accent" size={20} />
    },
    {
      country: "United States",
      fact: "Famous for the 'Backdoor' strategy and the 'Golden Power of Veto.' It's one of the few versions where houseguests (The Jury) decide the winner, rather than the public.",
      icon: <Tv className="text-bb-accent" size={20} />
    },
    {
      country: "Brazil (BBB)",
      fact: "Known for 'Paredão' (The Wall). In 2020, a single eviction battle between Manu Gavassi and Felipe Prior received over 1.5 BILLION public votes, a Guinness World Record.",
      icon: <Star className="text-bb-yellow" size={20} />
    },
    {
      country: "United Kingdom",
      fact: "The UK version pioneered the 'Celebrity Big Brother' format. It's also famous for its psychological tasks and the iconic 'Eye' logo which changes every single season.",
      icon: <Users className="text-bb-red" size={20} />
    },
    {
      country: "Spain (Gran Hermano)",
      fact: "The first country to air a second season. 'Gran Hermano' is legendary for its 'VIP' and 'Duo' editions, often featuring intense emotional drama and long-running storylines.",
      icon: <History className="text-bb-yellow" size={20} />
    },
    {
      country: "Philippines (PBB)",
      fact: "Known as 'Pinoy Big Brother,' the show features 'Kuya' (Big Brother), a father figure who gives houseguests life lessons. It often features 'Teen' and 'Celebrity' editions.",
      icon: <Zap className="text-bb-accent" size={20} />
    },
    {
      country: "Italy (Grande Fratello)",
      fact: "One of the longest-running versions in Europe. It's known for its high-fashion house designs and for being a major cultural touchstone in Italian media.",
      icon: <Award className="text-bb-accent" size={20} />
    },
    {
      country: "Argentina (GH)",
      fact: "The 2022/23 season of 'Gran Hermano Argentina' reached historic rating peaks, proving the format's enduring popularity in South America with its 'Gala de Eliminación'.",
      icon: <Globe className="text-bb-yellow" size={20} />
    },
    {
      country: "Germany",
      fact: "Beyond the 365-day season, Germany was the first to try 'Big Brother: The Village,' where houseguests lived in a small town with its own economy for years.",
      icon: <Tv className="text-bb-muted" size={20} />
    },
    {
      country: "Canada (BBCAN)",
      fact: "Renowned for 'Marsha the Moose' (a talking taxidermy moose who gives secret missions) and some of the most complex, high-budget set designs in the franchise.",
      icon: <Zap className="text-bb-red" size={20} />
    },
    {
      country: "Africa (BBA)",
      fact: "A massive pan-African production featuring contestants from over 14 countries including Nigeria, South Africa, and Kenya, all living under one roof.",
      icon: <Users className="text-bb-yellow" size={20} />
    },
    {
      country: "Israel (HaAh HaGadol)",
      fact: "Known for its extremely high production value and intense political/social discussions, reflecting the diverse and complex society of Israel.",
      icon: <Star className="text-bb-accent" size={20} />
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 pb-20 bg-bb-bg p-4 rounded-xl">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-bb-card border border-bb-border shadow-lg">
        <div className="absolute inset-0 opacity-30 bg-[url('https://picsum.photos/seed/bbhistory/1200/400')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-bb-bg via-bb-bg/60 to-transparent"></div>
        <div className="relative p-8 md:p-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-bb-accent/10 border border-bb-accent/30 text-bb-accent text-[10px] font-black uppercase tracking-[0.3em] mb-6">
            <History size={14} /> The Legacy
          </div>
          <h1 className="font-brand text-4xl md:text-7xl text-white uppercase tracking-wider mb-6">
            History of <span className="text-bb-accent">Big Brother</span>
          </h1>
          <p className="max-w-2xl mx-auto text-bb-muted text-lg leading-relaxed font-bold">
            From a social experiment in the Netherlands to a global phenomenon, Big Brother has redefined reality television for over two decades.
          </p>
        </div>
      </div>

      {/* Origin Story */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 text-bb-yellow font-black uppercase text-xs tracking-widest">
            <Info size={16} /> How it Began
          </div>
          <h2 className="font-brand text-3xl text-white uppercase tracking-widest">The Social Experiment</h2>
          <div className="space-y-4 text-bb-muted leading-relaxed font-bold">
            <p>
              Big Brother was created by <span className="text-white font-black">John de Mol</span> and his production company, <span className="text-white font-black">Endemol</span>. The concept was inspired by the 1991 social experiment "Biosphere 2," where eight people lived in a closed ecosystem.
            </p>
            <p>
              The name comes from George Orwell's 1949 novel <span className="italic">1984</span>, referring to a society under constant surveillance by "Big Brother."
            </p>
            <p>
              The first version launched in the <span className="text-white font-black">Netherlands in 1999</span>. It was a massive hit, capturing the nation's attention as strangers lived together in a house isolated from the outside world, filmed 24/7 by dozens of cameras.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-bb-border bg-bb-card p-2 shadow-xl relative group">
          <div className="absolute inset-0 bg-bb-accent/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
          <img 
            src="https://picsum.photos/seed/endemol/800/600" 
            alt="Endemol Studios" 
            className="rounded-xl w-full h-auto object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      {/* Global Impact Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Countries", value: "60+", sub: "Localized Versions" },
          { label: "Seasons", value: "500+", sub: "Produced Worldwide" },
          { label: "Years", value: "25+", sub: "On Air Since 1999" },
          { label: "Houseguests", value: "8,000+", sub: "Total Participants" },
        ].map((stat, i) => (
          <div key={i} className="bg-bb-card border border-bb-border p-6 rounded-2xl text-center shadow-sm hover:border-bb-accent transition-colors">
            <p className="text-bb-accent font-brand text-3xl mb-1 drop-shadow-glow">{stat.value}</p>
            <p className="text-white text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-bb-muted text-[9px] uppercase font-bold">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Linguistic Variations */}
      <div className="bg-bb-card border border-bb-border rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-powerplay-grid opacity-10" />
        <div className="flex items-center gap-4 mb-8 relative z-10">
          <Globe className="text-bb-accent" size={32} />
          <div>
            <h2 className="font-brand text-3xl text-white uppercase tracking-widest">The Language of the House</h2>
            <p className="text-bb-muted text-xs font-black uppercase tracking-widest">How 'Big Brother' translates across cultures</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
          {[
            { lang: "Spanish", name: "Gran Hermano", region: "Spain, Argentina, Mexico" },
            { lang: "Italian", name: "Grande Fratello", region: "Italy" },
            { lang: "Portuguese", name: "Big Brother Brasil", region: "Brazil, Portugal, Angola" },
            { lang: "French", name: "Secret Story", region: "France, Belgium, Switzerland" },
            { lang: "German", name: "Big Brother", region: "Germany, Austria" },
            { lang: "Tagalog", name: "Pinoy Big Brother", region: "Philippines" },
            { lang: "Hebrew", name: "HaAh HaGadol", region: "Israel" },
            { lang: "Arabic", name: "Al Ra'is", region: "Middle East" },
          ].map((item, i) => (
            <div key={i} className="border-l-2 border-bb-accent/30 pl-4 py-2 hover:border-bb-accent transition-colors">
              <p className="text-[10px] text-bb-muted font-black uppercase tracking-widest mb-1">{item.lang}</p>
              <p className="text-white font-brand text-xl mb-1">{item.name}</p>
              <p className="text-bb-muted text-[10px] font-bold uppercase">{item.region}</p>
            </div>
          ))}
        </div>
      </div>

      {/* International Fast Facts */}
      <div className="space-y-8">
        <div className="text-center">
          <h2 className="font-brand text-3xl text-white uppercase mb-2 tracking-widest">Around the World</h2>
          <p className="text-bb-muted text-xs font-black uppercase tracking-widest">Fast Facts from International Versions</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {internationalFacts.map((item, i) => (
            <div key={i} className="group bg-bb-card border border-bb-border p-6 rounded-2xl hover:border-bb-accent transition-all shadow-sm">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2 rounded-lg bg-bb-bg group-hover:bg-bb-accent/20 transition-colors">
                  {item.icon}
                </div>
                <h3 className="font-brand text-xl text-white uppercase tracking-wide group-hover:text-bb-accent transition-colors">{item.country}</h3>
              </div>
              <p className="text-bb-muted text-sm leading-relaxed font-bold">
                {item.fact}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* International Crossover Facts */}
      <div className="space-y-8">
        <div className="flex items-center gap-4 border-b border-bb-border pb-4">
          <Users className="text-bb-accent" size={28} />
          <h2 className="font-brand text-3xl text-white uppercase tracking-widest">International Crossovers</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-bb-card border border-bb-border p-6 rounded-2xl hover:border-bb-accent transition-colors">
            <h4 className="text-white font-black uppercase tracking-wider mb-2">Ultimate Big Brother (UK)</h4>
            <p className="text-bb-muted text-sm leading-relaxed font-bold">
              The UK's 2010 \"Ultimate Big Brother\" was a historic crossover event, bringing together legendary houseguests from the UK version alongside iconic contestants from other international versions to compete for the ultimate title.
            </p>
          </div>
          <div className="bg-bb-card border border-bb-border p-6 rounded-2xl hover:border-bb-accent transition-colors">
            <h4 className="text-white font-black uppercase tracking-wider mb-2">The Global Swap</h4>
            <p className="text-bb-muted text-sm leading-relaxed font-bold">
              Several versions, including Big Brother USA and Big Brother Canada, have famously swapped houseguests for a week, allowing players to experience the game in a completely different cultural and strategic environment.
            </p>
          </div>
        </div>
      </div>

      {/* 10 Did You Know Facts */}
      <div className="space-y-8">
        <div className="flex items-center gap-4 border-b border-bb-border pb-4">
          <Zap className="text-bb-yellow" size={28} />
          <h2 className="font-brand text-3xl text-white uppercase tracking-widest">10 Did You Know Facts</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: "The First Winner",
              text: "The first person to ever win Big Brother was Bart Spring in 't Veld in the original 1999 Netherlands season. He famously struggled with his fame after leaving the house."
            },
            {
              title: "The 'Backdoor' Origin",
              text: "The famous 'Backdoor' strategy was invented by Nakomis Munoz in BBUSA Season 5. It was originally called the 'Six-Finger Plan' and was designed to evict a player without giving them a chance to play for Veto."
            },
            {
              title: "The Slop Evolution",
              text: "In the early seasons of BBUSA, 'Have-Nots' were forced to eat Peanut Butter and Jelly sandwiches. 'Slop' was introduced in Season 7 (All-Stars) as a more nutritionally balanced (but worse tasting) alternative."
            },
            {
              title: "Secret Story",
              text: "In the French version, 'Secret Story,' every houseguest enters with a secret (e.g., 'I am a survivor of a plane crash'). If another player guesses your secret, they win your entire personal prize pot."
            },
            {
              title: "The 'Eye' Design",
              text: "The iconic 'Eye' logo was first created for Big Brother UK by designer Daniel Eatock. It was meant to symbolize the constant surveillance and has since been adapted by almost every version worldwide."
            },
            {
              title: "No Nomination Talk",
              text: "In the UK and Australian versions, discussing nominations or strategy is strictly forbidden. Players who break this rule are often punished with 'House Jail' or automatic nomination."
            },
            {
              title: "The 'Golden' Veto",
              text: "In the first season the Power of Veto was introduced (BBUSA 3), the winner could NOT use it on themselves if they were on the block. The 'Golden' Veto, which allowed self-rescue, was introduced later that same season."
            },
            {
              title: "The 365-Day Marathon",
              text: "Big Brother Germany Season 5 is the longest season in history, lasting exactly one full year. It featured a complex house with three different living zones based on wealth."
            },
            {
              title: "Mainstream Superstars",
              text: "Big Brother Brazil (BBB) is a massive star-maker. Former contestants like Grazi Massafera and Sabrina Sato have gone on to become some of the biggest actors and TV hosts in the country."
            },
            {
              title: "The Orwellian Connection",
              text: "The show's name and concept are taken directly from George Orwell's dystopian novel '1984.' The 'Diary Room' voice is the only contact houseguests have with the outside world, much like the voice of Big Brother in the book."
            }
          ].map((fact, i) => (
            <div key={i} className="bg-bb-card border border-bb-border p-6 rounded-2xl flex gap-4 items-start shadow-sm hover:border-bb-accent transition-colors">
              <span className="font-brand text-2xl text-bb-accent leading-none">{(i + 1).toString().padStart(2, '0')}</span>
              <div>
                <h4 className="text-white font-black uppercase tracking-wider mb-1 group-hover:text-bb-accent transition-colors">{fact.title}</h4>
                <p className="text-bb-muted text-sm leading-relaxed font-bold">{fact.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trivia Footer */}
      <div className="bg-gradient-to-r from-bb-accent/20 to-bb-bg border border-bb-accent/30 p-8 rounded-3xl shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-powerplay-grid opacity-10" />
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="bg-bb-bg p-4 rounded-2xl border border-bb-accent/30 shadow-glow">
            <Zap className="text-bb-accent" size={40} />
          </div>
          <div>
            <h4 className="text-white font-brand text-2xl uppercase mb-2 tracking-widest">Did You Know?</h4>
            <p className="text-bb-muted text-sm leading-relaxed font-bold">
              The longest season of Big Brother ever recorded was <span className="text-white font-black">Big Brother Germany Season 5</span>, which lasted a staggering <span className="text-bb-accent font-black">365 days</span>! It started in March 2004 and ended in March 2005.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
