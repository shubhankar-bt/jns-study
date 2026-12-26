import { ArrowRight, BookOpen, Check, Newspaper, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section id="top" className="hero-grid relative overflow-hidden border-b border-border">
      <div className="container-shell grid min-h-[39rem] items-center gap-14 py-16 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
        <div className="relative z-10 max-w-3xl animate-rise">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-3 py-1.5 text-xs font-bold text-primary">
            <Sparkles className="size-3.5" /> Knowledge that moves you forward
          </div>
          <h1 className="max-w-3xl text-[2.75rem] font-extrabold leading-[1.06] text-foreground sm:text-6xl lg:text-[4.35rem]">
            Master Your Future with <span className="text-primary">JNS STUDY.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
            Daily current affairs, study materials and exam-focused knowledge — curated to help you learn better and stay ahead.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild><a href="#current-affairs">Explore Current Affairs <ArrowRight /></a></Button>
            <Button size="lg" variant="outline" asChild><a href="#study-materials">Browse Study Materials</a></Button>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-6">
            {["Daily Updates", "Exam Focused", "Curated Learning"].map((item) => (
              <span key={item} className="inline-flex items-center gap-2 text-sm font-medium text-secondary-foreground">
                <span className="grid size-5 place-items-center rounded-full bg-cyan-soft text-cyan"><Check className="size-3" strokeWidth={3} /></span>{item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto hidden h-[29rem] w-full max-w-[31rem] lg:block" aria-label="Curated study content illustration">
          <div className="absolute left-0 top-14 w-[86%] rotate-[-3deg] rounded-2xl border border-border bg-card p-6 shadow-editorial">
            <div className="flex items-center justify-between"><span className="category-badge category-cyan">DAILY BRIEF</span><span className="text-xs text-muted-foreground">15 SEP 2026</span></div>
            <div className="mt-6 flex gap-5"><span className="grid size-14 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Newspaper /></span><div><p className="text-xs font-bold uppercase text-muted-foreground">Today's essential</p><p className="mt-2 text-xl font-bold leading-snug text-foreground">The 5 developments that matter today</p></div></div>
            <div className="mt-7 grid grid-cols-3 gap-2">{["Economy", "Policy", "World"].map((x) => <span key={x} className="rounded-md bg-muted px-2 py-2 text-center text-xs font-semibold text-muted-foreground">{x}</span>)}</div>
          </div>
          <div className="absolute bottom-8 right-0 w-[77%] rotate-[2deg] rounded-2xl border border-border bg-card p-6 shadow-editorial-lg">
            <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-amber-soft text-amber"><BookOpen className="size-5" /></span><div><p className="text-xs font-bold text-amber">QUICK REVISION</p><p className="text-sm font-bold text-foreground">Indian Economy Notes</p></div></div>
            <div className="mt-5 space-y-2.5">{[100, 84, 67].map((width) => <div key={width} className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-primary/25" style={{ width: `${width}%` }} /></div>)}</div>
            <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground"><span>12 concepts</span><span className="font-bold text-primary">Continue →</span></div>
          </div>
          <div className="absolute right-1 top-0 grid size-16 place-items-center rounded-2xl border border-cyan/25 bg-cyan-soft text-cyan shadow-sm"><Sparkles /></div>
        </div>
      </div>
    </section>
  );
}
