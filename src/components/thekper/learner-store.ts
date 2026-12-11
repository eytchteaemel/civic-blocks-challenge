import { DEFAULT_PREFERENCES } from "./data";
import type {
  ActivityEntry,
  ActivityType,
  AvatarSelection,
  LearnerPreferences,
  LearnerProfile,
  PreferenceKey,
  ThekperState,
} from "./types";

export const THEKPER_STORAGE_KEY = "thekper.learner-state.v1";
export const EMPTY_STATE: ThekperState = { profiles: [], activeProfileId: null };

export function makeId(prefix: string): string {
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
  return `${prefix}-${random}`;
}

export function createActivity(
  type: ActivityType,
  title: string,
  detail: string,
  timestamp = new Date().toISOString(),
): ActivityEntry {
  return { id: makeId("activity"), type, timestamp, title, detail };
}

export function appendActivity(profile: LearnerProfile, entry: ActivityEntry): LearnerProfile {
  return { ...profile, activities: [...profile.activities, entry] };
}

export function createLearnerProfile(name: string, avatar: AvatarSelection): LearnerProfile {
  const timestamp = new Date().toISOString();
  const profile: LearnerProfile = {
    id: makeId("learner"),
    name: name.trim(),
    avatar,
    preferences: { ...DEFAULT_PREFERENCES },
    activities: [],
    createdAt: timestamp,
  };
  return appendActivity(
    profile,
    createActivity("profile_created", "Learner profile created", `Welcome to THEKPER, ${profile.name}.`, timestamp),
  );
}

export function recordSignIn(profile: LearnerProfile): LearnerProfile {
  return appendActivity(
    profile,
    createActivity("sign_in", "Signed in", `${profile.name} opened their learner space.`),
  );
}

export function updateAvatar(profile: LearnerProfile, avatar: AvatarSelection, label: string): LearnerProfile {
  return appendActivity(
    { ...profile, avatar },
    createActivity("avatar_updated", "Avatar updated", label),
  );
}

export function updatePreference(
  profile: LearnerProfile,
  key: PreferenceKey,
  value: boolean,
  label: string,
): LearnerProfile {
  const preferences: LearnerPreferences = { ...profile.preferences, [key]: value };
  return appendActivity(
    { ...profile, preferences },
    createActivity("preference_updated", "Preference updated", `${label} turned ${value ? "on" : "off"}.`),
  );
}

export function loadThekperState(storage: Storage): ThekperState {
  try {
    const raw = storage.getItem(THEKPER_STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<ThekperState>;
    if (!Array.isArray(parsed.profiles)) return EMPTY_STATE;
    const profiles = parsed.profiles.filter(isLearnerProfile);
    const activeProfileId = typeof parsed.activeProfileId === "string" &&
      profiles.some((profile) => profile.id === parsed.activeProfileId)
      ? parsed.activeProfileId
      : null;
    return { profiles, activeProfileId };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveThekperState(storage: Storage, state: ThekperState): boolean {
  try {
    storage.setItem(THEKPER_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function isLearnerProfile(value: unknown): value is LearnerProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Partial<LearnerProfile>;
  return typeof profile.id === "string" &&
    typeof profile.name === "string" &&
    typeof profile.createdAt === "string" &&
    Array.isArray(profile.activities) &&
    Boolean(profile.avatar) &&
    Boolean(profile.preferences) &&
    typeof profile.preferences === "object";
}

export async function resizeProfilePhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose a photo smaller than 5 MB.");

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("This image could not be read."));
      element.src = objectUrl;
    });
    const scale = Math.min(1, 420 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser could not prepare the photo.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/png");
    if (dataUrl.length > 1_500_000) throw new Error("Choose a smaller or simpler photo.");
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
