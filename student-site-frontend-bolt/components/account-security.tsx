'use client';
import {passwordError,passwordHint} from '@/lib/password-policy';
import {useState,useRef,useId,useEffect,type FormEvent} from 'react';
import {Mail,LockKeyhole,CheckCircle2,Eye,EyeOff,ShieldCheck} from 'lucide-react';
import {Dialog,DialogTrigger,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {useAuth} from '@/contexts/auth-context';
import {mutate} from '@/lib/api';
import {notify} from '@/lib/notifications';

type Mode='password'|'email';
export function AccountSecurity(){
 const {user}=useAuth();
 return user ? <SecurityPanel key={user.email}/> : null;
}
function SecurityPanel(){
 const {user,logout}=useAuth();
 const [mode,setMode]=useState<Mode|null>(null),[busy,setBusy]=useState(false);
 const guard=useRef(false);
 const [pending,setPending]=useState<{email:string;expiresAt:string}|null>(null),[pendingError,setPendingError]=useState(false);
 async function loadPending(){try{setPending((await mutate<{email:string;expiresAt:string}|undefined>('users/me/email','GET'))??null);setPendingError(false);}catch{setPendingError(true);}}
 useEffect(()=>{void loadPending();const timer=window.setInterval(()=>void loadPending(),30000);return ()=>window.clearInterval(timer);},[]);

 async function run(path:string,payload:unknown,message:string,after?:()=>Promise<void>){
  if(guard.current)return;
  guard.current=true;setBusy(true);
  try{await mutate('users/me/'+path,'POST',payload);notify.success(message);setMode(null);if(after)await after();else await loadPending();}
  catch(e){notify.error(e instanceof Error?e.message:'Unable to complete request. Try again later.');}
  finally{guard.current=false;setBusy(false);}
 }
 if(!user)return null;
 return <section className="profile-card security-card">
  <h3>Account security</h3><p>Manage your sign-in details and protect your account.</p>
  {(['email','password'] as const).map(kind=><Dialog key={kind} open={mode===kind} onOpenChange={open=>{if(!guard.current)setMode(open?kind:null);}}>
   <div className="flex flex-wrap items-center gap-4 py-5 border-b last:border-b-0">
    {kind==='email'?<Mail size={22} aria-hidden/>:<LockKeyhole size={22} aria-hidden/>}
    <div className="flex-1 min-w-[150px] break-words"><strong>{kind==='email'?'Email address':'Password'}</strong>
     <p>{kind==='email'?user.email:'Manage your account password.'}</p>
     {kind==='email'&&(user.isEmailVerified?<span className="inline-flex items-center gap-1 text-emerald-600 text-sm"><CheckCircle2 size={15}/> Verified</span>:<span className="text-sm">Email not verified</span>)}
    </div>
    {kind==='email'&&!user.isEmailVerified&&<button type="button" className="button button-small" disabled={busy} onClick={()=>void run('verification',undefined,'Verification link requested.')}>Resend verification link</button>}
    <DialogTrigger asChild><button type="button" className="button account-outline" disabled={busy}>Change {kind}</button></DialogTrigger>
   </div>
   {kind==='email'&&pendingError&&<p role="status">Unable to check pending requests. <button type="button" onClick={()=>void loadPending()}>Retry</button></p>}
   {kind==='email'&&pending&&<div className="account-warning mb-4"><div className="flex-1 min-w-0 break-words"><strong>Email change pending</strong><p>{pending.email}</p><p>Confirm the link sent to your new address. Until then, use your current email. Your password stays the same.</p><small>Link expires {new Date(pending.expiresAt).toLocaleString()}.</small><div className="flex flex-wrap gap-2 mt-3"><button className="button account-outline" type="button" disabled={busy} onClick={()=>setMode('email')}>Request another link</button><button className="button account-outline" type="button" disabled={busy} onClick={async()=>{if(guard.current)return;guard.current=true;setBusy(true);try{await mutate('users/me/email','DELETE');setPending(null);notify.success('Email change cancelled.');}catch{notify.error('Unable to cancel request. Try again.');}finally{guard.current=false;setBusy(false);}}}>Cancel request</button></div></div></div>}
   <DialogContent className="account-dialog" onEscapeKeyDown={e=>{if(guard.current)e.preventDefault();}} onInteractOutside={e=>{if(guard.current)e.preventDefault();}}>
    <DialogHeader><DialogTitle>Change {kind}</DialogTitle><DialogDescription className="account-description">{kind==='email'?'Your current address stays active until you confirm the new one.':'You will need to sign in again after updating your password.'}</DialogDescription></DialogHeader>
    {mode===kind&&<SecurityForm kind={kind} accountEmail={user.email} initialEmail={kind==='email'?pending?.email:undefined} busy={busy} cancel={()=>setMode(null)} submit={(payload)=>void run(kind,payload,kind==='email'?'Confirmation link requested.':'Password changed. Please sign in again.',kind==='password'?logout:undefined)}/>}
   </DialogContent>
  </Dialog>)}
 </section>;
}
function SecurityForm({kind,accountEmail,initialEmail,busy,cancel,submit}:{kind:Mode;accountEmail:string;initialEmail?:string;busy:boolean;cancel:()=>void;submit:(payload:unknown)=>void}){
 const id=useId();
 const [current,setCurrent]=useState(''),[next,setNext]=useState(''),[confirm,setConfirm]=useState(''),[email,setEmail]=useState(initialEmail??'');
 const [error,setError]=useState(''),[visible,setVisible]=useState(false);
 function send(e:FormEvent){e.preventDefault();if(busy)return;setError('');
  if(!current.trim()||new TextEncoder().encode(current).length>72){setError('Enter your current password. If it is too long, check your entry.');return;}
  if(kind==='password'){
   if(passwordError(next)){setError(passwordError(next));return;}
   if(new TextEncoder().encode(next).length>72){setError('Choose a shorter password.');return;}
   if(next!==confirm){setError('Passwords must match.');return;}
   submit({currentPassword:current,newPassword:next});
  }else{
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())||email.trim().length>255){setError('Enter a valid email address.');return;}
   if(email.trim().toLowerCase()===accountEmail.toLowerCase()){setError('Enter a different email address.');return;}
   submit({currentPassword:current,email:email.trim()});
  }
 }
 return <form className="account-form" onSubmit={send} autoComplete="off">
  {kind==='email'&&<><div className="account-field"><label>Current email address</label><div className="account-readonly">{accountEmail}</div></div><div className="account-field"><label htmlFor={id+'-email'}>New email address</label><input id={id+'-email'} name="replacement-contact-address" type="email" autoComplete="off" required maxLength={255} value={email} placeholder="name@example.com" onChange={e=>setEmail(e.target.value)} disabled={busy}/><small>We will send a confirmation link to this address.</small></div><div className="account-warning"><ShieldCheck size={20}/><span>For your security, enter your current password to authorize this change.</span></div></>}
  <div className="account-field"><label htmlFor={id+'-current'}>Current password</label><div className="account-password-inline"><input id={id+'-current'} name="security-current-password" type={visible?"text":"password"} autoComplete="current-password" required maxLength={72} value={current} onChange={e=>setCurrent(e.target.value)} disabled={busy}/><button type="button" className="account-password-toggle" onClick={()=>setVisible(v=>!v)} aria-label={visible?"Hide password":"Show password"}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>
  {kind==='email'?<small>Your current email stays active until confirmation. Then sign in with your new email and existing password.</small>:<>
   <div className="account-field"><label htmlFor={id+'-new'}>New password</label><input id={id+'-new'} name="security-new-password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={next} onChange={e=>setNext(e.target.value)} disabled={busy}/><small>{passwordHint}</small></div>
   <div className="account-field"><label htmlFor={id+'-confirm'}>Confirm password</label><input id={id+'-confirm'} name="security-confirm-password" type="password" autoComplete="new-password" required maxLength={72} value={confirm} onChange={e=>setConfirm(e.target.value)} disabled={busy}/></div>
  </>}
  {error&&<p role="alert" className="account-error">{error}</p>}
  <div className="account-actions"><button type="button" className="button account-outline" onClick={cancel} disabled={busy}>Cancel</button><button type="submit" className="button" disabled={busy}>{busy?'Please wait…':kind==='email'?'Send confirmation link':'Update password'}</button></div>
 </form>;
}
