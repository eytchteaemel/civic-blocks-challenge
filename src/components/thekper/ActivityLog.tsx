import {
  CheckCircle2,
  Eye,
  History,
  Image,
  LogIn,
  MessageSquareText,
  Play,
  SlidersHorizontal,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ActivityEntry, ActivityType } from "./types";

const ACTIVITY_ICONS: Record<ActivityType, LucideIcon> = {
  profile_created: UserRound,
  sign_in: LogIn,
  avatar_updated: Image,
  preference_updated: SlidersHorizontal,
  exam_started: Play,
  focus_note: Eye,
  exam_completed: CheckCircle2,
  feedback: MessageSquareText,
};

export function ActivityLog({ activities }: { activities: ActivityEntry[] }) {
  const ordered = [...activities].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return (
    <section aria-labelledby="activity-title" className="flex min-h-0 flex-col">
      <div className="flex items-end justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Your learning trail</p>
          <h3 id="activity-title" className="mt-2 font-serif text-2xl">Activity log</h3>
        </div>
        <span className="text-[11px] text-muted-foreground">Newest first</span>
      </div>

      {ordered.length === 0 ? (
        <div className="grid flex-1 place-items-center py-12 text-center">
          <div>
            <History className="mx-auto size-6 text-muted-foreground" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium">Your activity will appear here.</p>
          </div>
        </div>
      ) : (
        <ol className="mt-1 max-h-[25rem] overflow-y-auto pr-2">
          {ordered.map((entry) => {
            const Icon = ACTIVITY_ICONS[entry.type];
            return (
              <li key={entry.id} className="relative flex gap-3 border-b border-border/70 py-4 last:border-0">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
                  <Icon className="size-3.5" strokeWidth={1.6} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h4 className="text-xs font-semibold text-foreground">{entry.title}</h4>
                    <time dateTime={entry.timestamp} className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
                      {formatActivityTime(entry.timestamp)}
                    </time>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-muted-foreground">{entry.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function formatActivityTime(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "Time unavailable";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
