import { redirect } from 'next/navigation';

// Preserve existing article links while using the neutral article route.
export default function LegacyArticlePage({ params }: { params: { slug: string } }) {
  redirect(`/articles/${encodeURIComponent(params.slug)}`);
}
