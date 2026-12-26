import Link from 'next/link';
import {ArticleCard,PageIntro} from '@/components/site-shell';
import {PostPagination} from '@/components/post-pagination';
import {findPosts} from '@/lib/api';
import {pageIndex} from '@/lib/page-number';
import {toArticle} from '@/lib/content-display';
export default async function CurrentAffairsPage({searchParams}:{searchParams:{page?:string}}) {
 const page=await findPosts({category:'current-affairs',page:pageIndex(searchParams.page),size:12});const articles=page.content.map(toArticle);
 return <main className="container"><PageIntro eyebrow="The daily desk" title="Current affairs, made useful." description="Stay informed with concise explainers and exam-focused updates."/>
 <section className="listing-section"><div className="section-heading"><div><h2>Latest from the desk</h2><p>{page.totalElements} {page.totalElements===1?'article':'articles'}</p></div><Link className="text-link" href="/articles">Browse all subjects</Link></div>
 {articles.length?<div className="article-grid">{articles.map(article=><ArticleCard key={article.id} article={article}/>)}</div>:<div className="empty-state"><h3>No current affairs articles yet</h3></div>}
 <PostPagination page={page} basePath="/current-affairs"/></section></main>;
}
