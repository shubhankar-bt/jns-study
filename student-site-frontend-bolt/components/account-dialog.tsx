'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ReactNode, InputHTMLAttributes } from 'react';
export function AccountDialog({open,onOpenChange,busy,title,description,trigger,children}:{open:boolean;onOpenChange:(v:boolean)=>void;busy:boolean;title:string;description:string;trigger:ReactNode;children:ReactNode}) {
 return <Dialog open={open} onOpenChange={v=>{if(!busy)onOpenChange(v)}}><DialogTrigger asChild>{trigger}</DialogTrigger><DialogContent className="account-dialog" onEscapeKeyDown={e=>{if(busy)e.preventDefault()}} onInteractOutside={e=>{if(busy)e.preventDefault()}}><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription className="account-description">{description}</DialogDescription></DialogHeader>{children}</DialogContent></Dialog>;
}
export function AccountField({label,id,...props}:InputHTMLAttributes<HTMLInputElement>&{label:string;id:string}) {return <div className="account-field"><label htmlFor={id}>{label}</label><Input id={id} {...props}/></div>}
export function AccountActions({busy,onCancel,label}:{busy:boolean;onCancel:()=>void;label:string}) {return <div className="account-actions"><Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancel</Button><Button type="submit" className="account-primary" disabled={busy}>{busy?'Saving…':label}</Button></div>}
