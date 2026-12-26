'use client';
import Link from 'next/link';
import { loginHref } from '@/lib/return-to';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Category } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { AdminAccount } from '@/components/admin-account';
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  ChevronDown,
  Clock3,
  FileText,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  User,
  X,
  Youtube,
  Facebook,
  Send,
  HelpCircle,
} from 'lucide-react';
import type { Article } from '@/lib/mock-data';
import { ThemeToggle } from '@/components/theme-toggle';
/**
 * Displays the JNS STUDY BANGLA brand logo and provides navigation to the homepage.
 */
export function Logo() {
  return (
    <Link
      href="/"
      className="brand-mark"
      aria-label="JNS Study Bangla home"
    >
      <span className="logo-icon">
        <BookOpen size={18} strokeWidth={2.5} />
        <span className="logo-play" />
      </span>
      <span>
        JNS <b>STUDY BANGLA</b>
      </span>
    </Link>
  );
}
/**
 * Provides desktop and mobile navigation for the public website.
 */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawer.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
      if (event.key === 'Tab') {
        const items = Array.from(drawer.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])') ?? []);
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    const desktop = window.matchMedia('(min-width: 1181px)');
    const onResize = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener('change', onResize);
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
      if (menuTrigger.current?.getClientRects().length) menuTrigger.current.focus({preventScroll: true});
    };
  }, [open]);
  const [query, setQuery] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  // Authentication is owned by the root provider, not the Navbar.
  const { user, status, isAuthenticated, isAdmin,
    isAuthActionInProgress: loggingOut, logout, reloadUser } = useAuth();
  const navLink = (href: string, label: string) => {
    const isActive =
      pathname === href ||
      (href !== '/' && pathname?.startsWith(`${href}/`)) ||
      (href === '/articles' && pathname?.startsWith('/category/'));
    return (
      <Link href={href} className={isActive ? 'active' : ''} aria-current={isActive ? 'page' : undefined} onClick={() => setOpen(false)}>
        {label}
      </Link>
    );
  };
  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOpen(false);
    router.push( `/search?q=${encodeURIComponent(query)}`);
  };
  // Revoke the session through the provider before navigating away.
  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      setOpen(false);
      router.push('/');
      router.refresh();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to log out. Please try again.');
    }
  };
  // A connectivity failure is not equivalent to an anonymous session.
  const renderSessionStatus = () => status === 'loading' ? (
    <span className="login-link" role="status">Loading...</span>
  ) : (
    <>
      <button className="button button-outline button-small" type="button"
        disabled={loggingOut} onClick={() => { setLogoutError(''); void reloadUser(); }}>
        Retry session
      </button>
      {user && <button className="button button-small" type="button"
        disabled={loggingOut} onClick={handleLogout}>Logout</button>}
    </>
  );
  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : '';
  return (
    <>
      <header className="site-header">
        <div className="nav-wrap">
          <Logo />
          <nav className="desktop-nav">
            {navLink('/', 'Home')}
            {navLink('/articles', 'Articles')}
            {navLink('/current-affairs', 'Current Affairs')}
            {navLink('/study-materials', 'Study Materials')}
          </nav>
          <form
            className="nav-search"
            onSubmit={handleSearch}
          >
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search topics..."
              aria-label="Search topics"
            />
          </form>
          <div className="nav-actions">
            <ThemeToggle />
            {status === 'loading' || status === 'error' ? renderSessionStatus() : isAuthenticated ? (
              <>
                <Link href="/profile" className="login-link">
                  {displayName || 'Profile'}
                </Link>
                <button
                  className="button button-small"
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  {loggingOut ? 'Logging out...' : 'Logout'}
                </button>
              </>
            ) : (
              <>
                <Link href={loginHref(pathname || "/")} className="login-link">
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="button button-small"
                >
                  Get started <ArrowRight size={15} />
                </Link>
              </>
            )}
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setOpen(true)}
              ref={menuTrigger}
              aria-expanded={open}
              aria-controls="public-navigation-drawer"
              aria-label="Open navigation"
              type="button"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
        {logoutError && <p role="alert" style={{ textAlign: 'center', padding: '8px', color: '#dc2626' }}>{logoutError}</p>}
      </header>
      <div
        className={`mobile-menu-overlay ${open ? 'open' : ''}`}
        onClick={() => setOpen(false)}
      />
      <aside ref={drawer} id="public-navigation-drawer" role="dialog" aria-modal={open ? true : undefined} aria-label="Site navigation" aria-hidden={!open} className={`mobile-menu ${open ? 'open' : ''}`}>
        <div className="mobile-menu-top">
          <Logo />
          <button
            className="icon-button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            type="button"
          >
            <X size={22} />
          </button>
        </div>
        <form
          className="mobile-search"
          onSubmit={handleSearch}
        >
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search topics..."
            aria-label="Search topics"
          />
        </form>
        <nav>
          {navLink('/', 'Home')}
          {navLink('/articles', 'Articles')}
          {navLink('/current-affairs', 'Current Affairs')}
          {navLink('/study-materials', 'Study Materials')}
          {navLink('/search', 'Search')}
          <Link
            href="/saved"
            onClick={() => setOpen(false)}
          >
            Saved content
          </Link>
          {isAuthenticated && (
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
            >
              Profile
            </Link>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
            >
              Admin dashboard
            </Link>
          )}
        </nav>
        {status === 'loading' || status === 'error' ? renderSessionStatus() : isAuthenticated ? (
          <button
            className="button"
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        ) : (
          <>
            <Link href={loginHref(pathname || "/")} className="button" onClick={() => setOpen(false)}>Log in <ArrowRight size={16} /></Link>
            <Link href="/signup" className="button button-outline" onClick={() => setOpen(false)}>Get started</Link>
          </>
        )}
        {logoutError && <p role="alert" style={{ color: '#dc2626' }}>{logoutError}</p>}
      </aside>
    </>
  );
}
/**
 * Displays the public website footer with navigation and brand information.
 */
