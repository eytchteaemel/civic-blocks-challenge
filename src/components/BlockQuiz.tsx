import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SpeechRecognition, SpeechRecognitionEvent } from "./speech-types";
import { QUESTIONS_1_TO_10 } from "./quiz-questions";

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

export function BlockQuiz() {
  const [studentName, setStudentName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [hasStarted, setHasStarted] = useState(false);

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
        if (!audioCtxRef.current) audioCtxRef.current = new AudioContextClass();
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") void ctx.resume();
        const now = ctx.currentTime;
        const tone = (freq: number, offset: number, dur: number, wave: OscillatorType, vol: number) => {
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
        } else {
          tone(523.25, 0, 0.12, "triangle", 0.08);
          tone(659.25, 0.1, 0.12, "triangle", 0.08);
          tone(783.99, 0.2, 0.14, "triangle", 0.08);
          tone(1046.5, 0.32, 0.25, "triangle", 0.1);
        }
      } catch {
        // Ignore audio restrictions
      }
    },
    [soundEnabled],
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [lockedAnswers, setLockedAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [autoFlyingBlock, setAutoFlyingBlock] = useState<string | null>(null);
  const [spokenTranscript, setSpokenTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TWENTY_MINUTES_SECONDS);

  const [theme, setTheme] = useState<ThemeMode>("arcade");
  const [fontMode, setFontMode] = useState<FontMode>("sans");
  const [textSize, setTextSize] = useState<TextSizeMode>("normal");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const blankSlotRef = useRef<HTMLSpanElement | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const currentQuestion = QUESTIONS_1_TO_10[currentIndex]!;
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
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  useEffect(() => () => stopSpeech(), [stopSpeech]);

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

  const commitBlockToMissingSlot = useCallback(
    (optionText: string) => {
      if (isSubmitted || lockedAnswers[currentQuestion.qNumber]) return;
      stopSpeech();
      setAutoFlyingBlock(optionText);
      playSound("blast");
      window.setTimeout(() => {
        setLockedAnswers((prev) => ({ ...prev, [currentQuestion.qNumber]: optionText }));
        setAutoFlyingBlock(null);
      }, 360);
    },
    [currentQuestion.qNumber, isSubmitted, lockedAnswers, playSound, stopSpeech],
  );

  const handleVoiceAnswer = () => {
    if (isLocked || isSubmitted || autoFlyingBlock) return;
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognition;
      webkitSpeechRecognition?: new () => SpeechRecognition;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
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
      let bestOption = currentQuestion.options[0] ?? "";
      let bestScore = -1;
      currentQuestion.options.forEach((opt) => {
        const lowerOpt = opt.toLowerCase();
        let score = 0;
        if (transcript && lowerOpt.includes(transcript)) score += 10;
        transcript
          .split(/\s+/)
          .filter((wd) => wd.length > 2)
          .forEach((wd) => {
            if (lowerOpt.includes(wd)) score += 2;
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
    recognition.onend = () => setIsListening(false);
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
        prev ? { ...prev, x: e.clientX, y: e.clientY, overBlank: checkOverBlank(e.clientX, e.clientY) } : null,
      );
    };
    const onUp = (e: PointerEvent) => {
      const dropped = dragState.optionText;
      const hitBlank = checkOverBlank(e.clientX, e.clientY);
      setDragState(null);
      if (hitBlank) commitBlockToMissingSlot(dropped);
      else playSound("miss");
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
    setDragState({ optionText, x: e.clientX, y: e.clientY, overBlank: checkOverBlank(e.clientX, e.clientY) });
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
    return `${Math.floor(used / 60)}m ${(used % 60).toString().padStart(2, "0")}s`;
  }, [secondsLeft]);

  const matchedCount = useMemo(
    () => QUESTIONS_1_TO_10.reduce((acc, q) => (lockedAnswers[q.qNumber] === q.correctAnswer ? acc + 1 : acc), 0),
    [lockedAnswers],
  );
  const lockedCount = Object.keys(lockedAnswers).length;

  const badgeTitle = useMemo(() => {
    if (matchedCount >= 9) return "Block Blast Grandmaster";
    if (matchedCount >= 7) return "Tetromino Builder";
    if (matchedCount >= 5) return "Grid Explorer";
    return "Block Finisher";
  }, [matchedCount]);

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

  const sizeClass = textSize === "xlarge" ? "text-lg" : textSize === "large" ? "text-base" : "text-sm";

  const activeFilledBlock = lockedBlockText ?? autoFlyingBlock;
  const isWholeBlock = Boolean(activeFilledBlock);

  return (
    <div
      style={bgStyle}
      className={`min-h-screen select-none transition-all ${theme === "arcade" ? "text-slate-100" : "text-slate-900"} ${fontClass} ${sizeClass}`}
    >
      <header className={`sticky top-0 z-30 border-b px-3 py-2 backdrop-blur ${panelClass}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="grid grid-cols-2 gap-0.5 rounded border border-slate-600 bg-slate-800 p-1">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-cyan-400" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-purple-400" />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold sm:text-base">CESC Block Blast Quiz (Questions 1–10)</h1>
              <p className="text-xs opacity-75">
                {hasStarted ? `${studentName} • ` : ""}Drag or speak your answer to complete the missing block (touch-move locked).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {hasStarted && !isSubmitted && (
              <>
                <button type="button" onClick={handleReadAloud} className="rounded-lg bg-sky-500 px-2.5 py-1 font-bold text-slate-950 hover:bg-sky-400">
                  {isSpeaking ? "Stop Voice" : "Read Aloud"}
                </button>
                <button
                  type="button"
                  onClick={handleVoiceAnswer}
                  disabled={isLocked || Boolean(autoFlyingBlock)}
                  className={`rounded-lg px-2.5 py-1 font-bold ${isListening ? "bg-rose-500 text-white" : "bg-fuchsia-500 text-white hover:bg-fuchsia-400 disabled:opacity-40"}`}
                >
                  {isListening ? "Listening..." : "Speak Answer"}
                </button>
              </>
            )}
            <button type="button" onClick={() => setSoundEnabled((s) => !s)} className={`rounded-lg border px-2.5 py-1 font-semibold ${panelClass}`}>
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
              onClick={() => setTextSize((t) => (t === "normal" ? "large" : t === "large" ? "xlarge" : "normal"))}
              className={`rounded-lg border px-2.5 py-1 font-semibold ${panelClass}`}
            >
              Size: {textSize === "normal" ? "1x" : textSize === "large" ? "1.2x" : "1.4x"}
            </button>
            <div
              aria-live="polite"
              className={`rounded-lg border px-3 py-1 font-mono text-xs font-bold sm:text-sm ${
                secondsLeft <= 120 && hasStarted ? "border-rose-400 bg-rose-500 text-white" : "border-cyan-400/60 bg-cyan-500/15 text-cyan-300"
              }`}
            >
              {formattedTimer}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-3">
        {!hasStarted ? (
          <section className={`mx-auto mt-6 max-w-xl rounded-2xl border-2 p-6 shadow-xl ${panelClass}`}>
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-400">Player Setup</div>
            <h2 className="mt-1 text-2xl font-bold">Enter Your Name to Start</h2>
            <p className="mt-2 text-sm opacity-85">
              <strong>10 Questions (1–10)</strong> • <strong>20-Minute Timer</strong>. Drag an answer block into the missing slot—or tap{" "}
              <strong>Speak Answer</strong> and the matching block will move into the blank on its own. Once connected, it locks (touch-move rule).
            </p>
            <form onSubmit={handleStartQuiz} className="mt-5 space-y-4">
              <div>
                <label htmlFor="player-name" className="block text-sm font-bold">Student Name</label>
                <input
                  id="player-name"
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1.5 w-full select-text rounded-xl border border-slate-400 bg-white px-4 py-2.5 text-slate-900 focus:border-cyan-400 focus:outline-hidden"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-linear-to-r from-cyan-400 via-emerald-400 to-amber-300 px-5 py-3 font-extrabold text-slate-950 shadow-lg hover:brightness-105"
              >
                Start Block Quiz
              </button>
            </form>
          </section>
        ) : isSubmitted ? (
          <section className={`rounded-2xl border-2 p-5 shadow-xl sm:p-6 ${panelClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-500/30 pb-4">
              <div>
                <span className="inline-block rounded-full bg-emerald-400 px-3 py-0.5 text-xs font-extrabold uppercase text-slate-950">{badgeTitle}</span>
                <h2 className="mt-1.5 text-2xl font-bold">Accomplishment Summary — {studentName}</h2>
                <p className="text-xs opacity-80 sm:text-sm">Completed blocks in Questions 1–10 using touch-move rules.</p>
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
            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {QUESTIONS_1_TO_10.map((q) => {
                const ans = lockedAnswers[q.qNumber];
                return (
                  <div
                    key={q.qNumber}
                    className={`rounded-xl border-2 p-2 text-center text-xs font-bold ${ans ? q.tetrominoClass : "border-dashed border-slate-500 opacity-50"}`}
                  >
                    <div>Q{q.qNumber}</div>
                    <div className="text-[10px]">{ans ? "Whole" : "Open"}</div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
              {QUESTIONS_1_TO_10.map((q) => {
                const chosen = lockedAnswers[q.qNumber];
                const ok = chosen === q.correctAnswer;
                return (
                  <div key={q.qNumber} className="rounded-xl border border-slate-500/30 p-3 text-xs sm:text-sm">
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span>Q{q.qNumber}: {q.situationTitle}</span>
                      <span className={ok ? "text-emerald-400" : "text-amber-300"}>{ok ? "Matched" : chosen ? "Locked" : "Unanswered"}</span>
                    </div>
                    <p className="mt-1 opacity-90"><strong>Your Block:</strong> {chosen ?? "None"}</p>
                    {!ok && <p className="mt-0.5 text-cyan-300"><strong>Best Block:</strong> {q.correctAnswer}</p>}
                    <p className="mt-1 text-xs opacity-75">{q.rationale}</p>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <div className="space-y-2.5">
            <div className={`rounded-xl border px-3 py-2 ${panelClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  <strong>Rules:</strong> Drag an uncolored block into the <strong>[MISSING BLOCK]</strong>—or click <strong>Speak Answer</strong>—to make the
                  block whole and lock it. No undo or going back.
                </span>
                {spokenTranscript && (
                  <span className="rounded bg-fuchsia-500/20 px-2 py-0.5 font-semibold text-fuchsia-300">{spokenTranscript}</span>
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
                        done ? q.tetrominoClass : active ? "border-cyan-400 bg-cyan-500/20 text-cyan-200 ring-2 ring-cyan-400/60" : "border-slate-600/50 opacity-50"
                      }`}
                    >
                      Q{q.qNumber}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-12">
              <section className="flex flex-col gap-3 lg:col-span-7">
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

                <div
                  className={`flex flex-1 flex-col justify-between rounded-2xl border-2 p-4 shadow-lg transition ${isWholeBlock ? currentQuestion.tetrominoClass : panelClass}`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-extrabold uppercase tracking-wider">
                      <span>Question Block #{currentQuestion.qNumber}</span>
                      <span>{isWholeBlock ? "Whole Block Completed & Locked!" : "Missing Block Slot — Drop or Speak Answer"}</span>
                    </div>
                    <div className="mt-2.5 font-bold leading-relaxed">
                      <span>{currentQuestion.questionBeforeBlank}</span>
                      <span
                        ref={blankSlotRef}
                        className={`mx-1 inline-flex min-w-[160px] items-center justify-center rounded-xl border-2 px-3 py-1.5 text-center transition ${
                          autoFlyingBlock
                            ? `${currentQuestion.tetrominoClass} scale-105 animate-pulse`
                            : isLocked
                              ? "border-slate-950/30 bg-white/90 font-extrabold text-slate-950"
                              : dragState?.overBlank
                                ? "scale-105 border-cyan-300 bg-cyan-400/30 text-cyan-200"
                                : "border-dashed border-amber-400 bg-amber-400/15 text-amber-300"
                        }`}
                      >
                        {activeFilledBlock ? activeFilledBlock : "[ MISSING BLOCK ]"}
                      </span>
                      <span>{currentQuestion.questionAfterBlank}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-current/15 pt-2">
                    <span className="text-xs font-semibold opacity-85">
                      {isLocked ? "Block locked (touch-move rule)." : "Drag a block from the right or use Speak Answer."}
                    </span>
                    <button
                      type="button"
                      disabled={!isLocked}
                      onClick={handleNext}
                      className={`shrink-0 rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                        isLocked ? "bg-slate-950 text-white shadow hover:bg-slate-800" : "cursor-not-allowed bg-slate-500/30 opacity-50"
                      }`}
                    >
                      {currentIndex < QUESTIONS_1_TO_10.length - 1 ? "Next Question →" : "Finish & See Results"}
                    </button>
                  </div>
                </div>
              </section>

              <aside className={`rounded-2xl border p-4 shadow-md lg:col-span-5 ${panelClass}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold sm:text-base">Answer Blocks</h2>
                  <span className="text-xs opacity-75">{isLocked ? "Locked" : "Uncolored until placed"}</span>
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
                        onKeyDown={(e) => {
                          if ((e.key === "Enter" || e.key === " ") && !isLocked && !autoFlyingBlock) {
                            e.preventDefault();
                            commitBlockToMissingSlot(opt);
                          }
                        }}
                        className={`touch-none rounded-xl border-2 p-3 transition-all ${
                          isPlacedHere
                            ? `${currentQuestion.tetrominoClass} scale-[1.01]`
                            : theme === "arcade"
                              ? "border-slate-600 bg-slate-800/90 text-slate-200 hover:border-cyan-400"
                              : "border-stone-400 bg-stone-100 text-stone-900 hover:border-sky-600"
                        } ${isDraggingThis ? "opacity-35" : "opacity-100"} ${isLocked ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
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

      {dragState && (
        <div
          style={{ left: dragState.x, top: dragState.y, transform: "translate(-50%, -50%)" }}
          className={`pointer-events-none fixed z-50 w-72 rounded-xl border-2 p-3 shadow-2xl ${
            dragState.overBlank ? `${currentQuestion.tetrominoClass} scale-105` : "border-slate-400 bg-slate-800 text-white"
          }`}
        >
          <div className="text-[10px] font-extrabold uppercase">{dragState.overBlank ? "Drop to Complete Block!" : "Moving Block..."}</div>
          <div className="mt-0.5 text-xs font-bold sm:text-sm">{dragState.optionText}</div>
        </div>
      )}
    </div>
  );
}
