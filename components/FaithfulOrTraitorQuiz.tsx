import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Flame,
  RotateCcw,
  Shield,
  KeyRound
} from 'lucide-react';
import { Houseguest, UserProfile } from '../types';

interface Props {
  user: UserProfile;
  houseguests: Houseguest[];
  onBack: () => void;
  onInspectHouseguest?: (hg: Houseguest) => void;
}

type StyleKey = 'stealth' | 'bold' | 'loyal' | 'cold';
type EnvelopePhase = 'sealed' | 'cracking' | 'opening' | 'rising';

interface QuizOption {
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
  traitorDelta: number;
  style: StyleKey;
}

interface QuizQuestion {
  id: string;
  roundLabel: string;
  prompt: string;
  options: QuizOption[];
}

interface QuizResult {
  role: 'traitor' | 'faithful';
  traitorPercent: number;
  faithfulPercent: number;
  styleKey: StyleKey;
  styleTitle: string;
  summary: string;
  traits: string[];
  matchedHgId?: string;
  completedAt: number;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 'breakfast',
    roundLabel: 'Breakfast',
    prompt: 'You walk into breakfast and someone who voted against you last night is gone.',
    options: [
      {
        letter: 'A',
        text: 'Stay quiet and watch who looks nervous first.',
        traitorDelta: 2,
        style: 'stealth'
      },
      {
        letter: 'B',
        text: 'Ask the table out loud who wanted them out.',
        traitorDelta: -2,
        style: 'bold'
      },
      {
        letter: 'C',
        text: 'Pull your closest friend aside after breakfast to compare notes.',
        traitorDelta: -1,
        style: 'loyal'
      },
      {
        letter: 'D',
        text: 'Bring up another name right away before anyone looks at you.',
        traitorDelta: 3,
        style: 'cold'
      }
    ]
  },
  {
    id: 'shield',
    roundLabel: 'The Shield',
    prompt: 'You find a hidden Shield during a mission and nobody saw you take it.',
    options: [
      {
        letter: 'A',
        text: 'Keep it a total secret and let people guess.',
        traitorDelta: 2,
        style: 'stealth'
      },
      {
        letter: 'B',
        text: 'Tell one person you trust so you have a real partner.',
        traitorDelta: -2,
        style: 'loyal'
      },
      {
        letter: 'C',
        text: 'Tell the whole group so you look open and honest.',
        traitorDelta: -3,
        style: 'bold'
      },
      {
        letter: 'D',
        text: 'Lie and say you missed it, then watch who buys it.',
        traitorDelta: 3,
        style: 'cold'
      }
    ]
  },
  {
    id: 'ally',
    roundLabel: 'Trust',
    prompt: 'Your closest friend in the castle starts acting strange before the Round Table.',
    options: [
      {
        letter: 'A',
        text: 'Talk to them one-on-one before you ever say their name.',
        traitorDelta: -3,
        style: 'loyal'
      },
      {
        letter: 'B',
        text: 'Vote them out before they drag you down with them.',
        traitorDelta: 3,
        style: 'cold'
      },
      {
        letter: 'C',
        text: 'Watch them quietly for one more day to be sure.',
        traitorDelta: -1,
        style: 'stealth'
      },
      {
        letter: 'D',
        text: 'Use the heat on them to keep eyes off yourself.',
        traitorDelta: 2,
        style: 'stealth'
      }
    ]
  },
  {
    id: 'accused',
    roundLabel: 'Round Table',
    prompt: 'Someone puts your name out there in front of the entire room.',
    options: [
      {
        letter: 'A',
        text: 'Stay calm, look right at them, and ask for one solid reason.',
        traitorDelta: -2,
        style: 'bold'
      },
      {
        letter: 'B',
        text: 'Flip the question straight back onto them in front of everyone.',
        traitorDelta: 3,
        style: 'bold'
      },
      {
        letter: 'C',
        text: 'Remind the table how hard you worked for the group today.',
        traitorDelta: -3,
        style: 'loyal'
      },
      {
        letter: 'D',
        text: 'Stay cool and let a louder player take over the argument.',
        traitorDelta: 2,
        style: 'stealth'
      }
    ]
  },
  {
    id: 'mission',
    roundLabel: 'The Mission',
    prompt: 'You have one choice: add $10,000 to the prize pot or take safety for yourself.',
    options: [
      {
        letter: 'A',
        text: 'Take safety every time. You cannot win if you go home.',
        traitorDelta: 2,
        style: 'cold'
      },
      {
        letter: 'B',
        text: 'Add the money for the team so people trust you.',
        traitorDelta: -3,
        style: 'loyal'
      },
      {
        letter: 'C',
        text: 'Go for the money only if other players are watching you.',
        traitorDelta: 3,
        style: 'stealth'
      },
      {
        letter: 'D',
        text: 'Try to grab both, even if it puts a target on your back.',
        traitorDelta: -2,
        style: 'bold'
      }
    ]
  },
  {
    id: 'hallway',
    roundLabel: 'After Dark',
    prompt: 'Late at night, you hear two players whispering around the corner.',
    options: [
      {
        letter: 'A',
        text: 'Walk right up and ask what is going on.',
        traitorDelta: -2,
        style: 'bold'
      },
      {
        letter: 'B',
        text: 'Stay out of sight, listen closely, and save it for later.',
        traitorDelta: 3,
        style: 'stealth'
      },
      {
        letter: 'C',
        text: 'Keep walking. Getting caught snooping makes you look guilty.',
        traitorDelta: -1,
        style: 'stealth'
      },
      {
        letter: 'D',
        text: 'Tell three other people in the morning to stir the pot.',
        traitorDelta: 2,
        style: 'cold'
      }
    ]
  },
  {
    id: 'finalfive',
    roundLabel: 'Endgame',
    prompt: 'It is down to the final five and you have a strong feeling about one player.',
    options: [
      {
        letter: 'A',
        text: 'Say their name at the table and lay out the facts.',
        traitorDelta: -3,
        style: 'bold'
      },
      {
        letter: 'B',
        text: 'Wait to see where the room leans before locking your vote.',
        traitorDelta: 2,
        style: 'stealth'
      },
      {
        letter: 'C',
        text: 'Vote out the biggest threat left, even if they might be Faithful.',
        traitorDelta: 3,
        style: 'cold'
      },
      {
        letter: 'D',
        text: 'Stick with the people who had your back from day one.',
        traitorDelta: -2,
        style: 'loyal'
      }
    ]
  },
  {
    id: 'tap',
    roundLabel: 'The Tap',
    prompt: 'If the host tapped your shoulder in the dark, what is your honest first thought?',
    options: [
      {
        letter: 'A',
        text: 'Good. I would rather play offense than wait to get picked off.',
        traitorDelta: 3,
        style: 'bold'
      },
      {
        letter: 'B',
        text: 'I hate lying. I would rather hunt Traitors with the group.',
        traitorDelta: -3,
        style: 'loyal'
      },
      {
        letter: 'C',
        text: 'I can smile all day and still run this game quietly.',
        traitorDelta: 2,
        style: 'stealth'
      },
      {
        letter: 'D',
        text: 'I would be stressed the whole time, so keep me Faithful.',
        traitorDelta: -2,
        style: 'stealth'
      }
    ]
  }
];

