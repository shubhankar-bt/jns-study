'use client';

import Link from 'next/link';
import { Search as SearchIcon, ArrowRight } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { articles, searchArticles } from '@/lib/mock-data';
import { PageIntro } from '@/components/site-shell';

export default function SearchPage() { const params = useSearchParams(); const initialQuery = params.get('q') ?? ''; const [query, setQuery] = React.useState(initialQuery); const results = searchArticles(query); return <main className="container"><PageIntro eyebrow="Find your next lesson" title="Search the library." description="Search across current affairs, subjects, and study explainers to find exactly what you need." /><form className="search-box" onSubmit={(event) => event.preventDefault()}><SearchIcon size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “inflation”, “polity”, or “current affairs”" autoFocus /></form><div className="results-label">{query ? `${results.length} results for “${query}”` : `${articles.length} articles in the library`}</div>{results.length ? <div className="result-list">{results.map((article) => <Link key={article.id} className="result-item" href={`/current-affairs/${article.slug}`}><span className="category-label">{article.category.name}</span><h3>{article.title}</h3><p>{article.excerpt}</p><span className="result-meta">{article.publishedAt} · {article.readingTime} <ArrowRight size={13} /></span></Link>)}</div> : <div className="empty-state"><h3>No articles found</h3><p>Try searching for a different topic, subject, or keyword.</p></div>}</main>; }

import * as React from 'react';
