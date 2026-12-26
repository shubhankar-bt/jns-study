'use client';
import {passwordError,passwordHint} from '@/lib/password-policy';
import Link from 'next/link';
import { FormEvent, useRef, useState } from 'react';
import { ApiError, register } from '@/lib/api';
import { Logo } from '@/components/site-shell';
import { notify } from '@/lib/notifications';
export default function SignupPage() {
  const [submitted,setSubmitted]=useState(false); const [registeredEmail,setRegisteredEmail]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const guard=useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(guard.current || submitted) return;
    const data=new FormData(event.currentTarget);
    const firstName=String(data.get('first-name')).trim();
    const lastName=String(data.get('last-name')).trim();
    const email=String(data.get('email')).trim().toLowerCase();
    const password=String(data.get('password'));
    setError('');
    if(!firstName || !lastName) return setError('Enter your first and last name.');
    if(passwordError(password)) return setError(passwordError(password));
    if(password!==data.get('confirm-password')) return setError('Passwords do not match.');
    guard.current=true;setBusy(true);
    try { await register({firstName,lastName,email,password});setRegisteredEmail(email);setSubmitted(true);notify.success('Account created'); }
    catch(e) {setError(e instanceof ApiError && e.status===409?'Unable to register with this email. Try signing in.':'Unable to create your account. Please check your details and try again.');}
    finally {guard.current=false;setBusy(false);}
  }
  return <main className="auth-page"><div className="auth-card"><Logo/><h1>{submitted?'Check your email':'Create your account'}</h1><p>{submitted?'One more step to verify your email address.':'Build a study rhythm that works for you.'}</p>{submitted?<div className="success-panel" role="status"><p>Account created for <strong>{registeredEmail}</strong>. Open the verification link to confirm your address. During local testing, the link is available in the server console.</p><Link className="button" href="/login">Continue to sign in</Link></div>:<form className="form-grid" onSubmit={submit} aria-busy={busy}>
    <fieldset disabled={busy} className="form-grid"><div className="form-grid two">{['first','last'].map(name=><div className="field" key={name}><label htmlFor={`${name}-name`}>{name==='first'?'First':'Last'} name</label><input id={`${name}-name`} name={`${name}-name`} autoComplete={name==='first'?'given-name':'family-name'} required maxLength={100}/></div>)}</div>
    <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={255}/></div>
    <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72}/><small>{passwordHint}</small></div>
    <div className="field"><label htmlFor="confirm-password">Confirm password</label><input id="confirm-password" name="confirm-password" type="password" autoComplete="new-password" required minLength={8} maxLength={72}/></div>
    <label className="check-row"><input type="checkbox" required/>I agree to create an account for this test service.</label>
    {error&&<div className="form-message error" role="alert">{error}</div>}<button disabled={busy} className="button" type="submit">{busy?'Creating account…':'Create account'}</button></fieldset></form>}{!submitted&&<p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>}</div></main>;
}
