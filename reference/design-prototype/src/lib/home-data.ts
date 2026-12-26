import type { Article } from "@/types/content";

export const categories = [
  "Current Affairs",
  "National",
  "International",
  "Economy",
  "Banking",
  "Technology",
  "Sports",
  "Science",
  "Government Schemes",
];

export const featuredArticle: Article = {
  id: "digital-economy",
  category: "Economy",
  title: "India's Emerging Digital Economy: Key Developments You Should Know",
  excerpt:
    "A concise overview of the latest developments and their significance for competitive examinations.",
  publishedAt: "15 September 2026",
  readingTime: "5 min read",
  accent: "indigo",
};

export const latestArticles: Article[] = [
  {
    id: "growth-outlook",
    category: "Economy",
    title: "India's Economic Growth Outlook",
    excerpt: "Key indicators, policy signals and projections shaping India's near-term growth story.",
    publishedAt: "15 Sep 2026",
    readingTime: "4 min read",
    accent: "indigo",
  },
  {
    id: "policy-updates",
    category: "National",
    title: "Major National Policy Updates",
    excerpt: "A focused review of recent decisions and what they mean for your examination syllabus.",
    publishedAt: "15 Sep 2026",
    readingTime: "6 min read",
    accent: "amber",
  },
  {
    id: "international",
    category: "International",
    title: "Important International Developments",
    excerpt: "The global events, agreements and institutions that matter for this week's preparation.",
    publishedAt: "14 Sep 2026",
    readingTime: "5 min read",
    accent: "cyan",
  },
  {
    id: "technology-ai",
    category: "Technology",
    title: "Technology and AI: Latest Updates",
    excerpt: "Essential advances in artificial intelligence, digital policy and emerging technology.",
    publishedAt: "14 Sep 2026",
    readingTime: "4 min read",
    accent: "cyan",
  },
  {
    id: "banking-news",
    category: "Banking",
    title: "Banking and Financial Sector News",
    excerpt: "Important regulatory changes and financial developments, explained without the noise.",
    publishedAt: "13 Sep 2026",
    readingTime: "5 min read",
    accent: "indigo",
  },
  {
    id: "government-schemes",
    category: "Government Schemes",
    title: "Important Government Schemes",
    excerpt: "A practical summary of recent schemes, their objectives, beneficiaries and ministries.",
    publishedAt: "13 Sep 2026",
    readingTime: "7 min read",
    accent: "amber",
  },
];
