import { describe, expect, it } from "vitest";
import {
  DEFAULT_PREFERENCES,
  createLearnerProfile,
  recordAttempt,
  recordFeedback,
  updatePreferences,
  type QuizAttempt,
} from "@/lib/learner-profiles";

const NOW = "2026-12-11T08:00:00.000Z";

function attempt(id = "attempt-1"): QuizAttempt {
  return { id, completedAt: NOW, score: 8, total: 10, answered: 10, timeUsedSeconds: 125, focusNotes: 2, answers: { 1: "People's Organizations" } };
}

describe("THEKPER learner records", () => {
  it("starts with the neutral theme, sound effects off, and accessibility tools available", () => {
    expect(DEFAULT_PREFERENCES.theme).toBe("neutral");
    expect(DEFAULT_PREFERENCES.soundEnabled).toBe(false);
    expect(DEFAULT_PREFERENCES.readAloudEnabled).toBe(true);
    expect(DEFAULT_PREFERENCES.speechEnabled).toBe(true);
    expect(DEFAULT_PREFERENCES.scenarioVisuals).toBe(true);
  });

  it("creates a learner with profile-creation and sign-in activities", () => {
    const profile = createLearnerProfile("  Lani Tortosa  ", "🦉", NOW);
    expect(profile.name).toBe("Lani Tortosa");
    expect(profile.activity.map((entry) => entry.type)).toEqual(["profile-created", "sign-in"]);
  });

  it("saves an attempt with its exact score and adds a chronological completion entry", () => {
    const profile = createLearnerProfile("Lani", "🦉", NOW);
    const saved = recordAttempt(profile, attempt());
    expect(saved.attempts[0]?.score).toBe(8);
    expect(saved.attempts[0]?.focusNotes).toBe(2);
    expect(saved.activity.at(-1)?.type).toBe("exam-completed");
    expect(saved.activity.at(-1)?.detail).toContain("8/10 matched");
  });

  it("does not count the same completed attempt twice", () => {
    const profile = createLearnerProfile("Lani", "🦉", NOW);
    const once = recordAttempt(profile, attempt());
    const twice = recordAttempt(once, attempt());
    expect(twice.attempts).toHaveLength(1);
    expect(twice.activity).toHaveLength(once.activity.length);
  });

  it("saves respondent feedback and records it in the activity log", () => {
    const profile = createLearnerProfile("Lani", "🦉", NOW);
    const saved = recordFeedback(profile, { id: "feedback-1", createdAt: NOW, rating: 5, comments: "The explanations helped.", suggestions: "Keep the visual summaries." });
    expect(saved.feedback[0]?.rating).toBe(5);
    expect(saved.feedback[0]?.suggestions).toBe("Keep the visual summaries.");
    expect(saved.activity.at(-1)?.type).toBe("feedback");
  });

  it("records only actual UDL preference changes", () => {
    const profile = createLearnerProfile("Lani", "🦉", NOW);
    const unchanged = updatePreferences(profile, { soundEnabled: false }, NOW);
    expect(unchanged.activity).toHaveLength(profile.activity.length);
    const changed = updatePreferences(profile, { soundEnabled: true, extraSpacing: true }, NOW);
    expect(changed.preferences.soundEnabled).toBe(true);
    expect(changed.preferences.extraSpacing).toBe(true);
    expect(changed.activity.at(-1)?.detail).toBe("Updated soundEnabled, extraSpacing.");
  });
});
