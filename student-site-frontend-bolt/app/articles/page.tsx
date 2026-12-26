import {ArticleCard,CategoryPills,PageIntro} from '@/components/site-shell';
import {PostPagination} from '@/components/post-pagination';
import {getCategories,findPosts} from '@/lib/api';
import {pageIndex} from '@/lib/page-number';
import {toArticle} from '@/lib/content-display';
import {notFound} from 'next/navigation';
export default async function ArticlesPage({searchParams}:{searchParams:{category?:string;page?:string}}) {
 const categories = await getCategories();const slug = searchParams.category;
 const selected=categories.find(c=>c.slug===slug);
 if (slug && slug!=='all' && !selected) notFound();
 const page=await findPosts({category:selected?.slug,page:pageIndex(searchParams.page),size:12});
 const articles=page.content.map(toArticle);
 return <main className="container"><PageIntro eyebrow="Subject library" title="All articles" description="Explore published articles across all subjects."/>
 <CategoryPills categories={categories} active={selected?.name??'All'} basePath="/articles"/>
 <section className="listing-section"><div className="section-heading" style={{marginTop:38}}><h2>{selected?.name??'Latest articles'}</h2><span className="results-label">{page.totalElements} {page.totalElements===1?'article':'articles'}</span></div>
 {articles.length?<div className="article-grid">{articles.map(article=><ArticleCard key={article.id} article={article}/>)}</div>:<div className="empty-state"><h3>No articles available yet</h3></div>}
 <PostPagination page={page} basePath="/articles" params={{category:selected?.slug}}/></section></main>;
}
