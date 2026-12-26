import Link from 'next/link';
import { ArrowLeft, BookOpen } from 'lucide-react';

export default function NotFound() { return <main className="not-found"><div className="not-found-icon"><BookOpen size={24} /></div><span className="eyebrow">404</span><h1>Page not found.</h1><p>This page may have moved, but there are plenty of useful lessons waiting on the home page.</p><Link className="button" href="/"><ArrowLeft size={16} /> Back to home</Link></main>; }
