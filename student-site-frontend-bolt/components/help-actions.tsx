'use client';
import Link from 'next/link';
import {loginHref} from '@/lib/return-to';
import {useAuth} from '@/contexts/auth-context';

export function HelpActions(){
  const {status,isAdmin,reloadUser}=useAuth();
  if(status==='loading') return <p role="status">Checking your account…</p>;
  if(status==='error') return <div><p>Unable to check your account. You can still browse learning resources.</p><button type="button" className="button button-outline" onClick={()=>void reloadUser()}>Retry</button> <Link className="button button-outline" href="/study-materials">Study materials</Link></div>;
  const actions = status==='authenticated' ? (isAdmin ? [['Admin dashboard','/admin'],['Admin help','/admin/help'],['Manage content','/admin/posts']] : [['My profile','/profile'],['Saved articles','/saved'],['Study materials','/study-materials']]) : [['Create account','/signup'],['Sign in',loginHref('/help')],['Study materials','/study-materials']];
  return <div className="help-actions">{actions.map(([label,href],i)=><Link key={href} className={i===0?'button':'button button-outline'} href={href}>{label}</Link>)}</div>;
}
