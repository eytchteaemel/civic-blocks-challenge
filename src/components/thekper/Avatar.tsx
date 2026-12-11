import { BookOpen, Compass, Feather, Leaf, Moon, Sun, UserRound } from "lucide-react";
import { AVATAR_PRESETS } from "./data";
import type { AvatarSelection } from "./types";
import { cn } from "@/lib/utils";

const ICONS = { book: BookOpen, compass: Compass, feather: Feather, leaf: Leaf, moon: Moon, sun: Sun };

const AVATAR_STYLES: Record<string, string> = {
  sage: "bg-avatar-sage text-avatar-sage-foreground",
  clay: "bg-avatar-clay text-avatar-clay-foreground",
  sky: "bg-avatar-sky text-avatar-sky-foreground",
  ochre: "bg-avatar-ochre text-avatar-ochre-foreground",
  plum: "bg-avatar-plum text-avatar-plum-foreground",
  slate: "bg-avatar-slate text-avatar-slate-foreground",
};

const SIZES = {
  sm: "size-9 rounded-xl [&_svg]:size-4",
  md: "size-12 rounded-2xl [&_svg]:size-5",
  lg: "size-20 rounded-3xl [&_svg]:size-8",
  xl: "size-28 rounded-[2rem] [&_svg]:size-11",
};

interface AvatarProps {
  selection?: AvatarSelection;
  size?: keyof typeof SIZES;
  className?: string;
}

export function Avatar({ selection, size = "md", className }: AvatarProps) {
  const preset = selection?.kind === "preset"
    ? AVATAR_PRESETS.find((item) => item.id === selection.presetId) ?? AVATAR_PRESETS[0]
    : undefined;
  const Icon = preset ? ICONS[preset.symbol] : UserRound;

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-foreground/10",
        SIZES[size],
        preset ? AVATAR_STYLES[preset.id] : "bg-secondary text-secondary-foreground",
        className,
      )}
      aria-hidden="true"
    >
      {selection?.kind === "upload" ? (
        <img src={selection.dataUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <Icon strokeWidth={1.5} />
      )}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-foreground/5" />
    </span>
  );
}