export function Footer() {
  const pathname = usePathname();
  const { user, status, isAuthenticated, isAdmin, logout, reloadUser,
    isAuthActionInProgress } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  // Use the same session state and logout operation as the Navbar.
  const handleLogout = async () => {
    setError('');
    try {
      await logout();
      router.replace('/');
      router.refresh();
    } catch {
      setError('Unable to log out. Please try again.');
    }
  };
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <Logo />
          <p className="footer-copy">
            Clear, consistent learning for students preparing
            with purpose.
          </p>
          <div className="footer-social">
            <a
              href="https://www.youtube.com/@jnsbangla" target="_blank" rel="noopener noreferrer"
              aria-label="JNS Study Bangla on YouTube"
            >
              <Youtube size={17} />
            </a>
            <a href="https://www.facebook.com/profile.php?id=61557630876554&mibextid=JRoKGi" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook size={17}/></a>
            <a href="https://t.me/jnsstudybangla" target="_blank" rel="noopener noreferrer" aria-label="Telegram"><Send size={17}/></a>
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          <Link href="/">Home</Link>
          <Link href="/articles">Articles</Link>
          <Link href="/current-affairs">
            Current Affairs
          </Link>
          <Link href="/study-materials">
            Study materials
          </Link>
          <Link href="/search">Search</Link>
        </div>
        <div>
          <h4>Account</h4>
          {status === 'loading' ? (
            <span role="status">Checking session...</span>
          ) : status === 'error' ? (
            <button type="button" className="button button-outline button-small"
              disabled={isAuthActionInProgress} onClick={() => { setError(''); void reloadUser(); }}>
              Retry session
            </button>
          ) : isAuthenticated ? (
            <>
              <Link href="/profile">Profile</Link>
              <Link href="/saved">Saved content</Link>
              {isAdmin && <Link href="/admin">Admin dashboard</Link>}
            </>
          ) : (
            <>
              <Link href={loginHref(pathname || "/")}>Log in</Link>
              <Link href="/signup">Create account</Link>
            </>
          )}
          {(isAuthenticated || (status === 'error' && user)) && (
            <button type="button" className="button button-outline button-small"
              disabled={isAuthActionInProgress} onClick={handleLogout}>
              {isAuthActionInProgress ? 'Please wait...' : 'Logout'}
            </button>
          )}
          {error && <span role="alert">{error}</span>}
        </div>
        <div>
          <h4>Legal</h4>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms and conditions</Link>
          <Link href="/help">Help & FAQs</Link>
          <Link href="/contact">Contact us</Link>
          <Link href="/about">About us</Link>
          <div className="footer-contact">
            <a href="mailto:studymaterial760@gmail.com">studymaterial760@gmail.com</a>
            <a href="tel:+918900601537">+91 8900601537</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 JNS STUDY BANGLA. All rights reserved.</span>
        <span>Made for focused learners.</span>
      </div>
    </footer>
  );
}
/**
 * Displays a reusable article preview card.
 */
export function ArticleCard({
  article,
}: {
  article: Article;
}) {
  return (
    <Link className="article-card article-preview" href={`/articles/${article.slug}`}>
      <div className="card-topline">
        <span className="category-label">
          {article.category.name}
        </span>

      </div>
      <div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
      </div>
      <div className="card-meta">
        <span>{article.publishedAt}</span>
        <span className="meta-dot" />
        <span>{article.readingTime}</span>
        {article.attachment && (
          <>
            <span className="meta-dot" />
            <FileText size={14} />
          </>
        )}
        <ArrowRight
          className="card-arrow"
          size={18}
        />
      </div>
    </Link>
  );
}
/**
 * Displays category navigation using slugs received from the backend.
 */
