import { useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole, Plus, UserRound } from "lucide-react";
import { AVATAR_PRESETS } from "./data";
import type { AvatarSelection, LearnerProfile } from "./types";
import { Avatar } from "./Avatar";
import { AvatarPicker } from "./AvatarPicker";

interface ProfileSetupProps {
  profiles: LearnerProfile[];
  onSignIn: (profileId: string) => void;
  onCreate: (name: string, avatar: AvatarSelection) => void;
}

export function ProfileSetup({ profiles, onSignIn, onCreate }: ProfileSetupProps) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<AvatarSelection>({ kind: "preset", presetId: AVATAR_PRESETS[0]!.id });
  const [showCreator, setShowCreator] = useState(profiles.length === 0);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    onCreate(name, avatar);
    setName("");
  }

  return (
    <section className="rounded-[1.75rem] border border-border bg-card p-6 shadow-paper sm:p-7" aria-labelledby="profile-setup-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">Your learner space</p>
          <h2 id="profile-setup-title" className="mt-3 font-serif text-3xl tracking-tight text-card-foreground">
            {profiles.length ? "Welcome back." : "Begin with a profile."}
          </h2>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-secondary text-secondary-foreground">
          <UserRound className="size-4" strokeWidth={1.5} />
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {profiles.length
          ? "Choose your profile to continue, or make a new one for another learner on this device."
          : "A name and an avatar are all you need. Your learning choices and activity stay together."}
      </p>

      {profiles.length > 0 && (
        <div className="mt-6 space-y-2">
          {profiles.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onClick={() => onSignIn(profile.id)}
              className="group flex w-full items-center gap-3 rounded-2xl border border-border bg-background/60 p-3 text-left transition-colors hover:border-foreground/25 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Avatar selection={profile.avatar} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{profile.name}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">Continue to your learner space</span>
              </span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </button>
          ))}
        </div>
      )}

      {profiles.length > 0 && !showCreator ? (
        <button
          type="button"
          onClick={() => setShowCreator(true)}
          className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        >
          <Plus className="size-3.5" /> Create another learner profile
        </button>
      ) : (
        <form onSubmit={handleSubmit} className={cnProfileForm(profiles.length > 0)}>
          {profiles.length > 0 && <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">New learner profile</p>}
          <label htmlFor="learner-name" className="text-xs font-semibold text-foreground">Learner name</label>
          <input
            id="learner-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={60}
            autoComplete="name"
            placeholder="How should we call you?"
            className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-foreground/35 focus:ring-2 focus:ring-ring/20"
          />
          <fieldset className="mt-5">
            <legend className="mb-3 text-xs font-semibold text-foreground">Choose your avatar</legend>
            <AvatarPicker value={avatar} onChange={(selection) => setAvatar(selection)} compact />
          </fieldset>
          <button
            type="submit"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Create profile & enter <ArrowRight className="size-4" />
          </button>
        </form>
      )}

      <div className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-[11px] leading-5 text-muted-foreground">
        <LockKeyhole className="mt-0.5 size-3.5 shrink-0" />
        <p>No password is needed for this local foundation. Profiles are visible to anyone using this browser.</p>
      </div>
    </section>
  );
}

function cnProfileForm(hasProfiles: boolean) {
  return hasProfiles ? "mt-6 border-t border-border pt-6" : "mt-6";
}
