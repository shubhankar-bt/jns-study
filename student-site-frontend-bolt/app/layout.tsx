import './globals.css';

import type { Metadata } from 'next';
import { Inter, Noto_Sans_Bengali } from 'next/font/google';

import { ThemeProvider } from '@/components/theme-provider';
import { AppShell } from '@/components/app-shell';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/auth-context';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const bengali = Noto_Sans_Bengali({ subsets: ['bengali'], weight: ['400', '500', '600', '700'], variable: '--font-bengali', display: 'swap' });

export const metadata: Metadata = {
  title: 'JNS STUDY BANGLA — Learn with clarity',
  description:
    'Daily current affairs, study materials, and focused learning resources for competitive examinations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${bengali.variable}`}>
        <ThemeProvider>
          <AuthProvider>
            <AppShell>
              {children}
            </AppShell>
            <Toaster position="top-right" richColors closeButton duration={4000} />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
