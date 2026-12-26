'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, BookOpen, Bookmark, ChevronDown, Clock3, FileText, LayoutDashboard, Menu, Search, Settings, User, X, Youtube } from 'lucide-react';
import { Article, categories } from '@/lib/mock-data';
import { ThemeToggle } from '@/components/theme-toggle';

export function Logo() {
  return <Link href="/" className="brand-mark" aria-label="JNS Study home"><span className="logo-icon"><BookOpen size={18} strokeWidth={2.5} /><span className="logo-play" /></span><span>JNS <b>STUDY</b></span></Link>;
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const pathname = usePathname();
  const navLink = (href: string, label: string) => {
    const isActive = pathname === href || (href !== '/' && pathname?.startsWith(href));
    return <Link href={href} className={isActive ? 'active' : ''}>{label}</Link>;
  };
  return <><header className="site-header"><div className="nav-wrap"><Logo /><nav className="desktop-nav">{navLink('/', 'Home')}{navLink('/current-affairs', 'Current Affairs')}{navLink('/study-materials', 'Study Materials')}<Link href="/search" className={pathname === '/search' ? 'active' : ''}>Search</Link></nav><form className="nav-search" onSubmit={(event) => { event.preventDefault(); window.location.href = `/search?q=${encodeURIComponent(query)}`; }}><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search topics..." aria-label="Search topics" /></form><div className="nav-actions"><ThemeToggle /><Link href="/login" className="login-link">Log in</Link><Link href="/signup" className="button button-small">Get started <ArrowRight size={15} /></Link><button className="icon-button mobile-menu-button" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={22} /></button></div></div></header><div className={`mobile-menu-overlay ${open ? 'open' : ''}`} onClick={() => setOpen(false)} /><aside className={`mobile-menu ${open ? 'open' : ''}`}><div className="mobile-menu-top"><Logo /><button className="icon-button" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={22} /></button></div><form className="mobile-search" onSubmit={(event) => { event.preventDefault(); window.location.href = `/search?q=${encodeURIComponent(query)}`; }}><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search topics..." /></form><nav><Link href="/" onClick={() => setOpen(false)}>Home</Link><Link href="/current-affairs" onClick={() => setOpen(false)}>Current Affairs</Link><Link href="/study-materials" onClick={() => setOpen(false)}>Study Materials</Link><Link href="/search" onClick={() => setOpen(false)}>Search</Link><Link href="/saved" onClick={() => setOpen(false)}>Saved content</Link><Link href="/admin" onClick={() => setOpen(false)}>Admin dashboard</Link></nav><Link href="/login" className="button" onClick={() => setOpen(false)}>Log in <ArrowRight size={16} /></Link></aside></>;
}

export function Footer() {
  return <footer className="site-footer"><div className="footer-grid"><div><Logo /><p className="footer-copy">Clear, consistent learning for students preparing with purpose.</p><div className="footer-social"><a href="#" aria-label="JNS Study on YouTube"><Youtube size={17} /></a></div></div><div><h4>Explore</h4><Link href="/">Home</Link><Link href="/current-affairs">Current Affairs</Link><Link href="/study-materials">Study materials</Link><Link href="/search">Search</Link></div><div><h4>Account</h4><Link href="/login">Log in</Link><Link href="/profile">Profile</Link><Link href="/saved">Saved content</Link></div><div><h4>Legal</h4><Link href="#">Privacy policy</Link><Link href="#">Terms of service</Link><p className="footer-contact">hello@jnsstudy.in</p></div></div><div className="footer-bottom"><span>© 2026 JNS STUDY. All rights reserved.</span><span>Made for focused learners.</span></div></footer>;
}

export function ArticleCard({ article }: { article: Article }) {
  return <article className="article-card"><div className="card-topline"><span className="category-label">{article.category.name}</span><button className="bookmark-button" aria-label={`Save ${article.title}`} onClick={(event) => { event.preventDefault(); window.alert('Sign in to save articles for later.'); }}><Bookmark size={17} /></button></div><Link href={`/current-affairs/${article.slug}`}><h3>{article.title}</h3><p>{article.excerpt}</p></Link><div className="card-meta"><span>{article.publishedAt}</span><span className="meta-dot" /><span>{article.readingTime}</span>{article.attachment && <><span className="meta-dot" /><FileText size={14} /></>}<ArrowRight className="card-arrow" size={18} /></div></article>;
}

export function CategoryPills({ active = 'All' }: { active?: string }) {
  return <div className="category-scroll">{['All', ...categories.map((category) => category.name)].map((category) => <Link key={category} className={`category-pill ${category === active ? 'active' : ''}`} href={category === 'All' ? '/' : `/category/${category.toLowerCase().replaceAll(' ', '-')}`}>{category}</Link>)}</div>;
}

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>;
}

export function AttachmentCard({ fileName, fileSize }: { fileName: string; fileSize: string }) {
  return <div className="attachment-card"><div className="file-icon"><FileText size={20} /></div><div className="attachment-info"><strong>{fileName}</strong><span>PDF · {fileSize}</span></div><button className="button button-outline button-small">Download</button></div>;
}

export function StatCard({ label, value, change }: { label: string; value: string; change: string }) {
  return <div className="stat-card"><span>{label}</span><strong>{value}</strong><small>{change}</small></div>;
}

export function AdminSidebar() {
  const pathname = usePathname();
  const link = (href: string, icon: React.ReactNode, label: string) => {
    const isActive = pathname === href || (href !== '/admin' && pathname?.startsWith(href));
    return <Link className={isActive ? 'active' : ''} href={href}>{icon}{label}</Link>;
  };
  return <aside className="admin-sidebar"><Logo /><div className="admin-nav-label">Workspace</div>{link('/admin', <LayoutDashboard size={17} />, 'Overview')}{link('/admin/posts', <FileText size={17} />, 'Posts')}{link('/admin/categories', <BookOpen size={17} />, 'Categories')}{link('/admin/attachments', <FileText size={17} />, 'Attachments')}<div className="admin-nav-label">Manage</div>{link('/admin/users', <User size={17} />, 'Users')}{link('/admin/settings', <Settings size={17} />, 'Settings')}<div className="admin-side-bottom"><div className="admin-avatar">AU</div><div><strong>Admin User</strong><span>Content manager</span></div><ChevronDown size={16} /></div></aside>;
}

export function ArticleSidebar({ article }: { article: Article }) {
  return <aside className="article-sidebar"><div className="sidebar-box"><span className="sidebar-label">In this article</span><a href="#overview">Overview</a><a href="#key-points">Key points</a><a href="#exam-notes">Exam notes</a></div><div className="sidebar-box"><span className="sidebar-label">Study rhythm</span><div className="progress-line"><span style={{ width: '68%' }} /></div><strong>4 of 6 articles this week</strong><small>Keep building your streak.</small></div>{article.attachment && <div className="sidebar-box"><span className="sidebar-label">Study material</span><AttachmentCard fileName={article.attachment.fileName} fileSize={article.attachment.fileSize} /></div>}</aside>;
}

export function ReadingMeta({ date, time }: { date: string; time: string }) {
  return <div className="reading-meta"><span>{date}</span><span className="meta-dot" /><span><Clock3 size={14} />{time}</span></div>;
}
