import { useCallback, useEffect, useState } from "react";
import { ArrowRight, BookOpen, History, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { GETTING_STARTED } from "./data";
import {
  appendActivity,
  createActivity,
  createLearnerProfile,
  EMPTY_STATE,
  loadThekperState,
  recordSignIn,
  saveThekperState,
  updateAvatar,
  updatePreference,
} from "./learner-store";
import type {
  ActivityEntry,
  AvatarSelection,
  LearnerProfile,
  PreferenceKey,
  ThekperState,
} from "./types";
import { Avatar } from "./Avatar";
import { ProfileSetup } from "./ProfileSetup";
import { ProfileDialog } from "./ProfileDialog";
import { FeatureToggles } from "./FeatureToggles";
import { FeedbackCard, PracticeCard } from "./LearningCards";
import { cn } from "@/lib/utils";

const SLOGAN = "The keeper of learning where learners can show their knowledge in their own way";

export function ThekperApp() {
  const [state, setState] = useState<ThekperState>(EMPTY_STATE);
  const [isReady, setIsReady] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const activeProfile = state.profiles.find((profile) => profile.id === state.activeProfileId) ?? null;

  useEffect(() => {
    setState(loadThekperState(window.localStorage));
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    if (!saveThekperState(window.localStorage, state)) {
      toast.error("This browser could not save your latest change. Check available storage.");
    }
  }, [isReady, state]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const recordActivity = useCallback((entry: ActivityEntry) => {
    setState((current) => {
      if (!current.activeProfileId) return current;
      return {
        ...current,
        profiles: current.profiles.map((profile) =>
          profile.id === current.activeProfileId ? appendActivity(profile, entry) : profile,
        ),
      };
    });
  }, []);

  useEffect(() => {
    if (!sessionActive || !state.activeProfileId) return;
    let away = false;

    const recordDeparture = (detail: string) => {
      if (away) return;
      away = true;
      recordActivity(createActivity("focus_note", "Focus note", detail));
    };
    const recordReturn = (detail: string) => {
      if (!away) return;
      away = false;
      recordActivity(createActivity("focus_note", "Focus note", detail));
    };
    const onVisibilityChange = () => {
      if (document.hidden) recordDeparture("The tab was hidden during a practice session.");
      else recordReturn("The learner returned to the practice tab.");
    };
    const onBlur = () => recordDeparture("The practice window lost focus.");
    const onFocus = () => {
      if (!document.hidden) recordReturn("The practice window regained focus.");
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [recordActivity, sessionActive, state.activeProfileId]);

  function handleSignIn(profileId: string) {
    setSessionActive(false);
    setState((current) => ({
      profiles: current.profiles.map((profile) => profile.id === profileId ? recordSignIn(profile) : profile),
      activeProfileId: profileId,
    }));
    const learner = state.profiles.find((profile) => profile.id === profileId);
    if (learner) toast.success(`Welcome back, ${learner.name}.`);
  }

  function handleCreate(name: string, avatar: AvatarSelection) {
    const profile = recordSignIn(createLearnerProfile(name, avatar));
    setSessionActive(false);
    setState((current) => ({
      profiles: [...current.profiles, profile],
      activeProfileId: profile.id,
    }));
    toast.success(`Your learner space is ready, ${profile.name}.`);
  }

  function handleAvatarChange(selection: AvatarSelection, label: string) {
    if (!activeProfile) return;
    setState((current) => ({
      ...current,
      profiles: current.profiles.map((profile) =>
        profile.id === activeProfile.id ? updateAvatar(profile, selection, label) : profile,
      ),
    }));
    toast.success("Your avatar has been updated.");
  }

  function handlePreferenceChange(key: PreferenceKey, value: boolean, label: string) {
    if (!activeProfile) return;
    setState((current) => ({
      ...current,
      profiles: current.profiles.map((profile) =>
        profile.id === activeProfile.id ? updatePreference(profile, key, value, label) : profile,
      ),
    }));
  }

  function handleStartSession() {
    setSessionActive(true);
    recordActivity(createActivity(
      "exam_started",
      "Practice session started",
      "Started a foundation practice session. No exam questions were included.",
    ));
    toast.success("Practice session started. Focus notes will be recorded.");
  }

  function handleCompleteSession() {
    setSessionActive(false);
    recordActivity(createActivity(
      "exam_completed",
      "Practice session completed",
      "Completed a foundation practice session. No score was recorded.",
    ));
    toast.success("Session complete. Your activity log has been updated.");
  }

  function handleFeedback(message: string) {
    recordActivity(createActivity("feedback", "Learner feedback", message));
    toast.success("Thank you. Your note is saved in your activity log.");
  }

  function handleSignOut() {
    if (sessionActive) {
      recordActivity(createActivity(
        "exam_completed",
        "Practice session completed",
        "Session ended when the learner signed out. No score was recorded.",
      ));
    }
    setSessionActive(false);
    setProfileOpen(false);
    setState((current) => ({ ...current, activeProfileId: null }));
  }

  function handleReadAloud() {
    if (!("speechSynthesis" in window)) {
      toast.error("Read Aloud is not supported in this browser.");
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(
      `${SLOGAN}. Create your profile. Choose your learning supports. Begin when you are ready, and revisit your journey in your activity log.`,
    );
    utterance.rate = activeProfile?.preferences.dyslexiaSpacing ? 0.9 : 1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  const spacingEnabled = activeProfile?.preferences.dyslexiaSpacing ?? false;

  return (
    <div className={cn("min-h-screen bg-background text-foreground", spacingEnabled && "dyslexia-spacing")}>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
          <a href="#main-content" className="group flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="THEKPER home">
            <span className="grid size-9 place-items-center rounded-full border border-foreground/25 font-serif text-lg italic">K</span>
            <span>
              <span className="block font-serif text-[1.45rem] font-medium leading-none tracking-[0.08em]">THEKPER</span>
              <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.25em] text-muted-foreground">Pronounced “The Kper”</span>
            </span>
          </a>

          {activeProfile ? (
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="group flex items-center gap-3 rounded-full border border-border bg-card py-1.5 pl-1.5 pr-3 text-left shadow-paper transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-4"
              aria-label={`Open ${activeProfile.name}'s learner profile and activity log`}
            >
              <Avatar selection={activeProfile.avatar} size="sm" />
              <span className="hidden sm:block">
                <span className="block max-w-32 truncate text-xs font-semibold">{activeProfile.name}</span>
                <span className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground"><History className="size-2.5" /> Profile & activity</span>
              </span>
              <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </button>
          ) : (
            <span className="hidden items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground sm:flex">
              <BookOpen className="size-3.5" /> A learner-owned space
            </span>
          )}
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <section className="grid items-center gap-10 border-b border-border py-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-20" aria-labelledby="thekper-slogan">
          <div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              <span className="h-px w-8 bg-foreground/40" /> Learning, kept personal
            </div>
            <h1 id="thekper-slogan" className="mt-7 max-w-3xl font-serif text-[2.85rem] font-normal leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]">
              The keeper of learning where learners can show their knowledge in their <em className="font-normal">own way</em>
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
              A calm, flexible space to begin, reflect, and be recognised for what you know—without giving up the way you learn best.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11px] font-medium text-muted-foreground">
              <span>Your profile</span><span className="size-1 rounded-full bg-border" />
              <span>Your preferences</span><span className="size-1 rounded-full bg-border" />
              <span>Your learning trail</span>
            </div>
          </div>

          {!isReady ? (
            <div className="h-[30rem] animate-pulse rounded-[1.75rem] border border-border bg-card" aria-label="Loading learner profiles" />
          ) : activeProfile ? (
            <LearnerOverview profile={activeProfile} onOpenProfile={() => setProfileOpen(true)} />
          ) : (
            <ProfileSetup profiles={state.profiles} onSignIn={handleSignIn} onCreate={handleCreate} />
          )}
        </section>

        {isReady && activeProfile && (
          <>
            <section className="grid gap-6 border-b border-border py-10 sm:py-12 lg:grid-cols-[1fr_1fr]" aria-label="Instructions and feature preferences">
              <div className="rounded-[1.75rem] border border-border bg-transparent p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">How THEKPER works</p>
                    <h2 className="mt-3 font-serif text-3xl tracking-tight">A simple start. A visible journey.</h2>
                  </div>
                  {activeProfile.preferences.readAloud && (
                    <button
                      type="button"
                      onClick={handleReadAloud}
                      className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-[11px] font-semibold transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {isSpeaking ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
                      {isSpeaking ? "Stop reading" : "Read introduction"}
                    </button>
                  )}
                </div>
                <ol className="mt-7 space-y-6">
                  {GETTING_STARTED.map((item) => (
                    <li key={item.number} className="grid grid-cols-[2rem_1fr] gap-3">
                      <span className="font-serif text-lg italic text-muted-foreground">{item.number}</span>
                      <div>
                        <h3 className="text-sm font-semibold">{item.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <FeatureToggles preferences={activeProfile.preferences} onChange={handlePreferenceChange} />
            </section>

            <section className="grid gap-6 py-10 sm:py-12 lg:grid-cols-[1.15fr_0.85fr]" aria-label="Practice and feedback">
              <PracticeCard
                active={sessionActive}
                showVisual={activeProfile.preferences.scenarioVisuals}
                onStart={handleStartSession}
                onComplete={handleCompleteSession}
              />
              <FeedbackCard onSubmit={handleFeedback} />
            </section>
          </>
        )}

        {isReady && !activeProfile && (
          <section className="grid gap-8 py-10 sm:grid-cols-3 sm:py-12" aria-label="How THEKPER works">
            {GETTING_STARTED.map((item) => (
              <article key={item.number} className="border-t border-foreground/20 pt-5">
                <span className="font-serif text-lg italic text-muted-foreground">{item.number}</span>
                <h2 className="mt-3 font-serif text-2xl">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </section>
        )}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground sm:px-8 lg:px-12">
          <span>THEKPER · Foundation</span>
          <span>Learning in your own way</span>
        </div>
      </footer>

      {activeProfile && (
        <ProfileDialog
          profile={activeProfile}
          open={profileOpen}
          onOpenChange={setProfileOpen}
          onAvatarChange={handleAvatarChange}
          onSignOut={handleSignOut}
        />
      )}
    </div>
  );
}

function LearnerOverview({ profile, onOpenProfile }: { profile: LearnerProfile; onOpenProfile: () => void }) {
  const completed = profile.activities.filter((entry) => entry.type === "exam_completed").length;
  const notes = profile.activities.filter((entry) => entry.type === "feedback").length;
  const supports = Object.values(profile.preferences).filter(Boolean).length;

  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card p-7 shadow-paper sm:p-8" aria-labelledby="learner-welcome">
      <div className="absolute right-0 top-0 size-32 translate-x-10 -translate-y-10 rounded-full border border-border" aria-hidden="true" />
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Your learner space</p>
      <button
        type="button"
        onClick={onOpenProfile}
        className="mt-7 flex items-center gap-4 rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Change avatar or open learner profile"
      >
        <Avatar selection={profile.avatar} size="xl" />
        <span>
          <span className="block text-xs text-muted-foreground">Welcome back,</span>
          <span id="learner-welcome" className="mt-1 block max-w-52 break-words font-serif text-3xl">{profile.name}</span>
        </span>
      </button>
      <p className="mt-6 text-sm leading-6 text-muted-foreground">Your space is ready. Choose your supports, begin a practice session, or revisit your learning trail.</p>
      <div className="mt-6 grid grid-cols-3 divide-x divide-border border-y border-border py-4 text-center">
        <div><strong className="block font-serif text-2xl font-normal">{completed}</strong><span className="mt-1 block text-[9px] uppercase tracking-wider text-muted-foreground">Sessions</span></div>
        <div><strong className="block font-serif text-2xl font-normal">{notes}</strong><span className="mt-1 block text-[9px] uppercase tracking-wider text-muted-foreground">Notes</span></div>
        <div><strong className="block font-serif text-2xl font-normal">{supports}</strong><span className="mt-1 block text-[9px] uppercase tracking-wider text-muted-foreground">Supports</span></div>
      </div>
      <button
        type="button"
        onClick={onOpenProfile}
        className="mt-6 flex w-full items-center justify-between rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        View profile & activity <ArrowRight className="size-4" />
      </button>
    </section>
  );
}
