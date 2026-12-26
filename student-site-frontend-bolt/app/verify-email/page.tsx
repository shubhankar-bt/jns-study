'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Logo} from '@/components/site-shell';
import {useAuth} from '@/contexts/auth-context';
import {confirmEmail} from '@/lib/api';
export default function VerifyEmail(){const {reloadUser,isAuthenticated,logout}=useAuth();const [token,setToken]=useState(''),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState(false);
 useEffect(()=>{const t=new URLSearchParams(window.location.hash.slice(1)).get('token');if(t){setToken(t);window.history.replaceState(window.history.state,'',window.location.pathname);}setReady(true);},[]);
 async function submit(){if(busy)return;setBusy(true);setError(false);try{const {data:purpose}=await confirmEmail(token);if(purpose==='CHANGE'){await logout();}else{await reloadUser();}setDone(true);setToken('');}catch{setError(true);}finally{setBusy(false);}}
 return <main className="auth-page"><div className="auth-card"><Logo/><h1>Confirm your email</h1>{!ready?<p>Loading…</p>:done?<p role="status">Email confirmed successfully. <Link className="button" href={isAuthenticated?"/profile":"/login"}>{isAuthenticated?"Back to profile":"Sign in"}</Link></p>:!token?<p role="alert">Invalid link. <Link href="/profile">Request a new link</Link></p>:<><p>Confirm this email address for your account.</p>{error&&<p role="alert">Unable to confirm. Request a fresh link from your profile.</p>}<button className="button" disabled={busy} onClick={()=>void submit()}>{busy?'Confirming…':'Confirm email'}</button></>}{!done&&<p><Link href={isAuthenticated?"/profile":"/login"}>{isAuthenticated?"Back to profile":"Back to sign in"}</Link></p>}</div></main>;}
