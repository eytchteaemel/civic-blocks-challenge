import { LogOut } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AvatarSelection, LearnerProfile } from "./types";
import { Avatar } from "./Avatar";
import { AvatarPicker } from "./AvatarPicker";
import { ActivityLog } from "./ActivityLog";

interface ProfileDialogProps {
  profile: LearnerProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAvatarChange: (selection: AvatarSelection, label: string) => void;
  onSignOut: () => void;
}

export function ProfileDialog({ profile, open, onOpenChange, onAvatarChange, onSignOut }: ProfileDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-[1.75rem] border-border bg-card p-5 shadow-paper sm:p-8">
        <DialogHeader className="border-b border-border pb-6 pr-8">
          <div className="flex items-center gap-4">
            <Avatar selection={profile.avatar} size="lg" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Learner profile</p>
              <DialogTitle className="mt-2 truncate font-serif text-3xl font-normal tracking-tight">{profile.name}</DialogTitle>
              <DialogDescription className="mt-1 text-xs">
                Learning here since {new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date(profile.createdAt))}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
          <section aria-labelledby="avatar-title">
            <h3 id="avatar-title" className="font-serif text-2xl">Your avatar</h3>
            <p className="mb-4 mt-1 text-xs leading-5 text-muted-foreground">Pick an illustration or add a photo. Changes appear on the home screen immediately.</p>
            <AvatarPicker value={profile.avatar} onChange={onAvatarChange} />
            <button
              type="button"
              onClick={onSignOut}
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <LogOut className="size-3.5" /> Switch learner or sign out
            </button>
          </section>
          <ActivityLog activities={profile.activities} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
