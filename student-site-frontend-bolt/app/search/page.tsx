'use client';
import Link from 'next/link';
import {useSearchParams,useRouter} from 'next/navigation';
import {Suspense,useEffect,useState} from 'react';
import {PageIntro} from '@/components/site-shell';
import {findPosts,findStudyMaterials,type StudyMaterial,type Post,type PageResponse} from '@/lib/api';
function SearchContent() {
 const params=useSearchParams();const router=useRouter();const urlQuery=(params.get('q')||'').slice(0,120);
 const [materials,setMaterials]=useState<PageResponse<StudyMaterial>|null>(null); const [mode,setMode]=useState<'articles'|'materials'>('articles');
 const [query,setQuery]=useState(urlQuery);const [page,setPage]=useState(0);
 const [results,setResults]=useState<PageResponse<Post>|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 useEffect(()=>{setQuery(urlQuery);setPage(0);},[urlQuery]);
 useEffect(()=>{let active=true;setLoading(true);setError('');
 const handle=setTimeout(()=>{if(!active)return;(mode==='articles'?findPosts({q:query,page,size:12}).then(data=>{if(active)setResults(data);}):findStudyMaterials({q:query,page,size:12}).then(data=>{if(active)setMaterials(data);})).catch(e=>{if(active)setError(e instanceof Error?e.message:'Unable to search the library.');}).finally(()=>{if(active)setLoading(false);});},300);
 return ()=>{active=false;clearTimeout(handle);};},[query,page,mode]);
 return <main className="container search-page"><PageIntro eyebrow="Find your next lesson" title="Search the library." description="Search published articles and downloadable study materials."/>
 <form className="search-box" onSubmit={event=>{event.preventDefault();router.replace('/search?q='+encodeURIComponent(query));setPage(0);}}><input aria-label="Search" value={query} maxLength={120} onChange={event=>{setQuery(event.target.value);setPage(0);}} placeholder="Search the library"/></form>
 <div className="library-tabs"><button type="button" aria-pressed={mode==='articles'} onClick={()=>{setMode('articles');setPage(0)}}>Articles</button><button type="button" aria-pressed={mode==='materials'} onClick={()=>{setMode('materials');setPage(0)}}>Study materials</button></div>
 {error?<div role="alert">{error}</div>:loading?<p role="status">Searching…</p>:mode==='materials'?materials&&<><p>{materials.totalElements} resources</p><div className="result-list">{materials.content.map(({post,attachment})=><Link key={attachment.id} className="result-item" href={'/articles/'+post.slug}><span className="category-label">PDF · {post.category.name}</span><h3>{attachment.fileName}</h3><p>{post.title}</p></Link>)}</div><div className="library-tabs"><button disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {materials.totalPages?page+1:0} of {materials.totalPages}</span><button disabled={page+1>=materials.totalPages} onClick={()=>setPage(p=>p+1)}>Next</button></div></>:results&&<><p className="search-count" role="status">{results.totalElements} {results.totalElements===1?'result':'results'}</p><div className="result-list">{results.content.map(post=><Link className="result-item" key={post.id} href={'/articles/'+post.slug}><span className="category-label">{post.category.name}</span><h3>{post.title}</h3><p>{post.excerpt}</p></Link>)}</div>
 {results.totalPages>1&&<nav aria-label="Search pagination" style={{display:'flex',justifyContent:'center',gap:18,margin:30}}><button className="button button-outline" type="button" disabled={page===0} onClick={()=>setPage(n=>n-1)}>Previous</button><span>Page {page+1} of {results.totalPages}</span><button className="button button-outline" type="button" disabled={page+1>=results.totalPages} onClick={()=>setPage(n=>n+1)}>Next</button></nav>}</>}
 </main>;
}
export default function SearchPage(){return <Suspense fallback={<main className="container search-page"><p>Loading search…</p></main>}><SearchContent/></Suspense>}
