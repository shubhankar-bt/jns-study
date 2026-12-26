"use client";
import {Button} from "@/components/ui/button";
import {Switch} from "@/components/ui/switch";
import {AccountDialog,AccountField,AccountActions} from "@/components/account-dialog";
import {StudentCreate} from "@/components/student-create";

import Link from "next/link";
import { ConfirmDelete } from "@/components/confirm-delete";
import { notify } from "@/lib/notifications";
import { usePathname } from "next/navigation";
import {
  Bell,
  Edit3,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { AdminSidebar, StatCard } from "@/components/site-shell";
import { AdminAccount } from "@/components/admin-account";
import { useEffect, useRef, useState } from "react";
import { adminGet, getAdminPosts, getCategories, mutate, uploadPdf, PageResponse, Post, Category, Attachment } from "@/lib/api";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * Shared presentation layout for administrative pages.
 *
 * Authentication and authorization are handled by
 * app/admin/layout.tsx.
 */
export function AdminLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="admin-page">
      <AdminSidebar />

      <section className="admin-main">
        <header className="admin-topbar">
          <h1>{title}</h1>

          <div className="admin-topbar-right">
            <ThemeToggle />

            <AdminAccount variant="topbar" />
          </div>
        </header>

        <div className="admin-main-content">{children}</div>
      </section>
    </main>
  );
}


