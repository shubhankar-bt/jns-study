import { cn } from "@/lib/utils";

export function SectionHeading({ eyebrow, title, description, centered = false }: { eyebrow?: string; title: string; description: string; centered?: boolean }) {
  return (
    <div className={cn("mb-9 max-w-2xl", centered && "mx-auto text-center")}>
      {eyebrow && <p className="mb-2 text-xs font-bold uppercase text-primary">{eyebrow}</p>}
      <h2 className="text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">{title}</h2>
      <p className="mt-3 text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
    </div>
  );
}
