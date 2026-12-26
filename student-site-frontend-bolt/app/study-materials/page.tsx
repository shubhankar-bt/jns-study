import Link from 'next/link';
import {AttachmentCard,PageIntro,CategoryPills} from '@/components/site-shell';
import {PostPagination} from '@/components/post-pagination';
import {findStudyMaterials,getCategories} from '@/lib/api';
import {pageIndex} from '@/lib/page-number';
import {fileSizeLabel} from '@/lib/content-display';
import {notFound} from 'next/navigation';
export default async function StudyMaterialsPage({searchParams}:{searchParams:{category?:string;page?:string}}){
 const categories=await getCategories();const slug=searchParams.category;
 const selected=categories.find(c=>c.slug===slug);
 if(slug&&slug!=='all'&&!selected)notFound();
 const page=await findStudyMaterials({category:selected?.slug,page:pageIndex(searchParams.page),size:12});
 return <main className="container"><PageIntro eyebrow="Your revision shelf" title="Study materials" description="Browse and download resources attached to published articles."/>
 <CategoryPills categories={categories} active={selected?.name??'All'} basePath="/study-materials"/>
 <div className="section-heading materials-heading"><h2>Available resources</h2><span className="results-label">{page.totalElements} {page.totalElements===1?'resource':'resources'}</span></div>
 {page.content.length?<div className="materials-grid refined-materials">{page.content.map(({post,attachment:a})=><article className="article-card" key={a.id}><span className="category-label">{post.category.name}</span><Link className="text-link" href={`/articles/${post.slug}`}>{post.title}</Link><AttachmentCard fileName={a.fileName} fileSize={fileSizeLabel(a.fileSize)} fileUrl={a.fileUrl}/></article>)}</div>:<div className="empty-state"><h3>No study materials available</h3><p>Resources will appear here when attached to published articles.</p></div>}
 <PostPagination page={page} basePath="/study-materials" params={{category:selected?.slug}}/></main>;
}
