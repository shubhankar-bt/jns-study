import { Layers, RotateCcw, Target } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const principles = [
  { title: "Stay Updated", text: "Get the important developments without information overload.", icon: Layers },
  { title: "Learn with Focus", text: "Content is structured around practical exam preparation.", icon: Target },
  { title: "Revise Efficiently", text: "Study materials are organized for quick revision.", icon: RotateCcw },
];

export function WhyJnsStudy() {
  return (
    <section className="section-space bg-section border-y border-border">
      <div className="container-shell">
        <SectionHeading title="Built for Consistent Learning" description="A calm, structured approach to building knowledge that lasts." centered />
        <div className="grid gap-8 md:grid-cols-3">
          {principles.map(({ title, text, icon: Icon }, index) => (
            <article key={title} className="principle-item">
              <div className="flex items-center gap-4"><span className="principle-number">0{index + 1}</span><span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary"><Icon className="size-5" /></span></div>
              <h3 className="mt-6 text-xl font-bold text-foreground">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
