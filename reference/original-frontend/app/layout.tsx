import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { AppShell } from '@/components/app-shell';
const inter = Inter({ subsets: ['latin'] });
export const metadata: Metadata = {
  title: 'JNS STUDY — Learn with clarity',
  description: 'Daily current affairs, study materials, and focused learning resources for competitive examinations.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body className={inter.className}><ThemeProvider><AppShell>{children}</AppShell></ThemeProvider></body></html>;
}
