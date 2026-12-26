'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ArrowRight } from 'lucide-react';
import { PageIntro, ArticleCard } from '@/components/site-shell';
import { useAuth } from '@/contexts/auth-context';
import { getSavedPosts, type Post } from '@/lib/api';
import { toArticle } from '@/lib/content-display';
import { loginHref } from '@/lib/return-to';
export default function SavedPage() {
 const {status, isAuthenticated} = useAuth();
 const [posts,setPosts] = useState<Post[]>([]);
 const [loading,setLoading] = useState(false);
 const [error,setError] = useState('');
 const load = useCallback(() => {
  setLoading(true);setError('');
  getSavedPosts().then(setPosts).catch(e => setError(e instanceof Error ? e.message : 'Could not load saved articles.')).finally(() => setLoading(false));
 },[]);
 useEffect(() => { if (isAuthenticated) load(); else setPosts([]); },[isAuthenticated,load]);
 return <main className="container"><PageIntro eyebrow="Your reading list" title="Saved for later." description="Your saved articles are synchronized to your account."/>
 {status === 'loading' ? <p role="status">Checking your session…</p> : status === 'error' ? <p role="alert">Unable to verify your session. Please try again.</p>
 : !isAuthenticated ? <div className="empty-state large-empty"><Bookmark size={25}/><h3>Sign in to see your reading list</h3><p>Your saved articles will appear here after you sign in.</p><Link className="button" href={loginHref('/saved')}>Log in <ArrowRight size={15}/></Link></div>
 : loading ? <p role="status">Loading saved articles…</p> : error ? <div role="alert"><p>{error}</p><button className="button" type="button" onClick={load}>Retry</button></div>
 : posts.length ? <div className="article-grid">{posts.map(post => <ArticleCard key={post.id} article={toArticle(post)}/>)}</div>
 : <div className="empty-state large-empty"><Bookmark size={25}/><h3>No saved articles yet</h3><p>Open an article and choose Save article to add it here.</p><Link className="button" href="/articles">Explore articles <ArrowRight size={15}/></Link></div>}</main>;
}
