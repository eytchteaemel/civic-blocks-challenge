import { AudioLines, Image, Space, Volume2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { FEATURES } from "./data";
import type { LearnerPreferences, PreferenceKey } from "./types";

const FEATURE_ICONS = { scenarioVisuals: Image, readAloud: Volume2, soundEffects: AudioLines, dyslexiaSpacing: Space };

interface FeatureTogglesProps {
  preferences: LearnerPreferences;
  onChange: (key: PreferenceKey, value: boolean, label: string) => void;
}

export function FeatureToggles({ preferences, onChange }: FeatureTogglesProps) {
  return (
    <section className="rounded-[1.75rem] border border-border bg-card p-6 shadow-paper sm:p-7" aria-labelledby="preferences-title">
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">Your learning setup</p>
      <h2 id="preferences-title" className="mt-3 font-serif text-3xl tracking-tight">Make room for your way.</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Switch supports on or off at any time. Every change is saved automatically.</p>
      <div className="mt-5 divide-y divide-border">
        {FEATURES.map((feature) => {
          const Icon = FEATURE_ICONS[feature.key];
          return (
            <div key={feature.key} className="flex items-center gap-4 py-4 first:pt-2 last:pb-0">
              <span className="hidden size-9 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground sm:grid">
                <Icon className="size-4" strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1">
                <label htmlFor={`feature-${feature.key}`} className="cursor-pointer text-sm font-semibold">{feature.title}</label>
                <p id={`feature-${feature.key}-description`} className="mt-1 text-xs leading-5 text-muted-foreground">{feature.description}</p>
              </div>
              <Switch
                id={`feature-${feature.key}`}
                checked={preferences[feature.key]}
                onCheckedChange={(value) => onChange(feature.key, value, feature.title)}
                aria-describedby={`feature-${feature.key}-description`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
