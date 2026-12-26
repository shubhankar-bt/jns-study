'use client';
import Link from 'next/link';
import {useState, type FormEvent} from 'react';
import {Logo} from '@/components/site-shell';
import {requestPasswordReset} from '@/lib/api';
import {notify} from '@/lib/notifications';
export default function ForgotPasswordPage(){
 const [email,setEmail]=useState(''),[busy,setBusy]=useState(false),[sent,setSent]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();if(busy)return;setBusy(true);try{await requestPasswordReset(email.trim());setSent(true);}catch{notify.error('Unable to request password recovery. Please try again.');}finally{setBusy(false);}}
 return <main className="auth-page"><div className="auth-card"><Logo/><h1>Reset your password</h1>{sent?<p role="status">If your account is eligible, reset instructions will be sent. Check your inbox.</p>:<form className="form-grid" onSubmit={submit}><p>Enter the email associated with your account.</p><div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" required maxLength={255} value={email} onChange={e=>setEmail(e.target.value)}/></div><button className="button" disabled={busy}>{busy?'Sending…':'Send reset link'}</button></form>}<p className="auth-switch"><Link href="/login">Return to sign in</Link></p></div></main>;
}
