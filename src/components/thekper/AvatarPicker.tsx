import { useState } from "react";
import { Check, ImagePlus, LoaderCircle } from "lucide-react";
import { AVATAR_PRESETS } from "./data";
import { resizeProfilePhoto } from "./learner-store";
import type { AvatarSelection } from "./types";
import { Avatar } from "./Avatar";
import { cn } from "@/lib/utils";

interface AvatarPickerProps {
  value: AvatarSelection;
  onChange: (selection: AvatarSelection, label: string) => void;
  compact?: boolean;
}

export function AvatarPicker({ value, onChange, compact = false }: AvatarPickerProps) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setIsPreparing(true);
    try {
      const dataUrl = await resizeProfilePhoto(file);
      onChange({ kind: "upload", dataUrl }, "Added a custom profile photo.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The photo could not be added.");
    } finally {
      setIsPreparing(false);
    }
  }

  return (
    <div>
      <div className={cn("grid grid-cols-3 gap-2", compact && "grid-cols-6")}>
        {AVATAR_PRESETS.map((preset) => {
          const selected = value.kind === "preset" && value.presetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-label={`${preset.name} avatar: ${preset.description}`}
              aria-pressed={selected}
              title={preset.description}
              disabled={isPreparing}
              onClick={() => {
                setError("");
                onChange({ kind: "preset", presetId: preset.id }, `Chose the ${preset.name} avatar.`);
              }}
              className={cn(
                "group relative flex flex-col items-center gap-2 rounded-2xl border p-2.5 transition-colors",
                "hover:border-foreground/30 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-foreground/35 bg-accent" : "border-border bg-card",
                compact && "p-1.5",
              )}
            >
              <Avatar selection={{ kind: "preset", presetId: preset.id }} size={compact ? "sm" : "md"} />
              {!compact && <span className="text-[11px] font-medium text-muted-foreground">{preset.name}</span>}
              {selected && (
                <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <label
        className={cn(
          "mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-input px-3 py-2.5 text-xs font-semibold text-muted-foreground transition-colors",
          "hover:border-foreground/30 hover:bg-accent hover:text-foreground focus-within:ring-2 focus-within:ring-ring",
          isPreparing && "pointer-events-none opacity-60",
        )}
      >
        {isPreparing ? <LoaderCircle className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
        {isPreparing ? "Preparing photo…" : value.kind === "upload" ? "Replace profile photo" : "Upload a profile photo"}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={isPreparing}
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">JPG, PNG, or WEBP up to 5 MB. Your photo stays on this device.</p>
      {error && <p role="alert" className="mt-2 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
