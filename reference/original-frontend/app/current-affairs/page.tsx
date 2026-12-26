import { ArticleCard, CategoryPills, PageIntro } from '@/components/site-shell';
import { articles } from '@/lib/mock-data';

export default function CurrentAffairsPage() {
  return <main className="container"><PageIntro eyebrow="The daily desk" title="Current affairs, made useful." description="Stay informed without getting overwhelmed. Read concise explainers, connect the context, and build a stronger base for your next exam." /><CategoryPills active="Current Affairs" /><section className="listing-section"><div className="section-heading" style={{ marginTop: 38 }}><div><h2>Latest from the desk</h2><p>Updated daily with the stories worth remembering.</p></div><span className="results-label">{articles.length} articles</span></div><div className="article-grid">{articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div></section></main>;
}
