import Link from 'next/link';
import { ArrowRight, Check, Play, Sparkles } from 'lucide-react';

import { ArticleCard, CategoryPills } from '@/components/site-shell';
import { getCategories, findPosts, Post } from '@/lib/api';
import { Article } from '@/lib/mock-data';

function mapPostToArticle(post: Post): Article {
  const publishedDate = post.publishedAt ?? post.createdAt;

  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt ?? '',
    category: {
      id: post.category.id,
      name: post.category.name,
      slug: post.category.slug,
      description: '',
    },
    publishedAt: new Date(publishedDate).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    readingTime: `${Math.max(1, Math.ceil(post.content.trim().split(/\s+/).length / 200))} min read`,
  };
}

export default async function Home({searchParams}: {searchParams: {category?: string}}) {
  const [categories, postsPage] = await Promise.all([
    getCategories(),
    findPosts({category:searchParams.category, size:6}),
  ]);

  const selected = categories.find(c => c.slug === searchParams.category);
  const backendArticles = postsPage.content.filter(p => !selected || p.category.slug === selected.slug).map(mapPostToArticle);

  const featuredArticle = backendArticles[0];
  const latestArticles = backendArticles.slice(0, 6);

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">A better way to prepare</span>

            <h1>
              Master your future with <em>JNS STUDY BANGLA.</em>
            </h1>

            <p>
              Stay updated with daily current affairs, study materials, and
              focused learning resources designed to help you prepare smarter
              for competitive examinations.
            </p>

            <div className="hero-actions">
              <Link className="button" href="/articles">
                Start reading <ArrowRight size={16} />
              </Link>

              <Link
                className="button button-outline"
                href="/study-materials"
              >
                Explore materials
              </Link>
            </div>

            <div className="hero-trust">
              <span>
                <i />
                <Check size={14} />
                Daily current affairs
              </span>

              <span>
                <i />
                <Check size={14} />
                Exam-focused content
              </span>

              <span>
                <i />
                <Check size={14} />
                Regular updates
              </span>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-card-top">
              <span className="live-dot">
                <i />
                Learning library
              </span>

              <span>JNS STUDY BANGLA</span>
            </div>

            <div className="hero-note">
              <div className="hero-alpana-art" aria-hidden="true" />
              <small>Today’s focus</small>

              <h3>
                Small lessons.
                <br />
                Stronger preparation.
              </h3>

              <div className="hero-note-row">
                <span>
                  <Play size={12} fill="currentColor" />
                </span>
                Daily current affairs briefing
              </div>

              <div className="hero-note-row">
                <span>
                  <Sparkles size={13} />
                </span>
                Exam-ready explanations
              </div>
            </div>

          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Find your focus</span>
              <h2>Explore subjects</h2>
            </div>

            <Link className="text-link" href="/articles">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          <CategoryPills categories={categories} active={selected?.name ?? "All"} basePath="/" />
        </div>
      </section>

      {featuredArticle && (
        <section
          className="content-section"
          style={{ paddingTop: 0 }}
        >
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Start here</span>
                <h2>Featured reading</h2>
              </div>
            </div>

            <Link
              href={`/articles/${featuredArticle.slug}`}
              className="featured-card"
            >
              <div className="featured-main">
                <span className="category-label">
                  {featuredArticle.category.name}
                </span>

                <h2>{featuredArticle.title}</h2>

                <p>{featuredArticle.excerpt}</p>

                <div className="featured-meta">
                  <span>{featuredArticle.publishedAt}</span>

                  <span className="meta-dot" />

                  <span>{featuredArticle.readingTime}</span>

                  <ArrowRight size={17} />
                </div>
              </div>

              <div className="featured-visual">
                <span className="number">
                  {new Date(
                    featuredArticle.publishedAt,
                  ).getDate() || '06'}
                </span>
              </div>
            </Link>
          </div>
        </section>
      )}

      <section
        className="content-section"
        style={{ paddingTop: 20 }}
      >
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Keep learning</span>

              <h2>Latest articles</h2>

              <p>
                Fresh ideas and useful explainers for your daily study rhythm.
              </p>
            </div>

            <Link
              className="text-link"
              href="/articles"
            >
              Browse all <ArrowRight size={15} />
            </Link>
          </div>

          <div className="article-grid">
            {latestArticles.length > 0 ? (
              latestArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                />
              ))
            ) : (
              <p>No published articles in this subject yet.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}