const STYLE_DETAILS: Record<
  'traitor' | 'faithful',
  Record<StyleKey, { title: string; summary: string; traits: string[] }>
> = {
  traitor: {
    stealth: {
      title: 'Quiet Traitor',
      summary: 'You keep a cool face at breakfast and let louder players take the blame.',
      traits: [
        'You stay calm when names start flying around the table.',
        'You hold back information until the exact right vote.',
        'People trust you right up until the final fire.'
      ]
    },
    bold: {
      title: 'Front-Row Traitor',
      summary: 'You do not hide in the back. You lead the room and steer the vote yourself.',
      traits: [
        'You speak up early so nobody thinks you are hiding.',
        'You can turn a wild guess into a real Round Table target.',
        'You enjoy playing offense more than playing defense.'
      ]
    },
    loyal: {
      title: 'Two-Faced Ally',
      summary: 'You build tight friendships during the day, which makes you almost impossible to suspect.',
      traits: [
        'You protect one or two close friends as your shield.',
        'You help win mission money to look like a team player.',
        'Nobody wants to vote you out because everyone likes you.'
      ]
    },
    cold: {
      title: 'Cold Strategist',
      summary: 'Nothing is personal to you. If a move gets you closer to the pot, you make it.',
      traits: [
        'You cut ties fast the second someone gets too close.',
        'You look at numbers and votes instead of feelings.',
        'You are built to survive to the end and take it all.'
      ]
    }
  },
  faithful: {
    stealth: {
      title: 'Quiet Detective',
      summary: 'You listen more than you talk and catch the little slips other people miss.',
      traits: [
        'You watch body language at breakfast before saying a word.',
        'You avoid loud fights that put a target on your back.',
        'When you finally drop a name, people stop and listen.'
      ]
    },
    bold: {
      title: 'Table Leader',
      summary: 'You are not scared to speak up and put real pressure on anyone acting shady.',
      traits: [
        'You ask direct questions and hate fake answers.',
        'You rally the room when the vote starts falling apart.',
        'Traitors fear you, so grab a Shield whenever you can.'
      ]
    },
    loyal: {
      title: 'True Faithful',
      summary: 'You play straight up, build real trust, and stand by your people under fire.',
      traits: [
        'You play for the team pot and earn real loyalty fast.',
        'People tell you secrets because they know you keep your word.',
        'Your honesty makes it easy for the room to clear your name.'
      ]
    },
    cold: {
      title: 'Sharp Survivor',
      summary: 'You are Faithful at heart, but you still play smart and protect your own spot.',
      traits: [
        'You care about winning the pot, not just making friends.',
        'You will vote out a risky ally if the math makes sense.',
        'You read the room well enough to make it deep into the season.'
      ]
    }
  }
};

