import type {Post} from './api';
import type {Article} from './mock-data';
export function fileSizeLabel(size: number | null | undefined): string {
  if (size == null || !Number.isFinite(size) || size <= 0) return '';
  return size < 1024 ? `${size} B` : size < 1048576 ? `${(size/1024).toFixed(1)} KB` : `${(size/1048576).toFixed(1)} MB`;
}
export function toArticle(post: Post): Article {
  return {id:post.id,title:post.title,slug:post.slug,excerpt:post.excerpt ?? '',category:{...post.category,description:''},publishedAt:new Date(post.publishedAt ?? post.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),readingTime:`${Math.max(1,Math.ceil(post.content.trim().split(/\s+/).length/200))} min read`};
}
