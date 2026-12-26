'use client';
import {useState} from 'react';
import {mutate, type UserProfile} from '@/lib/api';
import {notify} from '@/lib/notifications';
import {Button} from '@/components/ui/button';
import {AccountDialog,AccountField,AccountActions} from '@/components/account-dialog';
export function ProfileEditor({user,onSaved}:{user:UserProfile;onSaved:()=>Promise<unknown>}) {
 const [open,setOpen]=useState(false),[firstName,setFirst]=useState(user.firstName??''),[lastName,setLast]=useState(user.lastName??''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 function change(v:boolean){setOpen(v);setError('');if(v){setFirst(user.firstName??'');setLast(user.lastName??'')}}
 return <AccountDialog open={open} onOpenChange={change} busy={busy} title="Edit profile" description="Update your personal information." trigger={<Button type="button" variant="outline" className="account-outline">Edit profile</Button>}><form className="account-form" onSubmit={async e=>{e.preventDefault();if(busy)return;if(!firstName.trim()||!lastName.trim()){setError('Enter both names.');return}setBusy(true);setError('');try{await mutate('users/me','PUT',{firstName:firstName.trim(),lastName:lastName.trim()});notify.success('Profile updated');change(false);await onSaved();}catch(e){setError(e instanceof Error?e.message:'Unable to update profile');}finally{setBusy(false);}}}>
 <AccountField label="First name" id="profile-first" required maxLength={100} autoComplete="given-name" value={firstName} onChange={e=>setFirst(e.target.value)}/><AccountField label="Last name" id="profile-last" required maxLength={100} autoComplete="family-name" value={lastName} onChange={e=>setLast(e.target.value)}/>{error&&<p className="account-error" role="alert">{error}</p>}<AccountActions busy={busy} onCancel={()=>change(false)} label="Save changes"/></form></AccountDialog>;
}
