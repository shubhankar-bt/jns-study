import Link from 'next/link';
import { Bookmark, ArrowRight } from 'lucide-react';
import { PageIntro } from '@/components/site-shell';

export default function SavedPage() { return <main className="container"><PageIntro eyebrow="Your reading list" title="Saved for later." description="Keep useful articles and study materials close by so you can return when you have the time to go deeper." /><div className="empty-state large-empty"><div className="empty-icon"><Bookmark size={23} /></div><h3>No saved articles yet</h3><p>Save useful articles and study materials so you can return to them later.</p><Link className="button" href="/current-affairs">Explore articles <ArrowRight size={15} /></Link></div></main>; }
