export type PreferenceKey =
  | "scenarioVisuals"
  | "readAloud"
  | "soundEffects"
  | "dyslexiaSpacing";

export type LearnerPreferences = Record<PreferenceKey, boolean>;

export type AvatarSelection =
  | { kind: "preset"; presetId: string }
  | { kind: "upload"; dataUrl: string };

export type ActivityType =
  | "profile_created"
  | "sign_in"
  | "avatar_updated"
  | "preference_updated"
  | "exam_started"
  | "focus_note"
  | "exam_completed"
  | "feedback";

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  timestamp: string;
  title: string;
  detail: string;
}

export interface LearnerProfile {
  id: string;
  name: string;
  avatar: AvatarSelection;
  preferences: LearnerPreferences;
  activities: ActivityEntry[];
  createdAt: string;
}

export interface ThekperState {
  profiles: LearnerProfile[];
  activeProfileId: string | null;
}

export interface AvatarPreset {
  id: string;
  name: string;
  description: string;
  symbol: "book" | "compass" | "feather" | "leaf" | "moon" | "sun";
}
