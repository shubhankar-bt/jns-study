import { categories } from "@/lib/home-data";

export function CategoryNavigation() {
  return (
    <section className="border-b border-border bg-card" aria-label="Browse by topic">
      <div className="container-shell py-5">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <span className="mr-2 shrink-0 text-xs font-bold uppercase text-muted-foreground">Explore topics</span>
          {categories.map((category, index) => <a key={category} href="#current-affairs" className={`topic-chip ${index === 0 ? "topic-chip-active" : ""}`}>{category}</a>)}
        </div>
      </div>
    </section>
  );
}
