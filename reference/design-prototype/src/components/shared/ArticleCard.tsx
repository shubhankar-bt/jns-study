import { ArrowUpRight, Clock } from "lucide-react";
import type { Article } from "@/types/content";

export function CategoryBadge({ children, accent = "indigo" }: { children: React.ReactNode; accent?: Article["accent"] }) {
  return <span className={`category-badge category-${accent}`}>{children}</span>;
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="article-card group">
      <div className={`article-rule article-rule-${article.accent}`} />
      <CategoryBadge accent={article.accent}>{article.category}</CategoryBadge>
      <h3 className="mt-5 text-xl font-bold leading-snug text-foreground group-hover:text-primary">{article.title}</h3>
      <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{article.excerpt}</p>
      <div className="mt-7 flex items-end justify-between gap-4 border-t border-border pt-4">
        <div className="text-xs leading-5 text-muted-foreground">
          <p>{article.publishedAt}</p>
          <p className="flex items-center gap-1.5"><Clock className="size-3" /> {article.readingTime}</p>
        </div>
        <a href="#top" aria-label={`Read ${article.title}`} className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="size-4" />
        </a>
      </div>
    </article>
  );
}
