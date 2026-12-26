'use client';
import { useEffect, useState } from 'react';
import { Bookmark, Loader2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { isPostSaved, setPostSaved } from '@/lib/api';
import { loginHref } from '@/lib/return-to';
import { notify } from '@/lib/notifications';

export function SaveArticleButton({postId}: {postId: number}) {
  const {status, isAuthenticated} = useAuth();
  const pathname = usePathname();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    let active = true;
    setSaved(false);
    if (!isAuthenticated) return () => {active = false;};
    setChecking(true);
    isPostSaved(postId).then(value => {if (active) setSaved(value);})
      .catch(() => { if (active) notify.error('Could not check your reading list.'); })
      .finally(() => {if (active) setChecking(false);});
    return () => {active = false;};
  }, [isAuthenticated, postId]);
  if (status === 'unauthenticated') return <Link className="button button-outline" href={loginHref(pathname || '/articles')}><Bookmark size={16}/> Log in to save</Link>;
  if (!isAuthenticated) return <button type="button" className="button button-outline" disabled><Bookmark size={16}/> {status === 'loading' ? 'Checking session...' : 'Save unavailable'}</button>;
  async function toggle() {
    if (busy || checking) return;
    setBusy(true);
    try {
      const result = await setPostSaved(postId, !saved);
      setSaved(result);
      notify.success(result ? 'Article added to your saved list.' : 'Article removed from your saved list.');
    } catch (error) { notify.error(error instanceof Error ? error.message : 'Unable to update your reading list.'); }
    finally {setBusy(false);}
  }
  return <button type="button" className="button button-outline" aria-pressed={saved} disabled={busy || checking} onClick={() => void toggle()}>
    {busy || checking ? <Loader2 size={16} className="animate-spin"/> : <Bookmark size={16} fill={saved ? 'currentColor' : 'none'}/>}
    {saved ? 'Saved' : 'Save article'}
  </button>;
}
