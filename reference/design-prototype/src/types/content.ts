export type ArticleCategory =
  | "Economy"
  | "National"
  | "International"
  | "Technology"
  | "Banking"
  | "Government Schemes";

export interface Article {
  id: string;
  category: ArticleCategory;
  title: string;
  excerpt: string;
  publishedAt: string;
  readingTime: string;
  accent: "indigo" | "cyan" | "amber";
}
