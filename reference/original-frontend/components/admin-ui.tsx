'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Edit3, MoreHorizontal, Plus, Search, Trash2 } from 'lucide-react';
import { AdminSidebar, StatCard } from '@/components/site-shell';
import { articles } from '@/lib/mock-data';
import { ThemeToggle } from '@/components/theme-toggle';

export function AdminLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return <main className="admin-page"><AdminSidebar /><section className="admin-main"><header className="admin-topbar"><h1>{title}</h1><div className="admin-topbar-right"><ThemeToggle /><button className="icon-button" aria-label="Search"><Search size={18} /></button><button className="icon-button" aria-label="Notifications"><Bell size={18} /></button><span className="admin-avatar">AU</span></div></header><div className="admin-main-content">{children}</div></section></main>;
}

export function PostsTable() {
  return <div className="admin-panel"><div className="admin-panel-header"><h2>Recent posts</h2><Link href="/admin/posts/new" className="button button-small"><Plus size={15} />Create post</Link></div><div className="admin-filter-row"><input placeholder="Search posts" aria-label="Search posts" /><button className="filter-button">All statuses</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Published</th><th /></tr></thead><tbody>{articles.slice(0, 5).map((article, index) => <tr key={article.id}><td>{article.title}</td><td>{article.category.name}</td><td><span className={`status ${index === 2 ? 'draft' : 'published'}`}>{index === 2 ? 'Draft' : 'Published'}</span></td><td>{article.publishedAt}</td><td><div className="action-icons"><button aria-label="Edit"><Edit3 size={15} /></button><button aria-label="More actions"><MoreHorizontal size={16} /></button></div></td></tr>)}</tbody></table></div></div>;
}

export function SimpleTable({ type }: { type: 'categories' | 'attachments' | 'users' }) {
  const rows = type === 'categories' ? [['Current Affairs', 'current-affairs', '32 posts', '6 Sep 2026'], ['Mathematics', 'mathematics', '18 posts', '4 Sep 2026'], ['Science', 'science', '14 posts', '2 Sep 2026'], ['Polity', 'polity', '21 posts', '1 Sep 2026']] : type === 'attachments' ? [['current_affairs_week_1.pdf', 'PDF · 4.2 MB', 'Current Affairs', '6 Sep 2026'], ['fundamental_rights_notes.pdf', 'PDF · 1.4 MB', 'Fundamental rights', '2 Sep 2026'], ['geography_revision_map.pdf', 'PDF · 3.1 MB', 'Geography', '30 Aug 2026']] : [['Admin User', 'admin@jnsstudy.in', 'Admin', 'Active'], ['Alex User', 'alex@example.com', 'Student', 'Active'], ['Riya Mehta', 'riya@example.com', 'Student', 'Active'], ['Samir Das', 'samir@example.com', 'Student', 'Inactive']];
  return <div className="admin-panel"><div className="admin-panel-header"><h2>{type[0].toUpperCase() + type.slice(1)}</h2><button className="button button-small"><Plus size={15} />Add new</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>{type === 'users' ? 'Email' : 'Details'}</th><th>{type === 'users' ? 'Role' : 'Related post'}</th><th>{type === 'users' ? 'Status' : 'Created'}</th><th /></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}><td>{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td><td>{type === 'users' ? <span className={`status ${row[3] === 'Active' ? 'active' : 'draft'}`}>{row[3]}</span> : row[3]}</td><td><div className="action-icons"><button aria-label="Edit"><Edit3 size={15} /></button><button aria-label="Delete"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div></div>;
}
