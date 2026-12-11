import { Building2, Fish, TreePine, Users, Waves } from "lucide-react";

export function ScenarioVisual({ questionNumber, title }: { questionNumber: number; title: string }) {
  const isRiver = questionNumber >= 6 && questionNumber <= 8;
  const isYouth = questionNumber >= 9;
  const isContrast = questionNumber >= 4 && questionNumber <= 5;
  const PrimaryIcon = isRiver ? Waves : isYouth ? TreePine : isContrast ? Fish : Building2;
  const label = isRiver ? "Community river restoration" : isYouth ? "Youth climate action" : isContrast ? "Rural and urban communities" : "Community and urban change";
  return (
    <figure className="mt-3 rounded-xl border border-current/15 bg-white/60 p-3 text-slate-800" aria-label={`Scenario visual: ${label}`}>
      <div className="flex items-center justify-center gap-5 py-2" aria-hidden="true">
        <PrimaryIcon className="h-10 w-10 stroke-[1.5]" />
        <div className="h-8 w-px bg-current/20" />
        <Users className="h-10 w-10 stroke-[1.5]" />
        {isContrast && <><div className="h-8 w-px bg-current/20" /><Building2 className="h-10 w-10 stroke-[1.5]" /></>}
      </div>
      <figcaption className="text-center text-xs font-semibold"><span className="sr-only">{title}: </span>{label} — a simple visual summary, not an answer clue.</figcaption>
    </figure>
  );
}
