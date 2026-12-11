import { beforeEach, describe, expect, it } from "vitest";
import {
  appendActivity,
  createActivity,
  createLearnerProfile,
  loadThekperState,
  recordSignIn,
  saveThekperState,
  THEKPER_STORAGE_KEY,
  updatePreference,
} from "@/components/thekper/learner-store";
import { DEFAULT_PREFERENCES } from "@/components/thekper/data";

const avatar = { kind: "preset", presetId: "sage" } as const;

describe("THEKPER learner storage", () => {
  beforeEach(() => window.localStorage.clear());

  it("keeps Game Sound Effects off for a new learner", () => {
    expect(DEFAULT_PREFERENCES.soundEffects).toBe(false);
    expect(createLearnerProfile("Lani", avatar).preferences.soundEffects).toBe(false);
  });

  it("records profile creation and sign-in in chronological order", () => {
    const created = createLearnerProfile("Lani", avatar);
    const signedIn = recordSignIn(created);

    expect(signedIn.activities.map((entry) => entry.type)).toEqual(["profile_created", "sign_in"]);
    expect(Date.parse(signedIn.activities[1]!.timestamp)).toBeGreaterThanOrEqual(
      Date.parse(signedIn.activities[0]!.timestamp),
    );
  });

  it("saves and restores each learner's preference and activity history", () => {
    const profile = updatePreference(createLearnerProfile("Lani", avatar), "dyslexiaSpacing", true, "Dyslexia-Friendly Spacing");
    const state = { profiles: [profile], activeProfileId: profile.id };

    expect(saveThekperState(window.localStorage, state)).toBe(true);
    expect(loadThekperState(window.localStorage)).toEqual(state);
    expect(window.localStorage.getItem(THEKPER_STORAGE_KEY)).toContain("Dyslexia-Friendly Spacing turned on");
  });

  it("falls back safely when saved data is malformed", () => {
    window.localStorage.setItem(THEKPER_STORAGE_KEY, "not-json");
    expect(loadThekperState(window.localStorage)).toEqual({ profiles: [], activeProfileId: null });
  });

  it("appends focus and completion events without removing earlier events", () => {
    let profile = createLearnerProfile("Lani", avatar);
    profile = appendActivity(profile, createActivity("exam_started", "Practice session started", "Started."));
    profile = appendActivity(profile, createActivity("focus_note", "Focus note", "The tab was hidden."));
    profile = appendActivity(profile, createActivity("exam_completed", "Practice session completed", "Completed."));

    expect(profile.activities.map((entry) => entry.type)).toEqual([
      "profile_created",
      "exam_started",
      "focus_note",
      "exam_completed",
    ]);
  });
});