function computeQuizResult(
  answers: Record<string, QuizOption>,
  houseguests: Houseguest[]
): QuizResult {
  let rawScore = 0;
  let maxPossible = 0;
  const styleCounts: Record<StyleKey, number> = {
    stealth: 0,
    bold: 0,
    loyal: 0,
    cold: 0
  };

  QUESTIONS.forEach((q) => {
    const picked = answers[q.id];
    const maxAbs = Math.max(...q.options.map((o) => Math.abs(o.traitorDelta)));
    maxPossible += maxAbs;
    if (picked) {
      rawScore += picked.traitorDelta;
      styleCounts[picked.style] += 1;
    }
  });

  const ratio = maxPossible > 0 ? (rawScore + maxPossible) / (2 * maxPossible) : 0.5;
  const clampedTraitorPct = Math.max(12, Math.min(94, Math.round(ratio * 100)));
  const role: 'traitor' | 'faithful' = rawScore >= 1 ? 'traitor' : 'faithful';

  const traitorPercent =
    role === 'traitor'
      ? Math.max(54, clampedTraitorPct)
      : Math.min(46, clampedTraitorPct);
  const faithfulPercent = 100 - traitorPercent;

  const orderedStyles: StyleKey[] =
    role === 'traitor'
      ? ['cold', 'stealth', 'bold', 'loyal']
      : ['loyal', 'bold', 'stealth', 'cold'];
  let topStyle: StyleKey = orderedStyles[0];
  let bestCount = -1;
  orderedStyles.forEach((s) => {
    if (styleCounts[s] > bestCount) {
      bestCount = styleCounts[s];
      topStyle = s;
    }
  });

  const detail = STYLE_DETAILS[role][topStyle];

  let matchedHgId: string | undefined;
  if (houseguests.length > 0) {
    const seed =
      Math.abs(rawScore * 7) +
      orderedStyles.indexOf(topStyle) * 5 +
      Object.values(answers).reduce(
        (acc, opt, idx) => acc + opt.letter.charCodeAt(0) * (idx + 1),
        0
      );
    matchedHgId = houseguests[seed % houseguests.length]?.id;
  }

  return {
    role,
    traitorPercent,
    faithfulPercent,
    styleKey: topStyle,
    styleTitle: detail.title,
    summary: detail.summary,
    traits: detail.traits,
    matchedHgId,
    completedAt: Date.now()
  };
}

