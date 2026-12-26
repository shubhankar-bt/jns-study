'use client';
import {passwordError,passwordHint} from '@/lib/password-policy';
import Link from 'next/link';
import {useEffect,useState,type FormEvent} from 'react';
import {Logo} from '@/components/site-shell';
import {resetPassword} from '@/lib/api';
import {notify} from '@/lib/notifications';
export default function ResetPasswordPage(){
 const [token,setToken]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(false),[ready,setReady]=useState(false);
 useEffect(() => {
   const resetToken = new URLSearchParams(window.location.hash.slice(1)).get('token');
   if (resetToken) {
     setToken(resetToken);
     window.history.replaceState(window.history.state, '', window.location.pathname);
   }
   setReady(true);
 }, []);
 async function submit(e:FormEvent){e.preventDefault();if(busy)return;if(passwordError(password)||password!==confirm){notify.error(passwordError(password)||'Passwords do not match.');return;}setBusy(true);try{await resetPassword(token,password);setDone(true);setPassword('');setConfirm('');setToken('');notify.success('Password updated');}catch{notify.error('Unable to reset password. Request a new link and try again.');}finally{setBusy(false);}}
 return <main className="auth-page"><div className="auth-card"><Logo/><h1>Choose a new password</h1>{!ready?<p>Loading…</p>:done?<p role="status">Your password has been updated. <Link href="/login">Sign in</Link></p>:!token?<p>Invalid reset link. <Link href="/forgot-password">Request another link</Link></p>:<form className="form-grid" onSubmit={submit}><div className="field"><label htmlFor="password">New password</label><input id="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={password} onChange={e=>setPassword(e.target.value)}/></div><div className="field"><label htmlFor="confirm">Confirm password</label><input id="confirm" maxLength={72} type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)}/></div><button className="button" disabled={busy}>{busy?'Updating…':'Reset password'}</button></form>}</div></main>;
}
