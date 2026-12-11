import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Circle, MessageSquareText, Play, Send, Shapes } from "lucide-react";

interface PracticeCardProps {
  active: boolean;
  showVisual: boolean;
  onStart: () => void;
  onComplete: () => void;
}

export function PracticeCard({ active, showVisual, onStart, onComplete }: PracticeCardProps) {
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border border-border bg-ink p-6 text-ink-foreground shadow-paper sm:p-7" aria-labelledby="practice-title">
      <div className="relative z-10 max-w-lg">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          <span className="size-1.5 rounded-full bg-sage" /> Learning activity
        </div>
        <h2 id="practice-title" className="mt-4 font-serif text-3xl tracking-tight sm:text-4xl">
          {active ? "Your space is in session." : "A quiet place to begin."}
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-ink-muted">
          {active
            ? "This foundation session records when you start, leave or return to the tab, and finish. Exam questions are not included yet."
            : "Try the session flow before the full exam arrives. There are no questions or scores in this foundation version."}
        </p>
        {active ? (
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex items-center gap-2 rounded-full bg-sage px-5 py-3 text-sm font-semibold text-sage-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
            >
              <Check className="size-4" /> Complete practice session
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted"><Circle className="size-2 fill-sage text-sage" /> In progress</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-sage px-5 py-3 text-sm font-semibold text-sage-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
          >
            <Play className="size-4" /> Start a practice session
          </button>
        )}
      </div>
      {showVisual && (
        <div className="pointer-events-none absolute -bottom-10 -right-8 hidden size-56 opacity-70 sm:block" aria-hidden="true">
          <div className="absolute inset-0 rounded-full border border-ink-muted/20" />
          <div className="absolute inset-7 rounded-full border border-ink-muted/20" />
          <Shapes className="absolute inset-0 m-auto size-16 text-sage" strokeWidth={0.8} />
        </div>
      )}
    </section>
  );
}

export function FeedbackCard({ onSubmit }: { onSubmit: (message: string) => void }) {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!message.trim()) return;
    onSubmit(message.trim());
    setMessage("");
  }

  return (
    <section className="rounded-[1.75rem] border border-border bg-card p-6 shadow-paper sm:p-7" aria-labelledby="feedback-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Your voice matters</p>
          <h2 id="feedback-title" className="mt-3 font-serif text-3xl tracking-tight">Leave a learning note.</h2>
        </div>
        <MessageSquareText className="size-5 text-muted-foreground" strokeWidth={1.4} />
      </div>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">What helped, or what would make this space work better for you?</p>
      <form onSubmit={handleSubmit} className="mt-5">
        <label htmlFor="learner-feedback" className="sr-only">Your feedback</label>
        <textarea
          id="learner-feedback"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          maxLength={1000}
          rows={3}
          placeholder="Write a thought in your own words…"
          className="w-full resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm leading-6 outline-none placeholder:text-muted-foreground/70 focus:border-foreground/35 focus:ring-2 focus:ring-ring/20"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-[10px] text-muted-foreground">Saved to your activity log</span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-4 py-2 text-xs font-semibold transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Save feedback <Send className="size-3.5" />
          </button>
        </div>
      </form>
      <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
        Your reflections belong to your learner profile <ArrowUpRight className="size-3" />
      </div>
    </section>
  );
}
