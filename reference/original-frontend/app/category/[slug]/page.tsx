import { notFound } from 'next/navigation';
import { ArticleCard, CategoryPills, PageIntro } from '@/components/site-shell';
import { articles, categories } from '@/lib/mock-data';

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const category = categories.find((item) => item.slug === params.slug);
  if (!category) notFound();
  const categoryArticles = articles.filter((article) => article.category.slug === category.slug);
  return <main className="container"><PageIntro eyebrow="Subject library" title={category.name} description={category.description} /><CategoryPills active={category.name} /><section className="listing-section"><div className="section-heading" style={{ marginTop: 38 }}><div><h2>Explore {category.name.toLowerCase()}</h2><p>Build confidence one clear concept at a time.</p></div><span className="results-label">{categoryArticles.length} articles</span></div>{categoryArticles.length ? <div className="article-grid">{categoryArticles.map((article) => <ArticleCard key={article.id} article={article} />)}</div> : <div className="empty-state"><h3>More lessons are on the way.</h3><p>We’re preparing useful {category.name.toLowerCase()} content for this space.</p></div>}</section></main>;
}