export function CategoryPills({
  categories,
  active = 'All',
  basePath,
}: {
  categories: Category[];
  active?: string;
  basePath?: string;
}) {
  const pathname = usePathname();
  return (
    <div className="category-scroll">
      <Link
        scroll={basePath !== pathname}
        aria-current={active === 'All' ? 'true' : undefined}
        href={basePath === "/current-affairs" ? `${basePath}?category=all` : basePath ?? "/"}
        className={`category-pill ${
          active === 'All' ? 'active' : ''
        }`}
      >
        All
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          scroll={basePath !== pathname}
          aria-current={category.name === active ? 'true' : undefined}
          href={basePath ? `${basePath}?category=${encodeURIComponent(category.slug)}` : `/category/${category.slug}`}
          className={`category-pill ${
            category.name === active ? 'active' : ''
          }`}
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
/**
 * Displays the introductory heading and description for a page.
 */
export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
/**
 * Displays attachment metadata and provides access to the stored file.
 */
export function AttachmentCard({
  fileName,
  fileSize,
  fileUrl,
}: {
  fileName: string;
  fileSize: string;
  fileUrl?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const managed = !!fileUrl && /^\/api\/v1\/attachments\/file\/\d+$/.test(fileUrl);
  const safeUrl = managed ? (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080") + fileUrl : fileUrl && /^https?:\/\//i.test(fileUrl) ? fileUrl : undefined;
  async function downloadFile() {
    if (!safeUrl || busy) return;
    if (managed) { window.location.assign(safeUrl + '?download=true'); return; }
    setBusy(true); setError('');
    try {
      const response = await fetch(safeUrl, { credentials: 'omit' });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      if (await blob.slice(0, 5).text() !== '%PDF-') throw new Error('Not a PDF');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = fileName.replace(/\.pdf$/i, '') + '.pdf';
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch { setError('Direct download is unavailable from this host. Open View PDF and use the PDF viewer’s download button.'); }
    finally { setBusy(false); }
  }
  return <div className="attachment-card refined-attachment">
    <div className="file-icon"><FileText size={20}/></div>
    <div className="attachment-info"><strong title={fileName}>{fileName}</strong><span>PDF{fileSize && !/null|undefined|NaN/.test(fileSize) ? ` · ${fileSize}` : ''}</span></div>
    {safeUrl ? <div className="attachment-actions"><a className="button button-outline button-small" href={safeUrl} target="_blank" rel="noopener noreferrer">View PDF</a><button className="button button-outline button-small" type="button" disabled={busy} onClick={()=>void downloadFile()}>{busy?'Downloading…':'Download'}</button></div> : <span>Unavailable</span>}
    {error && <p className="download-error" role="alert">{error}</p>}
  </div>;
}
/**
 * Displays a metric and its supporting description in the admin area.
 */
export function StatCard({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: string;
}) {
  return (
    <div className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{change}</small>
    </div>
  );
}
/**
 * Provides navigation between administrative workspace sections.
 */
export function AdminSidebar() {
  const pathname = usePathname();
  const link = (
    href: string,
    icon: ReactNode,
    label: string,
  ) => {
    const isActive =
      pathname === href ||
      (href !== '/admin' && pathname?.startsWith(href));
    return (
      <Link
        className={isActive ? 'active' : ''}
        href={href}
      >
        {icon}
        {label}
      </Link>
    );
  };
  return (
    <aside className="admin-sidebar">
      <Logo />
      <div className="admin-nav-label">
        Workspace
      </div>
      {link(
        '/admin',
        <LayoutDashboard size={17} />,
        'Overview',
      )}
      {link(
        '/admin/posts',
        <FileText size={17} />,
        'Posts',
      )}
      {link(
        '/admin/categories',
        <BookOpen size={17} />,
        'Categories',
      )}
      {link(
        '/admin/attachments',
        <FileText size={17} />,
        'Attachments',
      )}
      <div className="admin-nav-label">
        Manage
      </div>
      {link(
        '/admin/users',
        <User size={17} />,
        'Users',
      )}
      {link(
        '/admin/settings',
        <Settings size={17} />,
        'Settings',
      )}
      {link('/admin/help', <HelpCircle size={17}/>, 'Help & FAQs')}
      <AdminAccount variant="sidebar" />
    </aside>
  );
}
/**
 * Displays article navigation, reading progress, and study materials.
 */
export function ArticleSidebar({article}: {article: Article}) {
  return article.attachment ? <aside className="article-sidebar"><div className="sidebar-box"><span className="sidebar-label">Study material</span><AttachmentCard {...article.attachment}/></div></aside> : null;
}
/**
 * Displays the publication date and estimated reading duration.
 */
export function ReadingMeta({
  date,
  time,
}: {
  date: string;
  time: string;
}) {
  return (
    <div className="reading-meta">
      <span>{date}</span>
      <span className="meta-dot" />
      <span>
        <Clock3 size={14} />
        {time}
      </span>
    </div>
  );
}
