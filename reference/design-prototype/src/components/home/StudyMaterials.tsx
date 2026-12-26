import { ArrowRight, BookMarked, CircleHelp, FileText, RefreshCw } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";

const resources = [
  { title: "Current Affairs PDFs", text: "Focused daily and monthly briefs for structured preparation.", icon: FileText, tone: "primary" },
  { title: "Exam Notes", text: "Clear, syllabus-aligned notes made for quick understanding.", icon: BookMarked, tone: "cyan" },
  { title: "Important Questions", text: "High-value questions to guide focused practice and recall.", icon: CircleHelp, tone: "amber" },
  { title: "Revision Materials", text: "Compact resources that make last-minute revision simpler.", icon: RefreshCw, tone: "primary" },
];

export function StudyMaterials() {
  return (
    <section id="study-materials" className="section-space">
      <div className="container-shell">
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <SectionHeading title="Study Smarter, Not Harder" description="Organized resources designed to make your preparation simpler and more effective." />
          <Button variant="outline" className="mb-9" asChild><a href="#top">Explore Study Materials <ArrowRight /></a></Button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {resources.map(({ title, text, icon: Icon, tone }) => (
            <article key={title} className="resource-card group">
              <span className={`resource-icon resource-icon-${tone}`}><Icon /></span>
              <h3 className="mt-7 text-lg font-bold text-foreground">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
              <ArrowRight className="mt-7 size-4 text-primary transition-transform group-hover:translate-x-1" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
