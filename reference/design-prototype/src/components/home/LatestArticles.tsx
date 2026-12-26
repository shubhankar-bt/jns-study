import { ArticleCard } from "@/components/shared/ArticleCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { latestArticles } from "@/lib/home-data";

export function LatestArticles() {
  return (
    <section id="latest" className="section-space bg-section">
      <div className="container-shell">
        <SectionHeading title="Latest Current Affairs" description="Quick, focused updates for your daily preparation." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{latestArticles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
        <p className="mt-5 text-xs text-muted-foreground">Demonstration content for visual preview only.</p>
      </div>
    </section>
  );
}
