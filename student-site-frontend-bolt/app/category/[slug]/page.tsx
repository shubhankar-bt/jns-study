import {notFound} from 'next/navigation';
import {ArticleCard,CategoryPills,PageIntro} from '@/components/site-shell';
import {PostPagination} from '@/components/post-pagination';
import {getCategories,findPosts} from '@/lib/api';
import {pageIndex} from '@/lib/page-number';
import {toArticle} from '@/lib/content-display';
export default async function CategoryPage({params,searchParams}:{params:{slug:string};searchParams:{page?:string}}) {
 const categories=await getCategories();const category=categories.find(c=>c.slug===params.slug);if(!category)notFound();
 const page=await findPosts({category:category.slug,page:pageIndex(searchParams.page),size:12});const articles=page.content.map(toArticle);
 return <main className="container"><PageIntro eyebrow="Subject library" title={category.name} description={`Explore useful ${category.name.toLowerCase()} content designed to strengthen your exam preparation.`}/><CategoryPills categories={categories} active={category.name} basePath="/articles"/>
 <section className="listing-section"><div className="section-heading" style={{marginTop:38}}><h2>Explore {category.name.toLowerCase()}</h2><span className="results-label">{page.totalElements} articles</span></div>
 {articles.length?<div className="article-grid">{articles.map(article=><ArticleCard key={article.id} article={article}/>)}</div>:<div className="empty-state"><h3>More lessons are on the way.</h3></div>}
 <PostPagination page={page} basePath={`/category/${category.slug}`}/></section></main>;
}
