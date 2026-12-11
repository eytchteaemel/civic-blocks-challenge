import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SpeechRecognition, SpeechRecognitionEvent } from "./speech-types";
import { QUESTIONS_1_TO_10 } from "./quiz-questions";
import { useLearnerProfiles } from "@/hooks/use-learner-profiles";
import type { FontMode, TextSizeMode, ThemeMode, UDLPreferences } from "@/lib/learner-profiles";
import { LearnerAvatar } from "./LearnerAvatar";
import { ScenarioVisual } from "./ScenarioVisual";
import { ThekperHome } from "./ThekperHome";
import { QuizResults } from "./QuizResults";

interface DragState {
  optionText: string;
  x: number;
  y: number;
  overBlank: boolean;
}

const TWENTY_MINUTES_SECONDS = 20 * 60;

export function BlockQuiz() {
  const { profiles, activeProfile, isLoaded, storageAvailable, createProfile, signIn, signOut, changeAvatar, changePreferences, logActivity, saveAttempt, saveFeedback } = useLearnerProfiles();
  const [studentName, setStudentName] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const attemptIdRef = useRef<string | null>(null);
  const completionRecordedRef = useRef(false);
  const [focusNotes, setFocusNotes] = useState(0);
  const [focusMessage, setFocusMessage] = useState("");

  const audioCtxRef = useRef<AudioContext | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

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

  const [theme, setTheme] = useState<ThemeMode>("neutral");
  const [fontMode, setFontMode] = useState<FontMode>("sans");
  const [textSize, setTextSize] = useState<TextSizeMode>("normal");
  const [extraSpacing, setExtraSpacing] = useState(false);
  const [scenarioVisuals, setScenarioVisuals] = useState(true);
  const [readAloudEnabled, setReadAloudEnabled] = useState(true);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const blankSlotRef = useRef<HTMLSpanElement | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const currentQuestion = QUESTIONS_1_TO_10[currentIndex]!;
  const lockedBlockText = lockedAnswers[currentQuestion.qNumber];
  const isLocked = Boolean(lockedBlockText);

  useEffect(() => {
    if (!hasStarted || isSubmitted) return;
    let lastNoteAt = 0;
    const recordFocusNote = (detail: string) => {
      const now = Date.now();
      if (now - lastNoteAt < 3000) return;
      lastNoteAt = now;
      setFocusNotes((count) => count + 1);
      setFocusMessage("A gentle focus note was saved. Your progress is safe.");
      logActivity("focus-note", detail);
    };
    const onVisibilityChange = () => {
      if (document.hidden) recordFocusNote("Switched away from the assessment tab; no answers were changed.");
      else setFocusMessage("Welcome back. Your assessment is still here.");
    };
    const onWindowBlur = () => {
      if (!document.hidden) recordFocusNote("Changed window focus during the assessment; no answers were changed.");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [hasStarted, isSubmitted, logActivity]);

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

  useEffect(() => {
    if (!activeProfile) return;
    const preferences = activeProfile.preferences;
    setStudentName(activeProfile.name);
    setTheme(preferences.theme);
    setFontMode(preferences.fontMode);
    setTextSize(preferences.textSize);
    setExtraSpacing(preferences.extraSpacing);
    setSoundEnabled(preferences.soundEnabled);
    setScenarioVisuals(preferences.scenarioVisuals);
    setReadAloudEnabled(preferences.readAloudEnabled);
    setSpeechEnabled(preferences.speechEnabled);
  }, [activeProfile]);

  const updatePreferences = (patch: Partial<UDLPreferences>) => {
    if (patch.theme !== undefined) setTheme(patch.theme);
    if (patch.fontMode !== undefined) setFontMode(patch.fontMode);
    if (patch.textSize !== undefined) setTextSize(patch.textSize);
    if (patch.extraSpacing !== undefined) setExtraSpacing(patch.extraSpacing);
    if (patch.soundEnabled !== undefined) setSoundEnabled(patch.soundEnabled);
    if (patch.scenarioVisuals !== undefined) setScenarioVisuals(patch.scenarioVisuals);
    if (patch.readAloudEnabled !== undefined) setReadAloudEnabled(patch.readAloudEnabled);
    if (patch.speechEnabled !== undefined) setSpeechEnabled(patch.speechEnabled);
    changePreferences(patch);
  };

  const handleStartQuiz = () => {
    if (!activeProfile) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    setStudentName(activeProfile.name);
    setHasStarted(true);
    setSecondsLeft(TWENTY_MINUTES_SECONDS);
    setCurrentIndex(0);
    setLockedAnswers({});
    setIsSubmitted(false);
    setSpokenTranscript("");
    setAutoFlyingBlock(null);
    setFocusNotes(0);
    setFocusMessage("");
    attemptIdRef.current = crypto.randomUUID();
    completionRecordedRef.current = false;
    logActivity("exam-started", "Started the 10-question CESC Block Blast assessment.");
    playSound("pickup");
  };

  const handleReturnHome = () => {
    window.scrollTo({ top: 0, behavior: "auto" });
    stopSpeech();
    setHasStarted(false);
    setIsSubmitted(false);
    setCurrentIndex(0);
    setLockedAnswers({});
    setDragState(null);
    setFocusMessage("");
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
    window.scrollTo({ top: 0, behavior: "auto" });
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

  useEffect(() => {
    if (isSubmitted) window.scrollTo({ top: 0, behavior: "auto" });
  }, [isSubmitted]);

  useEffect(() => {
    if (!isSubmitted || completionRecordedRef.current || !activeProfile || !attemptIdRef.current) return;
    completionRecordedRef.current = true;
    saveAttempt({
      id: attemptIdRef.current,
      completedAt: new Date().toISOString(),
      score: matchedCount,
      total: QUESTIONS_1_TO_10.length,
      answered: lockedCount,
      timeUsedSeconds: TWENTY_MINUTES_SECONDS - secondsLeft,
      focusNotes,
      answers: lockedAnswers,
    });
  }, [isSubmitted, activeProfile, saveAttempt, matchedCount, lockedCount, secondsLeft, focusNotes, lockedAnswers]);

  const currentPreferences: UDLPreferences = { theme, fontMode, textSize, extraSpacing, soundEnabled, scenarioVisuals, readAloudEnabled, speechEnabled };

  const badgeTitle = useMemo(() => {
    if (matchedCount >= 9) return "Block Blast Grandmaster";
    if (matchedCount >= 7) return "Tetromino Builder";
    if (matchedCount >= 5) return "Grid Explorer";
    return "Block Finisher";
  }, [matchedCount]);

  const bgStyle: React.CSSProperties =
    theme === "neutral"
      ? { backgroundColor: "#f5f5f3" }
      : theme === "arcade"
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
    theme === "neutral"
      ? "bg-white/95 border-stone-300 text-stone-900"
      : theme === "arcade"
        ? "bg-slate-900/90 border-slate-700/90 text-slate-100"
        : theme === "calm"
          ? "bg-white/95 border-stone-300 text-stone-900"
          : "bg-white/95 border-indigo-200 text-slate-900";

  const fontClass = `${fontMode === "serif" ? "font-serif" : "font-sans"} ${fontMode === "dyslexia" || extraSpacing ? "tracking-wider leading-loose" : "leading-snug"}`;

  const sizeClass = textSize === "xlarge" ? "text-lg" : textSize === "large" ? "text-base" : "text-sm";

  const activeFilledBlock = lockedBlockText ?? autoFlyingBlock;
  const isWholeBlock = Boolean(activeFilledBlock);

  return (
    <div
      style={bgStyle}
      className={`min-h-screen select-none transition-all ${theme === "arcade" ? "text-slate-100" : "text-stone-900"} ${fontClass} ${sizeClass}`}
    >
      <header className={`top-0 z-30 border-b px-3 py-2 backdrop-blur sm:sticky ${panelClass}`}>
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid shrink-0 grid-cols-2 gap-0.5 rounded border border-stone-500 bg-stone-800 p-1" aria-hidden="true"><span className="h-2.5 w-2.5 rounded-[2px] bg-stone-300" /><span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-400" /><span className="h-2.5 w-2.5 rounded-[2px] bg-stone-400" /><span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-600" /></div>
              <div className="min-w-0"><h1 className="font-editorial text-2xl tracking-[0.16em]">THEKPER</h1><p className="max-w-xl text-[10px] leading-tight opacity-75 sm:text-xs">The keeper of learning where learners can show their knowledge in their own way.</p></div>
            </div>
            {activeProfile && <div className="hidden items-center gap-2 sm:flex"><LearnerAvatar avatar={activeProfile.avatar} name={activeProfile.name} size="small" /><span className="max-w-32 truncate text-xs font-bold">{activeProfile.name}</span></div>}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
            {hasStarted && !isSubmitted && readAloudEnabled && <button type="button" onClick={handleReadAloud} className="rounded-lg bg-sky-500 px-2.5 py-1 font-bold text-slate-950 hover:bg-sky-400">{isSpeaking ? "Stop Voice" : "Read Aloud"}</button>}
            {hasStarted && !isSubmitted && speechEnabled && <button type="button" onClick={handleVoiceAnswer} disabled={isLocked || Boolean(autoFlyingBlock)} className={`rounded-lg px-2.5 py-1 font-bold ${isListening ? "bg-rose-500 text-white" : "bg-fuchsia-500 text-white hover:bg-fuchsia-400 disabled:opacity-40"}`}>{isListening ? "Listening..." : "Speak Answer"}</button>}
            <button type="button" onClick={() => updatePreferences({ soundEnabled: !soundEnabled })} className={`rounded-lg border px-2.5 py-1 font-semibold ${panelClass}`}>SFX: {soundEnabled ? "On" : "Off"}</button>
            <select aria-label="Font style" value={fontMode} onChange={(event) => updatePreferences({ fontMode: event.target.value as FontMode })} className={`rounded-lg border px-2 py-1 text-xs font-semibold ${theme === "arcade" ? "border-slate-500/40 bg-slate-800 text-white" : "border-stone-400 bg-white text-stone-900"}`}><option value="sans">Sans Font</option><option value="dyslexia">Dyslexia Font</option><option value="serif">Serif Font</option></select>
            <select aria-label="Color theme" value={theme} onChange={(event) => updatePreferences({ theme: event.target.value as ThemeMode })} className={`rounded-lg border px-2 py-1 text-xs font-semibold ${theme === "arcade" ? "border-slate-500/40 bg-slate-800 text-white" : "border-stone-400 bg-white text-stone-900"}`}><option value="neutral">THEKPER Neutral</option><option value="arcade">Tetris Neon</option><option value="calm">Warm Blocks</option><option value="light">Soft Grid</option></select>
            <button type="button" onClick={() => updatePreferences({ textSize: textSize === "normal" ? "large" : textSize === "large" ? "xlarge" : "normal" })} className={`rounded-lg border px-2.5 py-1 font-semibold ${panelClass}`}>Size: {textSize === "normal" ? "1x" : textSize === "large" ? "1.2x" : "1.4x"}</button>
            <div aria-live="polite" className={`ml-auto rounded-lg border px-3 py-1 font-mono text-xs font-bold sm:text-sm ${secondsLeft <= 120 && hasStarted ? "border-rose-400 bg-rose-500 text-white" : theme === "arcade" ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-300" : "border-stone-400 bg-stone-100 text-stone-800"}`}>{formattedTimer}</div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-3">
        {!hasStarted ? (
          <ThekperHome profiles={profiles} activeProfile={activeProfile} isLoaded={isLoaded} storageAvailable={storageAvailable} onCreateProfile={createProfile} onSignIn={signIn} onSignOut={signOut} onAvatarChange={changeAvatar} onPreferencesChange={updatePreferences} onStart={handleStartQuiz} />
        ) : isSubmitted ? (
          <QuizResults studentName={studentName} matchedCount={matchedCount} lockedCount={lockedCount} timeUsedLabel={timeUsedLabel} focusNotes={focusNotes} badgeTitle={badgeTitle} answers={lockedAnswers} panelClass={panelClass} onFeedback={saveFeedback} onHome={handleReturnHome} />
        ) : (
          <div className="space-y-2.5">
            <div className={`rounded-xl border px-3 py-2 ${panelClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  <strong>Rules:</strong> Drag an uncolored block into the <strong>[MISSING BLOCK]</strong>—or click <strong>Speak Answer</strong>—to make the
                  block whole and lock it. No undo or going back.
                </span>
                {spokenTranscript && <span className="rounded bg-fuchsia-500/20 px-2 py-0.5 font-semibold text-fuchsia-500">{spokenTranscript}</span>}
                {focusMessage && <span aria-live="polite" className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-600">{focusMessage}</span>}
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
                  {scenarioVisuals && <ScenarioVisual questionNumber={currentQuestion.qNumber} title={currentQuestion.situationTitle} />}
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