export function PostsTable() {
 const [rows,setRows]=useState<Post[]>([]),[error,setError]=useState(''),[query,setQuery]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(true),[page,setPage]=useState(0),[pages,setPages]=useState(0),[category,setCategory]=useState(''),[categories,setCategories]=useState<Category[]>([]);
 const version=useRef(0);
 async function load(){const v=++version.current;setBusy(true);try{const params=new URLSearchParams({page:String(page),size:'20',q:query});if(status)params.set('status',status);if(category)params.set('category',category);const result=await adminGet<PageResponse<Post>>('posts?'+params);if(v!==version.current)return;setRows(result.content);setPages(result.totalPages);setError('');if(page>0&&page>=result.totalPages)setPage(Math.max(0,result.totalPages-1));}catch(e){if(v===version.current)setError(String(e));}finally{if(v===version.current)setBusy(false);}}
 useEffect(()=>{void getCategories().then(setCategories).catch(()=>{});},[]);
 useEffect(()=>{const timer=setTimeout(()=>void load(),250);return()=>{clearTimeout(timer);version.current++;};},[page,query,status,category]);
 async function remove(id:number){if(busy)return;setBusy(true);try{await mutate('posts/'+id,'DELETE');notify.success('Post deleted');await load();}catch(e){setError(String(e));}finally{setBusy(false);}}
 return <div className="admin-panel"><div className="admin-panel-header"><h2>Posts</h2><Link className="button button-small" href="/admin/posts/new">Create post</Link></div><div className="admin-filter-row"><input placeholder="Search posts" value={query} maxLength={255} onChange={e=>{setQuery(e.target.value);setPage(0);}}/><select value={status} onChange={e=>{setStatus(e.target.value);setPage(0);}}><option value="">All statuses</option>{['DRAFT','PUBLISHED','ARCHIVED'].map(s=><option key={s}>{s}</option>)}</select><select aria-label="Category" value={category} onChange={e=>{setCategory(e.target.value);setPage(0);}}><option value="">All categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>{error&&<p role="alert">{error}</p>}{busy?<p>Loading…</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map(p=><tr key={p.id}><td>{p.title}</td><td>{p.category.name}</td><td><span className={`status ${p.status.toLowerCase()}`}>{p.status.charAt(0)+p.status.slice(1).toLowerCase()}</span></td><td><div className="row-actions"><Link href={'/admin/posts/new?id='+p.id}>Edit</Link><ConfirmDelete disabled={busy} onConfirm={()=>void remove(p.id)}/></div></td></tr>)}</tbody></table>{!rows.length&&<p>No matching posts.</p>}</div>}<div className="flex items-center justify-between gap-3 p-4"><button className="button account-outline" disabled={busy||page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {pages? page+1:0} of {pages}</span><button className="button account-outline" disabled={busy||page+1>=pages} onClick={()=>setPage(p=>p+1)}>Next</button></div></div>;
}
type Student={id:number;email:string;firstName:string;lastName:string;role:string;active:boolean};
function StudentEditor({student,onSaved}:{student:Student;onSaved:()=>Promise<void>}){
 const [open,setOpen]=useState(false),[firstName,setFirst]=useState(student.firstName),[lastName,setLast]=useState(student.lastName),[active,setActive]=useState(student.active),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 if(student.role!=='ROLE_STUDENT')return null;
 function change(v:boolean){setOpen(v);setError('');setConfirmed(false);if(v){setFirst(student.firstName);setLast(student.lastName);setActive(student.active)}}
 return <AccountDialog open={open} onOpenChange={change} busy={busy} title="Edit student" description={student.email} trigger={<Button type="button" variant="outline" size="sm" className="account-outline">Edit student</Button>}><form className="account-form" onSubmit={async e=>{e.preventDefault();if(busy)return;if(!firstName.trim()||!lastName.trim()){setError('Enter both names.');return}if(student.active&&!active&&!confirmed){setError('Confirm account deactivation before saving.');return}setBusy(true);setError('');try{await mutate('admin/users/'+student.id,'PUT',{firstName:firstName.trim(),lastName:lastName.trim(),active});notify.success('Student updated');change(false);await onSaved();}catch(e){setError(String(e));}finally{setBusy(false);}}}>
 <div className="account-name-grid"><AccountField label="First name" id="edit-first" required maxLength={100} value={firstName} onChange={e=>setFirst(e.target.value)}/><AccountField label="Last name" id="edit-last" required maxLength={100} value={lastName} onChange={e=>setLast(e.target.value)}/></div><div className="account-switch"><div><label htmlFor="edit-active">Active account</label><p className="account-description">Allow this student to sign in.</p></div><Switch id="edit-active" checked={active} onCheckedChange={v=>{setActive(v);setConfirmed(false)}}/></div>{student.active&&!active&&<label className="account-warning"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I confirm that access will be disabled and refresh sessions revoked.</label>}{error&&<p className="account-error" role="alert">{error}</p>}<AccountActions busy={busy} onCancel={()=>change(false)} label="Save changes"/></form></AccountDialog>;
}
export function UsersTable(){
 const [q,setQ]=useState(''),[active,setActive]=useState(''),[page,setPage]=useState(0),[data,setData]=useState<PageResponse<Student>|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState('');const version=useRef(0);
 async function load(){const v=++version.current;setBusy(true);setError('');try{const params=new URLSearchParams({q,page:String(page),size:'20'});if(active)params.set('active',active);const result=await adminGet<PageResponse<Student>>('users?'+params);if(v===version.current){setData(result);if(page>0&&page>=result.totalPages)setPage(Math.max(0,result.totalPages-1));}}catch(e){if(v===version.current)setError(String(e));}finally{if(v===version.current)setBusy(false);}}
 useEffect(()=>{const timer=setTimeout(()=>void load(),250);return()=>{clearTimeout(timer);version.current++;};},[q,active,page]);
 return <div className="admin-panel"><div className="admin-panel-header"><h2>Registered users</h2><StudentCreate onSaved={load}/></div><div className="admin-filter-row"><input aria-label="Search users" placeholder="Search name or email" maxLength={120} value={q} onChange={e=>{setQ(e.target.value);setPage(0)}}/><select aria-label="Account status" value={active} onChange={e=>{setActive(e.target.value);setPage(0)}}><option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></select></div>{error?<p role="alert">{error}</p>:busy?<p role="status">Loading users…</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr>{['Name','Email','Role','Status','Actions'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{data?.content.map(u=><tr key={u.id}><td>{u.firstName} {u.lastName}</td><td>{u.email}</td><td>{u.role==='ROLE_ADMIN'?'Administrator':'Student'}</td><td><span className={`status ${u.active?'active':'inactive'}`}>{u.active?'Active':'Inactive'}</span></td><td><StudentEditor student={u} onSaved={load}/></td></tr>)}</tbody></table>{!data?.content.length&&<p className="empty-state">No matching users.</p>}</div>}<div className="flex items-center justify-between gap-3 p-4"><button className="button account-outline" disabled={busy||page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {data?.totalPages?page+1:0} of {data?.totalPages??0}</span><button className="button account-outline" disabled={busy||page+1>=(data?.totalPages??0)} onClick={()=>setPage(p=>p+1)}>Next</button></div></div>;
}
export function SimpleTable({type}:{type:'categories'|'attachments'|'users'}){
 const [categories,setCategories]=useState<Category[]>([]),[attachments,setAttachments]=useState<Attachment[]>([]),[users,setUsers]=useState<Student[]>([]),[posts,setPosts]=useState<Post[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[name,setName]=useState(''),[slug,setSlug]=useState(''),[id,setId]=useState<number|null>(null),[postId,setPostId]=useState(''),[url,setUrl]=useState(''),[file,setFile]=useState<File|null>(null);
 async function load(){try{if(type==='categories')setCategories(await getCategories());else if(type==='users')setUsers((await adminGet<PageResponse<Student>>('users')).content);else {setAttachments(await adminGet<Attachment[]>('attachments'));setPosts(await getAdminPosts());}}catch(e){setError(String(e));}}
 useEffect(()=>{void load();},[type]);
 async function save(e:React.FormEvent){e.preventDefault();const form=e.currentTarget as HTMLFormElement;setBusy(true);setError('');try{if(type==='categories')await mutate('categories'+(id?'/'+id:''),id?'PUT':'POST',{name,slug});else if(file){if(file.size>20*1024*1024)throw new Error('PDF must not exceed 20 MB');await uploadPdf(Number(postId),file,id??undefined);}else await mutate('attachments','POST',{postId:Number(postId),fileName:name,fileUrl:url,fileType:'application/pdf'});notify.success('Changes saved');form.reset();setName('');setSlug('');setUrl('');setFile(null);setId(null);await load();}catch(e){setError(String(e));}finally{setBusy(false);}}
 async function remove(id:number){if(busy)return;setBusy(true);try{await mutate(type+'/'+id,'DELETE');notify.success('Item deleted');await load();}catch(e){setError(String(e));}finally{setBusy(false);}}
 return <div className="admin-panel"><div className="admin-panel-header"><h2>{type==='categories'?'Manage categories':type==='attachments'?'Manage attachments':'Registered users'}</h2>{type==='users'&&<StudentCreate onSaved={load}/>}</div>{error&&<p role="alert">{error}</p>}{type!=='users'&&<form className="form-grid compact-admin-form" onSubmit={save}><div className="field"><label>Name</label><input maxLength={type==='categories'?100:255} required={type==='categories'||!file} value={name} onChange={e=>setName(e.target.value)}/></div>{type==='categories'?<div className="field"><label>Slug (optional, English letters/numbers/hyphens)</label><input maxLength={120} pattern="[a-z0-9\-]+" placeholder="Leave blank to generate automatically" value={slug} onChange={e=>setSlug(e.target.value)}/></div>:<><div className="field"><label>Post</label><select required disabled={!!id} value={postId} onChange={e=>setPostId(e.target.value)}><option value="">Choose post</option>{posts.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></div><div className="field"><label>PDF file (up to 20 MB)</label><input type="file" accept="application/pdf,.pdf" onChange={e=>setFile(e.target.files?.[0]??null)}/><label>Or existing PDF URL</label><input required={!file} disabled={!!file||!!id} type="url" maxLength={1000} value={url} onChange={e=>setUrl(e.target.value)}/></div></>}<button className="button" disabled={busy||(type==='attachments'&&!!id&&!file)}>{id?'Save changes':type==='categories'?'Add category':'Add attachment'}</button>{id&&<button type="button" onClick={()=>{setId(null);setName('');setSlug('');setFile(null);setUrl('');}}>Cancel edit</button>}</form>}<div className="admin-table-wrap"><table className="admin-table"><thead><tr>{(type==='categories'?['Name','Slug','Actions']:type==='attachments'?['File','Article','Actions']:['Name','Email','Role','Status','Actions']).map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{type==='categories'?categories.map(c=><tr key={c.id}><td>{c.name}</td><td>{c.slug}</td><td><div className="row-actions"><button onClick={()=>{setId(c.id);setName(c.name);setSlug(c.slug);}}>Edit</button> <ConfirmDelete disabled={busy} onConfirm={()=>void remove(c.id)}/></div></td></tr>):type==='attachments'?attachments.map(a=><tr key={a.id}><td>{a.fileName}</td><td>{posts.find(p=>p.id===a.postId)?.title}</td><td><div className="row-actions"><button disabled={busy} onClick={()=>{setId(a.id);setPostId(String(a.postId));setName(a.fileName);setFile(null);setUrl('');}}>Replace PDF</button><ConfirmDelete disabled={busy} onConfirm={()=>void remove(a.id)}/></div></td></tr>):users.map(u=><tr key={u.id}><td>{u.firstName} {u.lastName}</td><td>{u.email}</td><td>{u.role==='ROLE_ADMIN'?'Administrator':'Student'}</td><td><span className={`status ${u.active?'active':'inactive'}`}>{u.active?'Active':'Inactive'}</span></td><td><StudentEditor student={u} onSaved={load}/></td></tr>)}</tbody></table></div></div>;
}
