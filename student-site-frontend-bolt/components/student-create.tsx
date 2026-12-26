'use client';
import {passwordError,passwordHint} from '@/lib/password-policy';
import {useState} from 'react';
import {mutate} from '@/lib/api';
import {notify} from '@/lib/notifications';
import {Button} from '@/components/ui/button';
import {AccountDialog,AccountField,AccountActions} from '@/components/account-dialog';
import {Plus,Eye,EyeOff} from 'lucide-react';
export function StudentCreate({onSaved}:{onSaved:()=>Promise<unknown>}) {
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[show,setShow]=useState(false);
 function change(v:boolean){setOpen(v);setError('');setShow(false)}
 return <AccountDialog open={open} onOpenChange={change} busy={busy} title="Create student" description="Add a learner to JNS STUDY BANGLA. Email ownership will remain unverified." trigger={<Button className="account-primary" type="button"><Plus size={16} className="mr-2"/>Create student</Button>}>
 <form className="account-form" onSubmit={async e=>{e.preventDefault();if(busy)return;const form=new FormData(e.currentTarget);const password=String(form.get('password'));const firstName=String(form.get('firstName')).trim(),lastName=String(form.get('lastName')).trim();if(!firstName||!lastName){setError('Enter both names.');return}if(passwordError(password)){setError(passwordError(password));return;}setBusy(true);setError('');try{await mutate('admin/users','POST',{firstName,lastName,email:String(form.get('email')).trim(),password});notify.success('Student created');change(false);await onSaved();}catch(e){setError(e instanceof Error?e.message:'Unable to create student');}finally{setBusy(false);}}}>
 <div className="account-name-grid"><AccountField label="First name" id="student-first" name="firstName" required maxLength={100}/><AccountField label="Last name" id="student-last" name="lastName" required maxLength={100}/></div><AccountField label="Email address" id="student-email" name="email" type="email" required maxLength={255}/><div className="account-password"><AccountField label="Initial password" id="student-password" name="password" type={show?'text':'password'} autoComplete="new-password" required minLength={8} maxLength={72}/><Button type="button" variant="ghost" size="icon" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</Button></div><p className="account-description">{passwordHint}</p>{error&&<p className="account-error" role="alert">{error}</p>}<AccountActions busy={busy} onCancel={()=>change(false)} label="Create account"/></form></AccountDialog>;
}
