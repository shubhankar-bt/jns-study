import { cn } from "@/lib/utils";

export function Brand({ compact = false, inverse = false }: { compact?: boolean; inverse?: boolean }) {
  return (
    <a href="#top" className="group inline-flex items-center gap-2.5" aria-label="JNS Study home">
      <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary text-primary-foreground shadow-brand">
        <svg viewBox="0 0 32 32" className="size-6" aria-hidden="true">
          <path d="M5 8.5c4.2-.6 7.7.4 11 3v13c-3.2-2.6-6.8-3.5-11-2.9V8.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M27 8.5c-4.2-.6-7.7.4-11 3v13c3.2-2.6 6.8-3.5 11-2.9V8.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="m18.3 14.2 4.6 2.8-4.6 2.8v-5.6Z" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span className={cn("text-[1.05rem] font-extrabold tracking-normal", inverse ? "text-primary-foreground" : "text-foreground")}>
          JNS <span className={inverse ? "text-cyan-light" : "text-primary"}>STUDY</span>
        </span>
      )}
    </a>
  );
}
