# Civic Blocks Challenge

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";



interface QuizQuestion {

  qNumber: number; // 1 to 10

  sourceItemNumber: number; // Odd item 1..19 from CESC mock test

  situationTitle: string;

  situationLines: string[];

  questionBeforeBlank: string;

  questionAfterBlank: string;

  options: string[];

  correctAnswer: string;

  tetrominoClass: string;

  speechKeywords: string[];

  rationale: string;

}



const QUESTIONS_1_TO_10: QuizQuestion[] = [

  {

    qNumber: 1,

    sourceItemNumber: 1,

    situationTitle: "Barangay San Jose: Suburban Transition",

    situationLines: [

      "Barangay San Jose shifted from a small farming village into a commercial and industrial hub.",

      "Native residents value farming ties; incoming factory workers prioritize access, safety, and public services.",

      "A local non-governmental organization plans a project to connect both groups.",

    ],

    questionBeforeBlank: "In Barangay San Jose, ",

    questionAfterBlank:

      " accurately contrasts formal government urban policies with citizen-led initiatives and social movements.",

    options: [

      "the Institutional Perspective versus Civil Society Perspective",

      "voluntary civic groups versus state zoning laws",

      "informal neighbor ties versus local markets",

      "individual psychology versus market competition",

    ],

    correctAnswer: "the Institutional Perspective versus Civil Society Perspective",

    tetrominoClass: "bg-cyan-500 border-cyan-300 text-slate-950 shadow-cyan-500/40",

    speechKeywords: ["institutional", "civil society", "government", "citizen", "perspective"],

    rationale:

      "The Institutional Perspective focuses on formal government structures and policies, while Civil Society focuses on citizen-led initiatives and social movements.",

  },

  {

    qNumber: 2,

    sourceItemNumber: 3,

    situationTitle: "Barangay San Jose: Suburban Transition",

    situationLines: [

      "Barangay San Jose shifted from a small farming village into a commercial and industrial hub.",

      "Native residents value farming ties; incoming factory workers prioritize access, safety, and public services.",

      "A local non-governmental organization plans a project to connect both groups.",

    ],

    questionBeforeBlank:

      "Understanding local dynamics helps a future urban planner or social worker ",

    questionAfterBlank: ".",

    options: [

      "design inclusive programs respecting tradition while meeting modern needs",

      "prioritize new commercial demands over native residents",

      "assume economic growth automatically solves cultural gaps",

      "ask traditional residents to abandon old community norms",

    ],

    correctAnswer:

      "design inclusive programs respecting tradition while meeting modern needs",

    tetrominoClass: "bg-emerald-500 border-emerald-300 text-slate-950 shadow-emerald-500/40",

    speechKeywords: ["inclusive", "tradition", "modern", "planner", "social worker"],

    rationale:

      "Inclusive planning respects traditional culture while addressing modern infrastructure and service needs.",

  },

  {

    qNumber: 3,

    sourceItemNumber: 5,

    situationTitle: "Barangay San Jose: Suburban Transition",

    situationLines: [

      "Barangay San Jose shifted from a small farming village into a commercial and industrial hub.",

      "Native residents value farming ties; incoming factory workers prioritize access, safety, and public services.",

      "A local non-governmental organization plans a project to connect both groups.",

    ],

    questionBeforeBlank:

      "Local non-government groups that represent community interests and advance welfare are called ",

    questionAfterBlank: ".",

    options: [

      "People's Organizations",

      "Municipal Councils",

      "Local Government Units",

      "National Agencies",

    ],

    correctAnswer: "People's Organizations",

    tetrominoClass: "bg-purple-500 border-purple-300 text-white shadow-purple-500/40",

    speechKeywords: ["people", "organizations", "grassroots", "non-government"],

    rationale:

      "People's Organizations are local civil society groups representing community welfare without being part of the government.",

  },

  {

    qNumber: 4,

    sourceItemNumber: 7,

    situationTitle: "Barangay Maligaya vs. Barangay Metro Heights",

    situationLines: [

      "Barangay Maligaya is a rural fishing village guided by elder councils and neighborly cooperation.",

      "Barangay Metro Heights is an urban gated subdivision run by a Homeowners Association and private contractors.",

    ],

    questionBeforeBlank:

      "For a coastal resource program in Barangay Maligaya, planners should ",

    questionAfterBlank: ".",

    options: [

      "engage local fishers and elders to lead conservation and co-enforce rules",

      "replace elders with outside corporate managers",

      "impose strict urban subdivision rules on fishers",

      "skip local fishers and work only with regional offices",

    ],

    correctAnswer:

      "engage local fishers and elders to lead conservation and co-enforce rules",

    tetrominoClass: "bg-amber-400 border-amber-200 text-slate-950 shadow-amber-400/40",

    speechKeywords: ["fishers", "elders", "conservation", "coastal", "co-enforce"],

    rationale:

      "Partnering with native fishers and traditional elders builds local ownership and effective conservation.",

  },

  {

    qNumber: 5,

    sourceItemNumber: 9,

    situationTitle: "Barangay Maligaya vs. Barangay Metro Heights",

    situationLines: [

      "Barangay Maligaya is a rural fishing village guided by elder councils and neighborly cooperation.",

      "Barangay Metro Heights is an urban gated subdivision run by a Homeowners Association and private contractors.",

    ],

    questionBeforeBlank:

      "Comparing Barangay Maligaya and Barangay Metro Heights mainly shows a ",

    questionAfterBlank: " community contrast.",

    options: [

      "Rural versus Urban",

      "Global versus Local",

      "Formal versus Informal",

      "Sectoral versus Spatial",

    ],

    correctAnswer: "Rural versus Urban",

    tetrominoClass: "bg-rose-500 border-rose-300 text-white shadow-rose-500/40",

    speechKeywords: ["rural", "urban", "village", "subdivision"],

    rationale:

      "Barangay Maligaya is a rural fishing village, while Barangay Metro Heights is an urban gated subdivision.",

  },

  {

    qNumber: 6,

    sourceItemNumber: 11,

    situationTitle: "Barangay Mabini: River Clean-Up Project",

    situationLines: [

      "A river in Barangay Mabini is polluted by household waste and factory runoff.",

      "Youth groups, local vendors, and researchers teamed up to restore the waterway.",

    ],

    questionBeforeBlank: "In the river project, ",

    questionAfterBlank:

      " distinguishes obeying laws and paying taxes from voluntary collective problem-solving.",

    options: [

      "passive citizenship versus active citizenship",

      "environmental campaigns versus home recycling",

      "non-government groups versus military action",

      "elected officials versus appointed clerks",

    ],

    correctAnswer: "passive citizenship versus active citizenship",

    tetrominoClass: "bg-blue-500 border-blue-300 text-white shadow-blue-500/40",

    speechKeywords: ["passive", "active", "citizenship", "voluntary", "taxes"],

    rationale:

      "Passive citizenship focuses on legal duties like obeying laws and paying taxes, while active citizenship involves voluntary collective action.",

  },

  {

    qNumber: 7,

    sourceItemNumber: 13,

    situationTitle: "Barangay Mabini: River Clean-Up Project",

    situationLines: [

      "A river in Barangay Mabini is polluted by household waste and factory runoff.",

      "Youth groups, local vendors, and researchers teamed up to restore the waterway.",

    ],

    questionBeforeBlank:

      "Solidarity in the River Clean-Up Project is best shown when ",

    questionAfterBlank: ".",

    options: [

      "youth, vendors, and waste pickers jointly run cleanups and sorting workshops",

      "a business pays a fine to keep dumping waste",

      "neighbors file lawsuits over riverbank lines",

      "someone posts complaints online without joining",

    ],

    correctAnswer:

      "youth, vendors, and waste pickers jointly run cleanups and sorting workshops",

    tetrominoClass: "bg-lime-400 border-lime-200 text-slate-950 shadow-lime-400/40",

    speechKeywords: ["youth", "vendors", "waste pickers", "cleanups", "sorting", "jointly"],

    rationale:

      "Working together across youth, market vendors, and waste pickers embodies shared responsibility and solidarity.",

  },

  {

    qNumber: 8,

    sourceItemNumber: 15,

    situationTitle: "Barangay Mabini: River Clean-Up Project",

    situationLines: [

      "A river in Barangay Mabini is polluted by household waste and factory runoff.",

      "Youth groups, local vendors, and researchers teamed up to restore the waterway.",

    ],

    questionBeforeBlank:

      "Mutual support, unity, and shared responsibility in community action define ",

    questionAfterBlank: ".",

    options: ["Solidarity", "Sovereignty", "Autonomy", "Individualism"],

    correctAnswer: "Solidarity",

    tetrominoClass: "bg-orange-500 border-orange-300 text-slate-950 shadow-orange-500/40",

    speechKeywords: ["solidarity", "unity", "mutual support", "shared responsibility"],

    rationale:

      "Solidarity emphasizes unity, mutual support, and collective responsibility among society members.",

  },

  {

    qNumber: 9,

    sourceItemNumber: 17,

    situationTitle: "Youth for Climate Resiliency",

    situationLines: [

      "Typhoons cause flash floods in low-income coastal areas, harming homes and livelihoods.",

      "High school students in the humanities and social sciences strand started tree planting, flood alerts, and council advocacy.",

    ],

    questionBeforeBlank:

      "Marginalized communities face heavier environmental harm mainly because of ",

    questionAfterBlank: ".",

    options: [

      "limited funds, weaker infrastructure, and less say in decisions",

      "lack of interest in better living conditions",

      "rules blocking low-income areas from disaster aid",

      "a preference for living in high-risk zones",

    ],

    correctAnswer: "limited funds, weaker infrastructure, and less say in decisions",

    tetrominoClass: "bg-teal-400 border-teal-200 text-slate-950 shadow-teal-400/40",

    speechKeywords: ["limited funds", "infrastructure", "decision", "marginalized", "vulnerable"],

    rationale:

      "Limited financial resources, weak infrastructure, and low political voice heighten vulnerability to hazards.",

  },

  {

    qNumber: 10,

    sourceItemNumber: 19,

    situationTitle: "Youth for Climate Resiliency",

    situationLines: [

      "Typhoons cause flash floods in low-income coastal areas, damaging homes and livelihoods.",

      "High school students in the humanities and social sciences strand started tree planting, flood alerts, and council advocacy.",

    ],

    questionBeforeBlank:

      "In social science, youth in community action serve primarily as ",

    questionAfterBlank: ".",

    options: [

      "key drivers of social change, innovation, and mobilization",

      "passive receivers of government aid and charity",

      "replacements for local lawmakers passing rules",

      "managers of major city infrastructure funds",

    ],

    correctAnswer: "key drivers of social change, innovation, and mobilization",

    tetrominoClass: "bg-fuchsia-500 border-fuchsia-300 text-white shadow-fuchsia-500/40",

    speechKeywords: ["drivers", "change", "innovation", "mobilization", "youth"],

    rationale:

      "Social science views youth as active catalysts for social change, innovation, and community mobilization.",

  },

];



