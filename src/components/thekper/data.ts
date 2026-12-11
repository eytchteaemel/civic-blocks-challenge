import type { AvatarPreset, LearnerPreferences, PreferenceKey } from "./types";

export const AVATAR_PRESETS: readonly AvatarPreset[] = [
  { id: "sage", name: "Sage", description: "A quiet green leaf", symbol: "leaf" },
  { id: "clay", name: "Clay", description: "A warm open book", symbol: "book" },
  { id: "sky", name: "Sky", description: "A bright blue compass", symbol: "compass" },
  { id: "ochre", name: "Ochre", description: "A golden ray of sun", symbol: "sun" },
  { id: "plum", name: "Plum", description: "A thoughtful crescent", symbol: "moon" },
  { id: "slate", name: "Slate", description: "A light grey feather", symbol: "feather" },
];

export const DEFAULT_PREFERENCES: LearnerPreferences = {
  scenarioVisuals: true,
  readAloud: false,
  soundEffects: false,
  dyslexiaSpacing: false,
};

export const FEATURES: readonly {
  key: PreferenceKey;
  title: string;
  description: string;
}[] = [
  {
    key: "scenarioVisuals",
    title: "Scenario Visuals",
    description: "Show a calm visual cue alongside learning scenarios.",
  },
  {
    key: "readAloud",
    title: "Read Aloud",
    description: "Make spoken narration controls available in activities.",
  },
  {
    key: "soundEffects",
    title: "Game Sound Effects",
    description: "Play optional sounds for game-like interactions. Off by default.",
  },
  {
    key: "dyslexiaSpacing",
    title: "Dyslexia-Friendly Spacing",
    description: "Add more space between letters, words, and lines.",
  },
];

export const GETTING_STARTED = [
  {
    number: "01",
    title: "Make it yours",
    text: "Create a learner profile, choose an avatar, and set the supports that feel right.",
  },
  {
    number: "02",
    title: "Learn your way",
    text: "Begin an activity when you are ready. Your choices stay saved on this device.",
  },
  {
    number: "03",
    title: "Notice your journey",
    text: "Visit your profile to see sign-ins, changes, sessions, focus notes, and feedback.",
  },
];