export const FaithfulOrTraitorQuiz: React.FC<Props> = ({
  user,
  houseguests,
  onBack,
  onInspectHouseguest
}) => {
  const storageKey = `manor_role_quiz_${user.id}`;

  const [savedResult, setSavedResult] = useState<QuizResult | null>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as QuizResult) : null;
    } catch {
      return null;
    }
  });

  const [stage, setStage] = useState<'intro' | 'questions' | 'envelope' | 'result'>('intro');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizOption>>({});
  const [lockingLetter, setLockingLetter] = useState<string | null>(null);
  const [envelopePhase, setEnvelopePhase] = useState<EnvelopePhase>('sealed');
  const [currentResult, setCurrentResult] = useState<QuizResult | null>(null);
  const [copied, setCopied] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setSavedResult(raw ? (JSON.parse(raw) as QuizResult) : null);
    } catch {
      setSavedResult(null);
    }
  }, [storageKey]);

  const currentQuestion = QUESTIONS[questionIndex];

  const matchedHouseguest = useMemo(() => {
    if (!currentResult?.matchedHgId) return undefined;
    return houseguests.find((h) => h.id === currentResult.matchedHgId);
  }, [currentResult, houseguests]);

  const handleStartQuiz = () => {
    clearTimers();
    setAnswers({});
    setQuestionIndex(0);
    setLockingLetter(null);
    setEnvelopePhase('sealed');
    setCurrentResult(null);
    setCopied(false);
    setStage('questions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewSavedResult = () => {
    if (!savedResult) return;
    clearTimers();
    setCurrentResult(savedResult);
    setStage('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (option: QuizOption) => {
    if (lockingLetter) return;

    const nextAnswers = {
      ...answers,
      [currentQuestion.id]: option
    };
    setAnswers(nextAnswers);
    setLockingLetter(option.letter);

    const timerId = window.setTimeout(() => {
      setLockingLetter(null);
      if (questionIndex < QUESTIONS.length - 1) {
        setQuestionIndex((prev) => prev + 1);
      } else {
        const computed = computeQuizResult(nextAnswers, houseguests);
        setCurrentResult(computed);
        setSavedResult(computed);
        try {
          localStorage.setItem(storageKey, JSON.stringify(computed));
        } catch {
          // Ignore storage errors
        }
        setEnvelopePhase('sealed');
        setStage('envelope');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 200);

    timersRef.current.push(timerId);
  };

  const handleBreakSeal = () => {
    if (envelopePhase !== 'sealed') return;
    clearTimers();

    // Beat 1: Wax seal splits apart
    setEnvelopePhase('cracking');

    // Beat 2: Top triangular flap hinges up in 3D
    timersRef.current.push(
      window.setTimeout(() => {
        setEnvelopePhase('opening');
      }, 240)
    );

    // Beat 3: Parchment letter glides up out of the pocket
    timersRef.current.push(
      window.setTimeout(() => {
        setEnvelopePhase('rising');
      }, 680)
    );

    // Beat 4: Reveal the full carved-gold framed role card
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('result');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 1900)
    );
  };

  const handlePreviousQuestion = () => {
    if (lockingLetter) return;
    if (questionIndex > 0) {
      setQuestionIndex((prev) => prev - 1);
    } else {
      setStage('intro');
    }
  };

  const handleCopyResult = async () => {
    if (!currentResult) return;
    const roleWord = currentResult.role === 'traitor' ? 'Traitor' : 'Faithful';
    const pct =
      currentResult.role === 'traitor'
        ? currentResult.traitorPercent
        : currentResult.faithfulPercent;
    const shareText = `I got ${roleWord} (${pct}%) — ${currentResult.styleTitle}. Big Coco's Manor Role Quiz`;

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      timersRef.current.push(window.setTimeout(() => setCopied(false), 2400));
    } catch {
      setCopied(false);
    }
  };

  const isFlapOpen = envelopePhase === 'opening' || envelopePhase === 'rising';
  const isLetterRising = envelopePhase === 'rising';
  const isSealBroken = envelopePhase !== 'sealed';

  return (
    <section className="relative min-h-[calc(100dvh-4rem)] w-full overflow-x-clip">
      {/* Candlelit Castle Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: "url('/assets/manor_doors.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0E0908]/72 via-[#0E0908]/86 to-[#0E0908]"
      />

      <div className="relative z-10 max-w-[960px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 mb-6 sm:mb-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[3px] manor-brass-plaque text-xs font-semibold text-[#E4C26F] hover:border-[#D8B45E] hover:text-[#F6EFE0] transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Great Hall</span>
          </button>

          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8B598]">
            <KeyRound size={12} className="text-[#D8B45E]" />
            <span>Role Quiz</span>
          </span>
        </div>

        <AnimatePresence mode="wait">
          {/* STAGE 1: INTRO — FRAMED SPLIT CREST & ROUND TABLE INVITATION */}
          {stage === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
            >
              {/* Left Column: Direct Title, Actions & Saved Plaque */}
              <div className="order-2 lg:order-1 lg:col-span-6 space-y-5 text-center lg:text-left">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D8B45E]">
                    Season 5 Pool
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F6EFE0] leading-[1.05] drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)]">
                    Find Out If You&apos;re Faithful or Traitor
                  </h1>
                  <p className="text-sm sm:text-base text-[#CFC0AA] leading-relaxed">
                    Answer 8 quick game questions, then break the wax seal on your letter to see which side you belong on.
                  </p>
                </div>

                {/* Inline Quiz Metadata */}
                <p className="text-xs font-medium text-[#A9967E] tracking-wide">
                  8 questions &middot; 2 possible roles &middot; Takes about 1 minute
                </p>

                <div className="flex flex-col sm:flex-row items-center lg:items-start gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleStartQuiz}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[3px] manor-gold-button text-xs font-bold uppercase tracking-[0.14em] transition-transform active:scale-[0.98]"
                  >
                    <span>Start Quiz</span>
                    <ArrowRight size={15} />
                  </button>

                  {savedResult && (
                    <button
                      type="button"
                      onClick={handleViewSavedResult}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-[3px] manor-brass-plaque text-xs font-semibold text-[#E4C26F] hover:border-[#D8B45E] hover:text-[#F6EFE0] transition-colors"
                    >
                      {savedResult.role === 'traitor' ? (
                        <Flame size={13} className="text-[#E3757E]" />
                      ) : (
                        <Shield size={13} className="text-[#9AD1B0]" />
                      )}
                      <span>
                        Last: {savedResult.role === 'traitor' ? 'Traitor' : 'Faithful'} (
                        {savedResult.role === 'traitor'
                          ? savedResult.traitorPercent
                          : savedResult.faithfulPercent}
                        %)
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Clean Architectural Split Card */}
              <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col items-center">
                <div className="w-full max-w-[440px] rounded-[4px] border border-[#453520] bg-[#150F0C] overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.72)]">
                  <div className="aspect-[5/4] w-full grid grid-cols-2 divide-x divide-[#453520]">
                    {/* Left Half: Faithful */}
                    <div className="flex flex-col items-center justify-center p-5 sm:p-6 text-center bg-[#13291C]">
                      <Shield size={24} className="text-[#9FD6B4] mb-3" strokeWidth={1.75} />
                      <h2 className="font-display text-2xl sm:text-[26px] font-bold text-[#F6EFE0] leading-none">
                        Faithful
                      </h2>
                      <p className="text-xs text-[#B6D0BF] mt-2 leading-snug max-w-[136px]">
                        Read the room. Find the liars.
                      </p>
                    </div>

                    {/* Right Half: Traitor */}
                    <div className="flex flex-col items-center justify-center p-5 sm:p-6 text-center bg-[#300E13]">
                      <Flame size={24} className="text-[#E69CA2] mb-3" strokeWidth={1.75} />
                      <h2 className="font-display text-2xl sm:text-[26px] font-bold text-[#F6EFE0] leading-none">
                        Traitor
                      </h2>
                      <p className="text-xs text-[#DFBFC2] mt-2 leading-snug max-w-[136px]">
                        Keep your cool. Take the pot.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STAGE 2: QUESTIONS — CANDLELIT ROUND TABLE FOLIO */}
          {stage === 'questions' && currentQuestion && (
            <motion.div
              key="questions-shell"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="max-w-[780px] mx-auto"
            >
              {/* Round Table Numbered Brass Medallions Rail */}
              <div className="mb-5 px-2">
                <div className="relative flex items-center justify-between">
                  {/* Connecting Brass Rail */}
                  <div
                    aria-hidden="true"
                    className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-[2px] bg-[#362717]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-[#B8903D] to-[#E6C77A] transition-all duration-300"
                    style={{
                      width: `calc(${(questionIndex / (QUESTIONS.length - 1)) * 100}% - ${
                        (questionIndex / (QUESTIONS.length - 1)) * 32
                      }px)`
                    }}
                  />

                  {QUESTIONS.map((q, idx) => {
                    const isDone = idx < questionIndex;
                    const isCurrent = idx === questionIndex;
                    return (
                      <div
                        key={q.id}
                        className={`relative z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[11px] font-bold tabular-nums transition-colors duration-200 ${
                          isDone
                            ? 'manor-gold-button'
                            : isCurrent
                              ? 'bg-[#251A11] border-2 border-[#C9A44C] text-[#F6EFE0]'
                              : 'bg-[#140D0A] border border-[#493620] text-[#8E7D67]'
                        }`}
                      >
                        {isDone ? <Check size={13} strokeWidth={2.8} /> : idx + 1}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Question Folio */}
              <div className="relative rounded-[4px] manor-leather-book border border-[#4A3720] overflow-hidden">

                {/* Top Round Bar */}
                <div className="manor-oak-bar border-b border-[#44311C] px-6 sm:px-8 py-3.5 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D8B45E]">
                    {currentQuestion.roundLabel}
                  </span>
                  <span className="text-xs font-medium text-[#B8A58B] tabular-nums">
                    Question {questionIndex + 1} of {QUESTIONS.length}
                  </span>
                </div>

                {/* Animated Question Body */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.22 }}
                    className="p-5 sm:p-8 space-y-6"
                  >
                    <h2 className="font-display text-2xl sm:text-[32px] font-bold text-[#F6EFE0] leading-[1.18]">
                      {currentQuestion.prompt}
                    </h2>

                    {/* 2x2 Tactile Answer Cards on Desktop, Clean Stack on Mobile */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {currentQuestion.options.map((option) => {
                        const isPicked =
                          lockingLetter === option.letter ||
                          (!lockingLetter && answers[currentQuestion.id]?.letter === option.letter);
                        return (
                          <button
                            key={option.letter}
                            type="button"
                            onClick={() => handleSelectOption(option)}
                            className={`group relative text-left p-4 sm:p-5 rounded-[3px] border transition-all duration-200 flex flex-col justify-between gap-3 min-h-[104px] ${
                              isPicked
                                ? 'bg-gradient-to-b from-[#342314] to-[#23170D] border-[#E8C97B] shadow-[0_0_0_1px_rgba(232,201,123,0.55),0_10px_24px_rgba(0,0,0,0.65)] scale-[0.99]'
                                : 'bg-gradient-to-b from-[#1B120E] to-[#130C09] border-[#4A3620] hover:border-[#C9A449] hover:from-[#241811] hover:to-[#18100C] hover:-translate-y-0.5 shadow-[0_6px_16px_rgba(0,0,0,0.45)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`w-7 h-7 rounded-[2px] flex items-center justify-center text-xs font-bold border transition-colors ${
                                  isPicked
                                    ? 'manor-gold-button'
                                    : 'bg-[#211610] border-[#664C26] text-[#D8B45E] group-hover:border-[#D8B45E]'
                                }`}
                              >
                                {option.letter}
                              </span>
                              <span
                                className={`text-[10px] font-semibold uppercase tracking-wider transition-opacity ${
                                  isPicked
                                    ? 'text-[#E8C97B] opacity-100'
                                    : 'text-[#B5A38A] opacity-0 group-hover:opacity-100'
                                }`}
                              >
                                {isPicked ? 'Locked' : 'Select'}
                              </span>
                            </div>

                            <span className="text-sm sm:text-[15px] text-[#F3EAD8] leading-snug font-medium">
                              {option.text}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Footer Controls */}
                    <div className="pt-3 flex items-center justify-between border-t border-[#3A2917]">
                      <button
                        type="button"
                        onClick={handlePreviousQuestion}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8B69D] hover:text-[#F6EFE0] transition-colors py-1.5"
                      >
                        <ArrowLeft size={14} />
                        <span>{questionIndex === 0 ? 'Back' : 'Previous Question'}</span>
                      </button>

                      <span className="text-xs text-[#9E8E78] tabular-nums">
                        {questionIndex + 1} / {QUESTIONS.length}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* STAGE 3: 3D WAX-SEALED LETTER OPENING ANIMATION */}
          {stage === 'envelope' && currentResult && (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col items-center justify-center py-4 sm:py-8"
            >
              <div className="w-full max-w-[500px] text-center">
                <div className="space-y-1.5 mb-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D8B45E]">
                    {envelopePhase === 'sealed'
                      ? 'Your Letter Has Arrived'
                      : envelopePhase === 'rising'
                        ? 'Opening Your Letter'
                        : 'Breaking The Seal'}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F6EFE0]">
                    {envelopePhase === 'sealed'
                      ? 'Break the Seal to See Your Role'
                      : currentResult.role === 'traitor'
                        ? 'You Have Been Chosen...'
                        : 'Your Fate Is Sealed...'}
                  </h2>
                </div>

                {/* Room Above Envelope for 3D Hinged Flap & Rising Parchment Letter */}
                <div
                  className="relative w-full max-w-[430px] mx-auto pt-36 sm:pt-40 pb-6"
                  style={{ perspective: '1200px' }}
                >
                  {/* Envelope Interactive Container (NO overflow-hidden so flap & rising letter project cleanly!) */}
                  <div
                    role="button"
                    tabIndex={envelopePhase === 'sealed' ? 0 : -1}
                    aria-label="Break the wax seal to open your role letter"
                    onClick={handleBreakSeal}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleBreakSeal();
                      }
                    }}
                    className={`group relative w-full aspect-[16/10] select-none outline-none ${
                      envelopePhase === 'sealed' ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {/* LAYER 1 (z-10): Envelope Back Body & Inner Crimson Velvet Lining */}
                    <div className="absolute inset-0 z-10 rounded-[4px] border border-[#775B2C] bg-gradient-to-b from-[#3E0F16] via-[#26090D] to-[#140A08] shadow-[0_28px_60px_rgba(0,0,0,0.9)] overflow-hidden">
                      <div
                        aria-hidden="true"
                        className="absolute inset-1.5 border border-[#C9A449]/25 rounded-[2px]"
                      />
                    </div>

                    {/* LAYER 2 (z-20): Sliding Cream Parchment Letter */}
                    <motion.div
                      initial={false}
                      animate={{
                        y: isLetterRising ? '-56%' : isFlapOpen ? '-6%' : '4%',
                        scale: isLetterRising ? 1.02 : 0.94,
                        opacity: isFlapOpen ? 1 : 0.92
                      }}
                      transition={{
                        duration: isLetterRising ? 0.72 : 0.35,
                        ease: [0.22, 1, 0.36, 1]
                      }}
                      className="absolute inset-x-4 sm:inset-x-5 top-3 bottom-3 z-20 rounded-[3px] bg-gradient-to-b from-[#F7EFE0] via-[#EFE3CC] to-[#E2D2B4] border border-[#B89448] shadow-[0_14px_34px_rgba(0,0,0,0.72)] p-4 sm:p-5 flex flex-col items-center justify-start text-center"
                    >
                      <div className="w-full h-full border border-[#B89448]/55 p-3 flex flex-col items-center justify-start pt-4 gap-1.5">
                        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-[#7A5B25]">
                          Official Letter &middot; {user.username}
                        </span>
                        <div className="w-10 h-px bg-[#B89448]/60 my-0.5" />
                        <span className="text-[11px] font-medium text-[#4F3B22]">
                          You are a
                        </span>
                        <span
                          className={`font-display text-2xl sm:text-3xl font-bold tracking-tight leading-none ${
                            currentResult.role === 'traitor'
                              ? 'text-[#7F141E]'
                              : 'text-[#174A2E]'
                          }`}
                        >
                          {currentResult.role === 'traitor' ? 'TRAITOR' : 'FAITHFUL'}
                        </span>
                      </div>
                    </motion.div>

                    {/* LAYER 3 (z-30): Front Envelope Pocket (Left, Right, Bottom Flaps hiding letter bottom) */}
                    <div className="pointer-events-none absolute inset-0 z-30 rounded-[4px] overflow-hidden">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 400 250"
                        preserveAspectRatio="none"
                        className="w-full h-full block"
                      >
                        <defs>
                          <linearGradient id="envLeft" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#261912" />
                            <stop offset="100%" stopColor="#160E0A" />
                          </linearGradient>
                          <linearGradient id="envRight" x1="1" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#231711" />
                            <stop offset="100%" stopColor="#140C09" />
                          </linearGradient>
                          <linearGradient id="envBottom" x1="0" y1="1" x2="0" y2="0">
                            <stop offset="0%" stopColor="#1A110C" />
                            <stop offset="65%" stopColor="#241812" />
                            <stop offset="100%" stopColor="#2D1E16" />
                          </linearGradient>
                        </defs>
                        {/* Left Folded Wing */}
                        <polygon
                          points="0,0 200,132 0,250"
                          fill="url(#envLeft)"
                          stroke="rgba(186, 146, 68, 0.28)"
                          strokeWidth="1.2"
                        />
                        {/* Right Folded Wing */}
                        <polygon
                          points="400,0 200,132 400,250"
                          fill="url(#envRight)"
                          stroke="rgba(186, 146, 68, 0.28)"
                          strokeWidth="1.2"
                        />
                        {/* Bottom Front Pocket Flap */}
                        <polygon
                          points="0,250 200,116 400,250"
                          fill="url(#envBottom)"
                          stroke="rgba(212, 175, 90, 0.36)"
                          strokeWidth="1.3"
                        />
                      </svg>

                      {/* Engraved Brass Recipient Nameplate on Front Pocket */}
                      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-[2px] bg-[#120B08]/85 border border-[#6E5429]/75 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D8B45E] whitespace-nowrap shadow">
                        For {user.username}
                      </div>
                    </div>

                    {/* LAYER 4 (z-40 when closed, drops to z-15 when hinged open!): 3D Hinged Top Flap */}
                    <motion.div
                      initial={false}
                      animate={{
                        rotateX: isFlapOpen ? 180 : 0
                      }}
                      transition={{
                        duration: 0.56,
                        ease: [0.22, 1, 0.36, 1]
                      }}
                      style={{
                        transformOrigin: 'top center',
                        transformStyle: 'preserve-3d',
                        zIndex: isFlapOpen ? 15 : 40
                      }}
                      className="pointer-events-none absolute top-0 inset-x-0 h-[57%]"
                    >
                      {/* Front (Outer) Side of Top Flap */}
                      <div
                        style={{ backfaceVisibility: 'hidden' }}
                        className="absolute inset-0 drop-shadow-[0_10px_18px_rgba(0,0,0,0.75)]"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 400 142"
                          preserveAspectRatio="none"
                          className="w-full h-full block"
                        >
                          <defs>
                            <linearGradient id="envTopFront" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#2D1E16" />
                              <stop offset="100%" stopColor="#1D130D" />
                            </linearGradient>
                          </defs>
                          <polygon
                            points="0,0 400,0 200,140"
                            fill="url(#envTopFront)"
                            stroke="rgba(216, 180, 94, 0.52)"
                            strokeWidth="1.6"
                          />
                        </svg>
                      </div>

                      {/* Back (Inner Crimson Silk) Side of Top Flap — base sits flush on hinge crease, tip points UP when opened */}
                      <div
                        style={{
                          transform: 'rotateX(180deg)',
                          backfaceVisibility: 'hidden'
                        }}
                        className="absolute inset-0"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 400 142"
                          preserveAspectRatio="none"
                          className="w-full h-full block"
                        >
                          <defs>
                            <linearGradient id="envTopInside" x1="0" y1="1" x2="0" y2="0">
                              <stop offset="0%" stopColor="#3B0C13" />
                              <stop offset="100%" stopColor="#5C141E" />
                            </linearGradient>
                          </defs>
                          <polygon
                            points="0,142 400,142 200,2"
                            fill="url(#envTopInside)"
                            stroke="rgba(216, 180, 94, 0.45)"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>
                    </motion.div>

                    {/* LAYER 5 (z-50): 2-Piece Pressed Crimson Wax Seal That Physically Splits Open */}
                    <div className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-20 h-20 sm:w-[88px] sm:h-[88px]">
                      {/* Subtle Brass Crack Flash */}
                      <motion.div
                        initial={false}
                        animate={
                          isSealBroken
                            ? { scale: [0.7, 1.55], opacity: [0.7, 0] }
                            : { scale: 0.7, opacity: 0 }
                        }
                        transition={{ duration: 0.36, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full border-2 border-[#F0D68D]"
                      />

                      {/* Left Half of Wax Seal */}
                      <motion.div
                        initial={false}
                        animate={
                          isSealBroken
                            ? { x: -28, y: 14, rotate: -24, opacity: 0, scale: 0.9 }
                            : { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
                        }
                        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                        style={{ clipPath: 'inset(0 50% 0 0)' }}
                        className="absolute inset-0 rounded-full manor-wax-seal flex items-center justify-center group-hover:scale-105 transition-transform"
                      >
                        <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border border-[#F0C88B]/55 flex items-center justify-center text-[#F6E2C0]">
                          <KeyRound size={24} />
                        </div>
                      </motion.div>

                      {/* Right Half of Wax Seal */}
                      <motion.div
                        initial={false}
                        animate={
                          isSealBroken
                            ? { x: 28, y: 18, rotate: 26, opacity: 0, scale: 0.9 }
                            : { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
                        }
                        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                        style={{ clipPath: 'inset(0 0 0 50%)' }}
                        className="absolute inset-0 rounded-full manor-wax-seal flex items-center justify-center group-hover:scale-105 transition-transform"
                      >
                        <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border border-[#F0C88B]/55 flex items-center justify-center text-[#F6E2C0]">
                          <KeyRound size={24} />
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>

                {/* Action Button Below Envelope */}
                <div className="mt-4 min-h-[48px] flex items-center justify-center">
                  {envelopePhase === 'sealed' ? (
                    <button
                      type="button"
                      onClick={handleBreakSeal}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-[3px] manor-gold-button text-xs font-bold uppercase tracking-[0.14em] transition-transform active:scale-[0.98]"
                    >
                      <span>Break the Seal</span>
                    </button>
                  ) : (
                    <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#C8B598]">
                      Opening letter...
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* STAGE 4: CARVED GOLD FRAMED ROLE RESULT */}
          {stage === 'result' && currentResult && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38 }}
              className="space-y-6"
            >
              {/* Editorial Framed Role Result Card */}
              <div className="w-full manor-editorial-frame">
                <div
                  className={`relative w-full p-6 sm:p-10 text-center overflow-hidden ${
                    currentResult.role === 'traitor'
                      ? 'bg-[#2A0C11]'
                      : 'bg-[#12281B]'
                  }`}
                >
                  <div className="relative z-10 max-w-xl mx-auto space-y-5">
                    <div className="flex justify-center">
                      {currentResult.role === 'traitor' ? (
                        <Flame size={28} className="text-[#E69CA2]" strokeWidth={1.75} />
                      ) : (
                        <Shield size={28} className="text-[#9FD6B4]" strokeWidth={1.75} />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D8B45E]">
                        {user.username}, You Are A
                      </p>
                      <h1 className="font-display text-5xl sm:text-6xl font-bold text-[#F6EFE0] tracking-tight leading-none">
                        {currentResult.role === 'traitor' ? 'Traitor' : 'Faithful'}
                      </h1>
                      <p className="inline-block mt-2 px-3 py-1 rounded-[3px] bg-black/35 border border-[#C9A44C]/45 text-xs font-semibold uppercase tracking-[0.12em] text-[#E8CF8E]">
                        {currentResult.styleTitle}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base text-[#EFE5D4] leading-relaxed">
                      {currentResult.summary}
                    </p>

                    {/* Split Percentage Bar */}
                    <div className="pt-2 space-y-2 max-w-md mx-auto">
                      <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                        <span className="text-[#A2DBB8]">
                          Faithful {currentResult.faithfulPercent}%
                        </span>
                        <span className="text-[#F19CA3]">
                          Traitor {currentResult.traitorPercent}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-[2px] bg-black/50 border border-[#5B4527]/70 overflow-hidden flex">
                        <div
                          className="h-full bg-[#3A8A5E] transition-all duration-500"
                          style={{ width: `${currentResult.faithfulPercent}%` }}
                        />
                        <div
                          className="h-full bg-[#9E212C] transition-all duration-500"
                          style={{ width: `${currentResult.traitorPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Breakdown + Season 5 Match */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div className="relative md:col-span-7 rounded-[4px] manor-leather-book border border-[#4A3720] p-5 sm:p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D8B45E]">
                      How You Play
                    </p>
                    <ul className="space-y-3">
                      {currentResult.traits.map((trait, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-sm text-[#EAE0CE] leading-snug"
                        >
                          <span className="w-5 h-5 rounded-[2px] bg-[#241810] border border-[#6E5429] text-[#D8B45E] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {i + 1}
                          </span>
                          <span>{trait}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#3E2C1A] flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyResult}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[3px] manor-gold-button text-xs font-bold uppercase tracking-wider"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copied ? 'Copied' : 'Copy Result'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleStartQuiz}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[3px] manor-brass-plaque text-xs font-semibold text-[#E4C26F] hover:border-[#D8B45E] hover:text-[#F6EFE0] transition-colors"
                    >
                      <RotateCcw size={13} />
                      <span>Retake Quiz</span>
                    </button>
                  </div>
                </div>

                {matchedHouseguest && (
                  <div className="relative md:col-span-5 rounded-[4px] manor-leather-book border border-[#4A3720] p-5 sm:p-6 flex flex-col justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D8B45E] mb-3">
                      Your Season 5 Match
                    </p>

                    <button
                      type="button"
                      onClick={() => onInspectHouseguest && onInspectHouseguest(matchedHouseguest)}
                      className="group flex items-center gap-4 text-left focus:outline-none"
                    >
                      <div className="w-24 shrink-0 manor-gilded-frame-sm">
                        <div className="aspect-[4/5] w-full overflow-hidden bg-[#0E0908]">
                          <img
                            src={matchedHouseguest.imageUrl}
                            alt={matchedHouseguest.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <h3 className="font-display text-xl font-bold text-[#F6EFE0] leading-tight group-hover:text-[#E6C77A] transition-colors">
                          {matchedHouseguest.name}
                        </h3>
                        <p className="text-xs font-medium text-[#D8B45E]">
                          {matchedHouseguest.archetype}
                        </p>
                        <p className="text-xs text-[#B5A38A] line-clamp-2">
                          {matchedHouseguest.occupation}
                        </p>
                        <span className="inline-block pt-1 text-[11px] font-semibold text-[#E4C26F] underline underline-offset-4">
                          View Bio
                        </span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