type ThemeMode = "arcade" | "calm" | "light";

type FontMode = "sans" | "dyslexia" | "serif";

type TextSizeMode = "normal" | "large" | "xlarge";



interface DragState {

  optionText: string;

  x: number;

  y: number;

  overBlank: boolean;

}



const TWENTY_MINUTES_SECONDS = 20 * 60;



export function App() {

  // Student name before starting

  const [studentName, setStudentName] = useState("");

  const [nameInput, setNameInput] = useState("");

  const [hasStarted, setHasStarted] = useState(false);



  // Gaming sound effects via Web Audio API

  const audioCtxRef = useRef<AudioContext | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(true);



  const playSound = useCallback(

    (type: "pickup" | "blast" | "miss" | "finish") => {

      if (!soundEnabled) return;

      try {

        const AudioContextClass =

          window.AudioContext ||

          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioCtxRef.current) {

          audioCtxRef.current = new AudioContextClass();

        }

        const ctx = audioCtxRef.current;

        if (ctx.state === "suspended") {

          void ctx.resume();

        }



        const now = ctx.currentTime;

        const tone = (

          freq: number,

          offset: number,

          dur: number,

          wave: OscillatorType,

          vol: number

        ) => {

          const osc = ctx.createOscillator();

          const gain = ctx.createGain();

          osc.type = wave;

          osc.frequency.setValueAtTime(freq, now + offset);

          gain.gain.setValueAtTime(0.001, now + offset);

          gain.gain.exponentialRampToValueAtTime(vol, now + offset + 0.02);

          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);

          osc.connect(gain);

          gain.connect(ctx.destination);

          osc.start(now + offset);

          osc.stop(now + offset + dur + 0.02);

        };



        if (type === "pickup") {

          tone(587.33, 0, 0.08, "square", 0.05);

        } else if (type === "blast") {

          tone(523.25, 0, 0.1, "square", 0.06);

          tone(659.25, 0.06, 0.1, "square", 0.06);

          tone(783.99, 0.12, 0.16, "triangle", 0.09);

        } else if (type === "miss") {

          tone(196, 0, 0.14, "sawtooth", 0.04);

        } else if (type === "finish") {

          tone(523.25, 0, 0.12, "triangle", 0.08);

          tone(659.25, 0.1, 0.12, "triangle", 0.08);

          tone(783.99, 0.2, 0.14, "triangle", 0.08);

          tone(1046.5, 0.32, 0.25, "triangle", 0.1);

        }

      } catch {

        // Ignore audio restrictions

      }

    },

    [soundEnabled]

  );



  // Quiz & touch-move state

  const [currentIndex, setCurrentIndex] = useState(0);

  const [lockedAnswers, setLockedAnswers] = useState<Record<number, string>>({});

  const [isSubmitted, setIsSubmitted] = useState(false);

  const [autoFlyingBlock, setAutoFlyingBlock] = useState<string | null>(null);

  const [spokenTranscript, setSpokenTranscript] = useState("");

  const [isListening, setIsListening] = useState(false);



  // 20-minute timer

  const [secondsLeft, setSecondsLeft] = useState(TWENTY_MINUTES_SECONDS);



  // Accessibility controls

  const [theme, setTheme] = useState<ThemeMode>("arcade");

  const [fontMode, setFontMode] = useState<FontMode>("sans");

  const [textSize, setTextSize] = useState<TextSizeMode>("normal");

  const [isSpeaking, setIsSpeaking] = useState(false);



  // Dragging state for Tetris block -> missing question block

  const blankSlotRef = useRef<HTMLDivElement | null>(null);

  const [dragState, setDragState] = useState<DragState | null>(null);



  const currentQuestion = QUESTIONS_1_TO_10[currentIndex];

  const lockedBlockText = lockedAnswers[currentQuestion.qNumber];

  const isLocked = Boolean(lockedBlockText);



  useEffect(() => {

    if (!hasStarted || isSubmitted) return;

    const interval = window.setInterval(() => {

      setSecondsLeft((prev) => {

        if (prev <= 1) {

          window.clearInterval(interval);

          setIsSubmitted(true);

          playSound("finish");

          return 0;

        }

        return prev - 1;

      });

    }, 1000);

    return () => window.clearInterval(interval);

  }, [hasStarted, isSubmitted, playSound]);



  const stopSpeech = useCallback(() => {

    if ("speechSynthesis" in window) {

      window.speechSynthesis.cancel();

    }

    setIsSpeaking(false);

  }, []);



  useEffect(() => {

    return () => stopSpeech();

  }, [stopSpeech]);



  const handleStartQuiz = (e: React.FormEvent) => {

    e.preventDefault();

    if (!nameInput.trim()) return;

    setStudentName(nameInput.trim());

    setHasStarted(true);

    setSecondsLeft(TWENTY_MINUTES_SECONDS);

    setCurrentIndex(0);

    setLockedAnswers({});

    setIsSubmitted(false);

    setSpokenTranscript("");

    setAutoFlyingBlock(null);

    playSound("pickup");

  };



  const handleReadAloud = () => {

    if (!("speechSynthesis" in window)) return;

    if (isSpeaking) {

      stopSpeech();

      return;

    }

    stopSpeech();

    const fullQuestion = `${currentQuestion.questionBeforeBlank} missing block ${currentQuestion.questionAfterBlank}`;

    const text = [

      `Question ${currentQuestion.qNumber}. ${currentQuestion.situationTitle}.`,

      ...currentQuestion.situationLines,

      fullQuestion,

      "Answer blocks:",

      ...currentQuestion.options.map((o, i) => `Block ${i + 1}: ${o}`),

    ].join(" ");

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.rate = fontMode === "dyslexia" ? 0.9 : 1.0;

    utterance.onend = () => setIsSpeaking(false);

    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);

    window.speechSynthesis.speak(utterance);

  };



  // Locks the block into the missing slot so the question block becomes whole

  const commitBlockToMissingSlot = useCallback(

    (optionText: string) => {

      if (isSubmitted || lockedAnswers[currentQuestion.qNumber]) return;

      stopSpeech();

      setAutoFlyingBlock(optionText);

      playSound("blast");

      window.setTimeout(() => {

        setLockedAnswers((prev) => ({

          ...prev,

          [currentQuestion.qNumber]: optionText,

        }));

        setAutoFlyingBlock(null);

      }, 360);

    },

    [currentQuestion.qNumber, isSubmitted, lockedAnswers, playSound, stopSpeech]

  );



  // Speech-to-text: matches spoken answer to one of the answer blocks and moves it into the blank

  const handleVoiceAnswer = () => {

    if (isLocked || isSubmitted || autoFlyingBlock) return;

    const SpeechRec =

      (window as unknown as { SpeechRecognition?: new () => SpeechRecognition })

        .SpeechRecognition ||

      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition })

        .webkitSpeechRecognition;



    if (!SpeechRec) {

      setSpokenTranscript("Voice input is not supported in this browser. Drag a block instead.");

      return;

    }



    stopSpeech();

    const recognition = new SpeechRec();

    recognition.lang = "en-US";

    recognition.interimResults = false;

    recognition.maxAlternatives = 1;



    setIsListening(true);

    setSpokenTranscript("Listening... speak your answer block.");

    playSound("pickup");



    recognition.onresult = (event: SpeechRecognitionEvent) => {

      const transcript = event.results[0]?.[0]?.transcript?.toLowerCase().trim() ?? "";

      setSpokenTranscript(`Heard: "${transcript}"`);



      // Score each option against spoken transcript & keywords

      let bestOption = currentQuestion.options[0];

      let bestScore = -1;



      currentQuestion.options.forEach((opt) => {

        const lowerOpt = opt.toLowerCase();

        let score = 0;

        if (transcript && lowerOpt.includes(transcript)) score += 10;

        const words = transcript.split(/\s+/).filter((w) => w.length > 2);

        words.forEach((w) => {

          if (lowerOpt.includes(w)) score += 2;

        });

        if (opt === currentQuestion.correctAnswer) {

          currentQuestion.speechKeywords.forEach((kw) => {

            if (transcript.includes(kw.toLowerCase())) score += 3;

          });

        }

        if (score > bestScore) {

          bestScore = score;

          bestOption = opt;

        }

      });



      commitBlockToMissingSlot(bestOption);

    };



    recognition.onerror = () => {

      setSpokenTranscript("Could not catch voice clearly. Try again or drag a block.");

      setIsListening(false);

    };



    recognition.onend = () => {

      setIsListening(false);

    };



    recognition.start();

  };



  const checkOverBlank = useCallback((clientX: number, clientY: number) => {

    const el = blankSlotRef.current;

    if (!el) return false;

    const rect = el.getBoundingClientRect();

    return (

      clientX >= rect.left - 28 &&

      clientX <= rect.right + 28 &&

      clientY >= rect.top - 28 &&

      clientY <= rect.bottom + 28

    );

  }, []);



  useEffect(() => {

    if (!dragState) return;

    const onMove = (e: PointerEvent) => {

      setDragState((prev) =>

        prev

          ? { ...prev, x: e.clientX, y: e.clientY, overBlank: checkOverBlank(e.clientX, e.clientY) }

          : null

      );

    };

    const onUp = (e: PointerEvent) => {

      const dropped = dragState.optionText;

      const hitBlank = checkOverBlank(e.clientX, e.clientY);

      setDragState(null);

      if (hitBlank) {

        commitBlockToMissingSlot(dropped);

      } else {

        playSound("miss");

      }

    };

    window.addEventListener("pointermove", onMove);

    window.addEventListener("pointerup", onUp);

    window.addEventListener("pointercancel", onUp);

    return () => {

      window.removeEventListener("pointermove", onMove);

      window.removeEventListener("pointerup", onUp);

      window.removeEventListener("pointercancel", onUp);

    };

  }, [dragState, checkOverBlank, commitBlockToMissingSlot, playSound]);



  const handleBlockPointerDown = (e: React.PointerEvent<HTMLDivElement>, optionText: string) => {

    if (isLocked || isSubmitted || autoFlyingBlock) return;

    e.preventDefault();

    playSound("pickup");

    setDragState({

      optionText,

      x: e.clientX,

      y: e.clientY,

      overBlank: checkOverBlank(e.clientX, e.clientY),

    });

  };



  const handleNext = () => {

    if (!isLocked) return;

    stopSpeech();

    setSpokenTranscript("");

    if (currentIndex < QUESTIONS_1_TO_10.length - 1) {

      setCurrentIndex((prev) => prev + 1);

    } else {

      setIsSubmitted(true);

      playSound("finish");

    }

  };



  const formattedTimer = useMemo(() => {

    const mins = Math.floor(secondsLeft / 60);

    const secs = secondsLeft % 60;

    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  }, [secondsLeft]);



  const timeUsedLabel = useMemo(() => {

    const used = Math.max(0, TWENTY_MINUTES_SECONDS - secondsLeft);

    const mins = Math.floor(used / 60);

    const secs = used % 60;

    return `${mins}m ${secs.toString().padStart(2, "0")}s`;

  }, [secondsLeft]);



  const matchedCount = useMemo(

    () =>

      QUESTIONS_1_TO_10.reduce(

        (acc, q) => (lockedAnswers[q.qNumber] === q.correctAnswer ? acc + 1 : acc),

        0

      ),

    [lockedAnswers]

  );



  const lockedCount = Object.keys(lockedAnswers).length;



  const badgeTitle = useMemo(() => {

    if (matchedCount >= 9) return "Block Blast Grandmaster";

    if (matchedCount >= 7) return "Tetromino Builder";

    if (matchedCount >= 5) return "Grid Explorer";

    return "Block Finisher";

  }, [matchedCount]);



  // Tetris / Block Blast background styles

  const bgStyle: React.CSSProperties =

    theme === "arcade"

      ? {

          backgroundColor: "#090d1a",

          backgroundImage:

            "radial-gradient(circle at 15% 20%, rgba(34, 211, 238, 0.16), transparent 35%), radial-gradient(circle at 85% 25%, rgba(192, 132, 252, 0.16), transparent 35%), radial-gradient(circle at 50% 85%, rgba(250, 204, 21, 0.12), transparent 40%), linear-gradient(to right, rgba(148, 163, 184, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.07) 1px, transparent 1px)",

          backgroundSize: "100% 100%, 100% 100%, 100% 100%, 28px 28px, 28px 28px",

        }

      : theme === "calm"

      ? {

          backgroundColor: "#f6efe2",

          backgroundImage:

            "linear-gradient(to right, rgba(120, 113, 108, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(120, 113, 108, 0.08) 1px, transparent 1px)",

          backgroundSize: "28px 28px",

        }

      : {

          backgroundColor: "#eef2ff",

          backgroundImage:

            "linear-gradient(to right, rgba(79, 70, 229, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(79, 70, 229, 0.08) 1px, transparent 1px)",

          backgroundSize: "28px 28px",

        };



  const panelClass =

    theme === "arcade"

      ? "bg-slate-900/90 border-slate-700/90 text-slate-100"

      : theme === "calm"

      ? "bg-white/95 border-stone-300 text-stone-900"

      : "bg-white/95 border-indigo-200 text-slate-900";



  const fontClass =

    fontMode === "dyslexia"

      ? "font-sans tracking-wider leading-loose"

      : fontMode === "serif"

      ? "font-serif leading-snug"

      : "font-sans leading-snug";



  const sizeClass =

    textSize === "xlarge" ? "text-lg" : textSize === "large" ? "text-base" : "text-sm";



  const activeFilledBlock = lockedBlockText ?? autoFlyingBlock;

  const isWholeBlock = Boolean(activeFilledBlock);



  return (

    <div

      style={bgStyle}

      className={`min-h-screen select-none transition-all ${

        theme === "arcade" ? "text-slate-100" : "text-slate-900"

      } ${fontClass} ${sizeClass}`}

    >

      {/* Compact Top Bar */}

      <header className={`sticky top-0 z-30 border-b px-3 py-2 backdrop-blur ${panelClass}`}>

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">

          <div className="flex items-center gap-2">

            {/* Mini Tetris Block Emblem */}

            <div className="grid grid-cols-2 gap-0.5 p-1 rounded bg-slate-800 border border-slate-600">

              <span className="h-2.5 w-2.5 rounded-[2px] bg-cyan-400" />

              <span className="h-2.5 w-2.5 rounded-[2px] bg-amber-400" />

              <span className="h-2.5 w-2.5 rounded-[2px] bg-purple-400" />

              <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-400" />

            </div>

            <div>

              <h1 className="font-bold text-sm sm:text-base">

                CESC Block Blast Quiz (Questions 1–10)

              </h1>

              <p className="text-xs opacity-75">

                {hasStarted ? `${studentName} • ` : ""}Drag or speak your answer to complete the missing block (touch-move locked).

              </p>

            </div>

          </div>



          <div className="flex flex-wrap items-center gap-1.5 text-xs">

            {hasStarted && !isSubmitted && (

              <>

                <button

                  type="button"

                  onClick={handleReadAloud}

                  className="rounded-lg bg-sky-500 px-2.5 py-1 font-bold text-slate-950 hover:bg-sky-400"

                >

                  {isSpeaking ? "Stop Voice" : "Read Aloud"}

                </button>

                <button

                  type="button"

                  onClick={handleVoiceAnswer}

                  disabled={isLocked || Boolean(autoFlyingBlock)}

                  className={`rounded-lg px-2.5 py-1 font-bold ${

                    isListening

                      ? "bg-rose-500 text-white"

                      : "bg-fuchsia-500 text-white hover:bg-fuchsia-400 disabled:opacity-40"

                  }`}

                >

                  {isListening ? "Listening..." : "Speak Answer"}

                </button>

              </>

            )}



            <button

              type="button"

              onClick={() => setSoundEnabled((s) => !s)}

              className={`rounded-lg border px-2.5 py-1 font-semibold ${panelClass}`}

            >

              SFX: {soundEnabled ? "On" : "Off"}

            </button>



            <select

              aria-label="Font style"

              value={fontMode}

              onChange={(e) => setFontMode(e.target.value as FontMode)}

              className="rounded-lg border border-slate-500/40 bg-slate-800 px-2 py-1 text-xs font-semibold text-white"

            >

              <option value="sans">Sans Font</option>

              <option value="dyslexia">Dyslexia Font</option>

              <option value="serif">Serif Font</option>

            </select>



            <select

              aria-label="Color theme"

              value={theme}

              onChange={(e) => setTheme(e.target.value as ThemeMode)}

              className="rounded-lg border border-slate-500/40 bg-slate-800 px-2 py-1 text-xs font-semibold text-white"

            >

              <option value="arcade">Tetris Neon</option>

              <option value="calm">Warm Blocks</option>

              <option value="light">Soft Grid</option>

            </select>



            <button

              type="button"

              onClick={() =>

                setTextSize((t) => (t === "normal" ? "large" : t === "large" ? "xlarge" : "normal"))

              }

              className={`rounded-lg border px-2.5 py-1 font-semibold ${panelClass}`}

            >

              Size: {textSize === "normal" ? "1x" : textSize === "large" ? "1.2x" : "1.4x"}

            </button>



            <div

              aria-live="polite"

              className={`rounded-lg border px-3 py-1 font-mono text-xs sm:text-sm font-bold ${

                secondsLeft <= 120 && hasStarted

                  ? "border-rose-400 bg-rose-500 text-white"

                  : "border-cyan-400/60 bg-cyan-500/15 text-cyan-300"

              }`}

            >

              {formattedTimer}

            </div>

          </div>

        </div>

      </header>



      <main className="mx-auto max-w-7xl px-3 py-3">

        {!hasStarted ? (

          /* Name Entry Screen Before Starting */

          <section className={`mx-auto mt-6 max-w-xl rounded-2xl border-2 p-6 shadow-xl ${panelClass}`}>

            <div className="text-xs font-bold uppercase tracking-widest text-cyan-400">

              Player Setup

            </div>

            <h2 className="mt-1 text-2xl font-bold">Enter Your Name to Start</h2>

            <p className="mt-2 text-sm opacity-85">

              <strong>10 Questions (1–10)</strong> • <strong>20-Minute Timer</strong>. Drag an

              answer block into the missing slot—or tap <strong>Speak Answer</strong> and the matching

              block will move into the blank on its own. Once connected, it locks (touch-move rule).

            </p>



            <form onSubmit={handleStartQuiz} className="mt-5 space-y-4">

              <div>

                <label htmlFor="player-name" className="block text-sm font-bold">

                  Student Name

                </label>

                <input

                  id="player-name"

                  type="text"

                  required

                  value={nameInput}

                  onChange={(e) => setNameInput(e.target.value)}

                  placeholder="Enter your full name"

                  className="mt-1.5 w-full rounded-xl border border-slate-400 bg-white px-4 py-2.5 text-slate-900 focus:border-cyan-400 focus:outline-none"

                />

              </div>

              <button

                type="submit"

                className="w-full rounded-xl bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300 px-5 py-3 font-extrabold text-slate-950 shadow-lg hover:brightness-105"

              >

                Start Block Quiz

              </button>

            </form>

          </section>

        ) : isSubmitted ? (

          /* Accomplishment End Panel */

          <section className={`rounded-2xl border-2 p-5 sm:p-6 shadow-xl ${panelClass}`}>

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-500/30 pb-4">

              <div>

                <span className="inline-block rounded-full bg-emerald-400 px-3 py-0.5 text-xs font-extrabold uppercase text-slate-950">

                  {badgeTitle}

                </span>

                <h2 className="mt-1.5 text-2xl font-bold">

                  Accomplishment Summary — {studentName}

                </h2>

                <p className="text-xs sm:text-sm opacity-80">

                  Completed blocks in Questions 1–10 using touch-move rules.

                </p>

              </div>



              <div className="flex gap-3 text-center">

                <div className="rounded-xl border border-slate-500/30 px-3.5 py-2">

                  <div className="text-[11px] uppercase opacity-75">Matched</div>

                  <div className="text-lg font-extrabold">{matchedCount}/10</div>

                </div>

                <div className="rounded-xl border border-slate-500/30 px-3.5 py-2">

                  <div className="text-[11px] uppercase opacity-75">Locked</div>

                  <div className="text-lg font-extrabold">{lockedCount}/10</div>

                </div>

                <div className="rounded-xl border border-slate-500/30 px-3.5 py-2">

                  <div className="text-[11px] uppercase opacity-75">Time Used</div>

                  <div className="text-lg font-extrabold">{timeUsedLabel}</div>

                </div>

              </div>

            </div>



            {/* Completed Colored Block Bar */}

            <div className="mt-4 grid grid-cols-5 sm:grid-cols-10 gap-2">

              {QUESTIONS_1_TO_10.map((q) => {

                const ans = lockedAnswers[q.qNumber];

                return (

                  <div

                    key={q.qNumber}

                    className={`rounded-xl border-2 p-2 text-center font-bold text-xs ${

                      ans ? q.tetrominoClass : "border-dashed border-slate-500 opacity-50"

                    }`}

                  >

                    <div>Q{q.qNumber}</div>

                    <div className="text-[10px]">{ans ? "Whole" : "Open"}</div>

                  </div>

                );

              })}

            </div>



            <div className="mt-4 max-h-80 overflow-y-auto space-y-2 pr-1">

              {QUESTIONS_1_TO_10.map((q) => {

                const chosen = lockedAnswers[q.qNumber];

                const ok = chosen === q.correctAnswer;

                return (

                  <div key={q.qNumber} className="rounded-xl border border-slate-500/30 p-3 text-xs sm:text-sm">

                    <div className="flex items-center justify-between font-bold">

                      <span>Q{q.qNumber}: {q.situationTitle}</span>

                      <span className={ok ? "text-emerald-400" : "text-amber-300"}>

                        {ok ? "Matched" : chosen ? "Locked" : "Unanswered"}

                      </span>

                    </div>

                    <p className="mt-1 opacity-90">

                      <strong>Your Block:</strong> {chosen ?? "None"}

                    </p>

                    {!ok && (

                      <p className="mt-0.5 text-cyan-300">

                        <strong>Best Block:</strong> {q.correctAnswer}

                      </p>

                    )}

                    <p className="mt-1 text-xs opacity-75">{q.rationale}</p>

                  </div>

                );

              })}

            </div>

          </section>

        ) : (

          /* Single-Screen Tetris / Block Blast Question Board */

          <div className="space-y-2.5">

            {/* Concise Rules + 1–10 Block Row */}

            <div className={`rounded-xl border px-3 py-2 ${panelClass}`}>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">

                <span>

                  <strong>Rules:</strong> Drag an uncolored block into the <strong>[MISSING BLOCK]</strong>—or click <strong>Speak Answer</strong>—to make the block whole and lock it. No undo or going back.

                </span>

                {spokenTranscript && (

                  <span className="rounded bg-fuchsia-500/20 px-2 py-0.5 font-semibold text-fuchsia-300">

                    {spokenTranscript}

                  </span>

                )}

              </div>



              <div className="mt-2 grid grid-cols-10 gap-1.5">

                {QUESTIONS_1_TO_10.map((q, idx) => {

                  const done = Boolean(lockedAnswers[q.qNumber]);

                  const active = idx === currentIndex;

                  return (

                    <div

                      key={q.qNumber}

                      className={`rounded-lg border py-1 text-center text-xs font-extrabold ${

                        done

                          ? q.tetrominoClass

                          : active

                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200 ring-2 ring-cyan-400/60"

                          : "border-slate-600/50 opacity-50"

                      }`}

                    >

                      Q{q.qNumber}

                    </div>

                  );

                })}

              </div>

            </div>



            {/* Main Single-Screen Split: Left = Situation + Question with Missing Block | Right = Answer Blocks */}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">

              {/* Left 7 Cols: Situation + Question Block with Missing Slot */}

              <section className="lg:col-span-7 flex flex-col gap-3">

                <div className={`rounded-2xl border p-4 shadow-md ${panelClass}`}>

                  <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">

                    Question {currentQuestion.qNumber} of 10 • {currentQuestion.situationTitle}

                  </div>

                  <ul className="mt-1.5 list-disc space-y-1 pl-4">

                    {currentQuestion.situationLines.map((line, i) => (

                      <li key={i}>{line}</li>

                    ))}

                  </ul>

                </div>



                {/* Question Block Containing the Missing Block Slot */}

                <div

                  className={`flex-1 rounded-2xl border-2 p-4 shadow-lg transition flex flex-col justify-between ${

                    isWholeBlock ? currentQuestion.tetrominoClass : panelClass

                  }`}

                >

                  <div>

                    <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider">

                      <span>Question Block #{currentQuestion.qNumber}</span>

                      <span>

                        {isWholeBlock

                          ? "Whole Block Completed & Locked!"

                          : "Missing Block Slot — Drop or Speak Answer"}

                      </span>

                    </div>



                    <div className="mt-2.5 font-bold leading-relaxed">

                      <span>{currentQuestion.questionBeforeBlank}</span>



                      {/* Missing Block Slot inside the Question */}

                      <span

                        ref={blankSlotRef}

                        className={`mx-1 inline-flex min-w-[160px] items-center justify-center rounded-xl border-2 px-3 py-1.5 text-center transition ${

                          autoFlyingBlock

                            ? `${currentQuestion.tetrominoClass} scale-105 animate-pulse`

                            : isLocked

                            ? "border-slate-950/30 bg-white/90 text-slate-950 font-extrabold"

                            : dragState?.overBlank

                            ? "border-cyan-300 bg-cyan-400/30 text-cyan-200 scale-105"

                            : "border-dashed border-amber-400 bg-amber-400/15 text-amber-300"

                        }`}

                      >

                        {activeFilledBlock ? activeFilledBlock : "[ MISSING BLOCK ]"}

                      </span>



                      <span>{currentQuestion.questionAfterBlank}</span>

                    </div>

                  </div>



                  <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-current/15">

                    <span className="text-xs font-semibold opacity-85">

                      {isLocked

                        ? "Block locked (touch-move rule)."

                        : "Drag a block from the right or use Speak Answer."}

                    </span>

                    <button

                      type="button"

                      disabled={!isLocked}

                      onClick={handleNext}

                      className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold transition ${

                        isLocked

                          ? "bg-slate-950 text-white hover:bg-slate-800 shadow"

                          : "cursor-not-allowed bg-slate-500/30 opacity-50"

                      }`}

                    >

                      {currentIndex < QUESTIONS_1_TO_10.length - 1

                        ? "Next Question →"

                        : "Finish & See Results"}

                    </button>

                  </div>

                </div>

              </section>



              {/* Right 5 Cols: Tetris Answer Blocks (Uncolored until connected) */}

              <aside className={`lg:col-span-5 rounded-2xl border p-4 shadow-md ${panelClass}`}>

                <div className="flex items-center justify-between">

                  <h2 className="font-extrabold text-sm sm:text-base">Answer Blocks</h2>

                  <span className="text-xs opacity-75">

                    {isLocked ? "Locked" : "Uncolored until placed"}

                  </span>

                </div>



                <div className="mt-2.5 grid grid-cols-1 gap-2.5">

                  {currentQuestion.options.map((opt, idx) => {

                    const isPlacedHere = lockedBlockText === opt || autoFlyingBlock === opt;

                    const isDraggingThis = dragState?.optionText === opt;



                    return (

                      <div

                        key={opt}

                        role="button"

                        tabIndex={isLocked || isSubmitted ? -1 : 0}

                        aria-disabled={isLocked || isSubmitted}

                        onPointerDown={(e) => handleBlockPointerDown(e, opt)}

                        className={`rounded-xl border-2 p-3 transition-all touch-none ${

                          isPlacedHere

                            ? `${currentQuestion.tetrominoClass} scale-[1.01]`

                            : theme === "arcade"

                            ? "border-slate-600 bg-slate-800/90 text-slate-200 hover:border-cyan-400"

                            : "border-stone-400 bg-stone-100 text-stone-900 hover:border-sky-600"

                        } ${isDraggingThis ? "opacity-35" : "opacity-100"} ${

                          isLocked ? "cursor-default" : "cursor-grab active:cursor-grabbing"

                        }`}

                      >

                        <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider opacity-80">

                          <span>Block {idx + 1}</span>

                          <span>{isPlacedHere ? "Connected!" : "Drag to Missing Block"}</span>

                        </div>

                        <div className="mt-1 font-semibold leading-snug">{opt}</div>

                      </div>

                    );

                  })}

                </div>

              </aside>

            </div>

          </div>

        )}

      </main>



      {/* Floating Dragged Tetris Block */}

      {dragState && (

        <div

          style={{

            left: dragState.x,

            top: dragState.y,

            transform: "translate(-50%, -50%)",

          }}

          className={`pointer-events-none fixed z-50 w-72 rounded-xl border-2 p-3 shadow-2xl ${

            dragState.overBlank

              ? `${currentQuestion.tetrominoClass} scale-105`

              : "border-slate-400 bg-slate-800 text-white"

          }`}

        >

          <div className="text-[10px] font-extrabold uppercase">

            {dragState.overBlank ? "Drop to Complete Block!" : "Moving Block..."}

          </div>

          <div className="mt-0.5 text-xs sm:text-sm font-bold">{dragState.optionText}</div>

        </div>

      )}

    </div>

  );

}



export default App;

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://civic-blocks-challenge.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/398da981-1fae-4114-b21a-18246be145e3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
