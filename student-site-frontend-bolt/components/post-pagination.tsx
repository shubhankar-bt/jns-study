import Link from 'next/link';
import type { PageResponse } from '@/lib/api';
export function PostPagination({page, basePath, params}: {page: PageResponse<unknown>; basePath: string; params?: Record<string, string | undefined>}) {
 if (page.totalPages <= 1) return null;
 function href(number: number) { const query = new URLSearchParams(); Object.entries(params ?? {}).forEach(([key,value]) => {if(value) query.set(key,value);});query.set('page',String(number+1));return `${basePath}?${query}`;}
 return <nav aria-label="Article pagination" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:16,margin:'36px 0'}}>
 {page.first ? <span aria-disabled="true">Previous</span> : <Link className="button button-outline" href={href(page.number-1)}>Previous</Link>}
 <span role="status">Page {page.number+1} of {page.totalPages}</span>
 {page.last ? <span aria-disabled="true">Next</span> : <Link className="button button-outline" href={href(page.number+1)}>Next</Link>}
 </nav>;
}
