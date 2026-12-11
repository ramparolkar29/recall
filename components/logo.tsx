import Link from "next/link";
import { BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  className,
  onGradient = false,
}: {
  href?: string;
  className?: string;
  onGradient?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60",
        className,
      )}
    >
      <span
        className={cn(
          "grid size-9 place-items-center rounded-xl text-white transition-transform duration-300 group-hover:scale-105",
          onGradient
            ? "border border-white/30 bg-white/20"
            : "bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/20",
        )}
      >
        <BrainCircuit className="size-5" strokeWidth={2.2} />
      </span>
      <span
        className={cn(
          "text-[17px] font-semibold tracking-tight",
          onGradient ? "text-white" : "text-slate-900",
        )}
      >
        Recall
      </span>
    </Link>
  );
}