'use client';
import { usePathname } from 'next/navigation';
import { Navbar, Footer } from '@/components/site-shell';
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin') ?? false;
  if (isAdmin) return <>{children}</>;
  return <div className="public-shell"><Navbar />{children}<Footer /></div>;
}
