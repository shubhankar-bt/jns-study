import { ArrowRight, Clock, Landmark, TrendingUp } from "lucide-react";
import { CategoryBadge } from "@/components/shared/ArticleCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { featuredArticle } from "@/lib/home-data";

export function FeaturedArticle() {
  return (
    <section id="current-affairs" className="section-space">
      <div className="container-shell">
        <SectionHeading eyebrow="Featured Current Affairs" title="Today's Focus" description="Stay updated with the most important developments you need to know." />
        <article className="featured-card group grid overflow-hidden lg:grid-cols-[0.95fr_1.05fr]">
          <div className="knowledge-visual relative min-h-[21rem] overflow-hidden p-8 sm:min-h-[25rem]">
            <div className="relative z-10 flex h-full flex-col justify-between">
              <div className="flex items-start justify-between"><span className="visual-label">ECONOMY / EXPLAINED</span><TrendingUp className="size-7 text-cyan-light" /></div>
              <div>
                <div className="mb-5 flex items-end gap-3" aria-hidden="true">
                  {[42, 58, 49, 73, 65, 88].map((height, i) => <span key={i} className="w-7 rounded-t bg-primary-foreground/20" style={{ height }} />)}
                  <Landmark className="mb-1 ml-3 size-16 text-primary-foreground/80" />
                </div>
                <p className="max-w-xs text-sm leading-6 text-primary-foreground/70">Digital infrastructure • Financial inclusion • Innovation</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
            <CategoryBadge>{featuredArticle.category}</CategoryBadge>
            <h3 className="mt-5 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">{featuredArticle.title}</h3>
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">{featuredArticle.excerpt}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <span>{featuredArticle.publishedAt}</span><span aria-hidden="true">•</span><span className="flex items-center gap-1.5"><Clock className="size-4" />{featuredArticle.readingTime}</span>
            </div>
            <a href="#latest" className="mt-8 inline-flex w-fit items-center gap-2 text-sm font-bold text-primary hover:gap-3">Read Article <ArrowRight className="size-4" /></a>
          </div>
        </article>
      </div>
    </section>
  );
}
