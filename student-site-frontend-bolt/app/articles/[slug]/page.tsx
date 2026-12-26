import Link from 'next/link';
import {ArticleContent} from '@/components/article-content';
import {notFound} from 'next/navigation';
import {ArticleCard, AttachmentCard, ReadingMeta} from '@/components/site-shell';
import {getPost,getAttachmentsByPostId,findPosts,ApiError} from '@/lib/api';
import {toArticle,fileSizeLabel} from '@/lib/content-display';
import {SaveArticleButton} from '@/components/save-article-button';
export default async function ArticlePage({params}:{params:{slug:string}}) {
 const post=await getPost(params.slug).catch(e=>{if(e instanceof ApiError && e.status===404)notFound();throw e;});
 const [attachments,posts]=await Promise.all([getAttachmentsByPostId(post.id),findPosts({category: post.category.slug, size: 12})]);
 const article=toArticle(post);
 const related=posts.content.filter(p=>p.id!==post.id && p.category.id===post.category.id).slice(0,3);
 return <main><div className="breadcrumb container"><Link href="/">Home</Link><span>/</span><Link href={`/category/${post.category.slug}`}>{post.category.name}</Link><span>/</span><span>{post.title}</span></div><div className={`article-layout refined-article ${attachments.length?'':'no-attachments'}`}><article><header className="article-header"><span className="category-label">{post.category.name}</span><h1 lang={/[\u0980-\u09FF]/.test(post.title)?"bn":undefined}>{post.title}</h1>{post.excerpt&&<p className="article-excerpt">{post.excerpt}</p>}<ReadingMeta date={article.publishedAt} time={article.readingTime}/><div style={{marginTop: "1rem"}}><SaveArticleButton postId={post.id}/></div></header><ArticleContent content={post.content}/></article>{attachments.length>0&&<aside className="article-sidebar"><div className="sidebar-box"><span className="sidebar-label">Study materials</span>{attachments.map(a=><AttachmentCard key={a.id} fileName={a.fileName} fileSize={fileSizeLabel(a.fileSize)} fileUrl={a.fileUrl}/>)}</div></aside>}</div>{related.length>0&&<section className="content-section container"><h2>Related articles</h2><div className="article-grid">{related.map(p=><ArticleCard key={p.id} article={toArticle(p)}/>)}</div></section>}</main>;
}
