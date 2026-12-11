interface LearnerAvatarProps {
  avatar: string;
  name: string;
  size?: "small" | "large";
}

export function LearnerAvatar({ avatar, name, size = "large" }: LearnerAvatarProps) {
  const classes = size === "small" ? "h-9 w-9 rounded-lg text-xl" : "h-20 w-20 rounded-2xl text-4xl";
  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden border border-stone-300 bg-stone-100 ${classes}`} aria-label={`${name}'s profile picture`}>
      {avatar.startsWith("data:image/") ? <img src={avatar} alt={`${name}'s uploaded profile`} className="h-full w-full object-cover" /> : <span aria-hidden="true">{avatar}</span>}
    </div>
  );
}
