
export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
};

export type Article = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  category: Category;
  publishedAt: string;
  readingTime: string;
  featured?: boolean;
  attachment?: {
    fileName: string;
    fileSize: string;
    fileUrl?: string;
  };
};

export const categories: Category[] = [
  {
    id: 1,
    name: 'Current Affairs',
    slug: 'current-affairs',
    description:
      'Important national and international developments for competitive examination preparation.',
  },
  {
    id: 2,
    name: 'Mathematics',
    slug: 'mathematics',
    description:
      'Clear concepts, shortcuts, and practice strategies for exam-ready mathematics.',
  },
  {
    id: 3,
    name: 'Science',
    slug: 'science',
    description:
      'Useful science notes and explainers built for quick, confident revision.',
  },
  {
    id: 4,
    name: 'History',
    slug: 'history',
    description:
      'Key events, movements, and personalities simplified for serious learners.',
  },
  {
    id: 5,
    name: 'Geography',
    slug: 'geography',
    description:
      'Build a stronger understanding of places, patterns, and the world around us.',
  },
  {
    id: 6,
    name: 'Polity',
    slug: 'polity',
    description:
      'Constitutional concepts and governance topics explained in plain language.',
  },
  {
    id: 7,
    name: 'Economy',
    slug: 'economy',
    description:
      'Follow the ideas and indicators that shape economies and everyday life.',
  },
];

export const articles: Article[] = [
  {
    id: 1,
    title: 'Daily Current Affairs — 6 September 2026',
    slug: 'daily-current-affairs-6-september-2026',
    excerpt:
      "Today's important current affairs for competitive examination preparation, with the context you need to remember them.",
    category: categories[0],
    publishedAt: '6 Sep 2026',
    readingTime: '8 min read',
    featured: true,
    attachment: {
      fileName: 'current_affairs_06_Sept_2026.pdf',
      fileSize: '2 MB',
      fileUrl:
        'https://storage.studentsite.com/assets/current_affairs_06_Sept_2026.pdf',
    },
  },
  {
    id: 2,
    title: 'Understanding India’s New Space Economy',
    slug: 'understanding-indias-new-space-economy',
    excerpt:
      'A concise look at the policy, private participation, and innovation shaping the next chapter of space exploration.',
    category: categories[0],
    publishedAt: '5 Sep 2026',
    readingTime: '6 min read',
  },
  {
    id: 3,
    title: 'The 20-minute revision method for difficult chapters',
    slug: '20-minute-revision-method',
    excerpt:
      'Turn large portions of your syllabus into smaller, repeatable study sessions that are easier to start and remember.',
    category: categories[1],
    publishedAt: '4 Sep 2026',
    readingTime: '5 min read',
  },
  {
    id: 4,
    title: 'Why monsoons matter beyond the weather forecast',
    slug: 'why-monsoons-matter-beyond-weather',
    excerpt:
      'Connect climate, agriculture, economy, and geography through one of the most important seasonal systems in India.',
    category: categories[4],
    publishedAt: '3 Sep 2026',
    readingTime: '7 min read',
  },
  {
    id: 5,
    title: 'Fundamental rights: a quick conceptual guide',
    slug: 'fundamental-rights-conceptual-guide',
    excerpt:
      'A clear overview of the rights every learner should understand before beginning deeper polity preparation.',
    category: categories[5],
    publishedAt: '2 Sep 2026',
    readingTime: '9 min read',
    attachment: {
      fileName: 'fundamental_rights_notes.pdf',
      fileSize: '1.4 MB',
    },
  },
  {
    id: 6,
    title: 'How inflation changes everyday decisions',
    slug: 'how-inflation-changes-everyday-decisions',
    excerpt:
      'Learn how inflation works, why it moves, and how to explain its impact with confidence in an exam.',
    category: categories[6],
    publishedAt: '1 Sep 2026',
    readingTime: '6 min read',
  },
  {
    id: 7,
    title: 'A simple map of the human nervous system',
    slug: 'simple-map-human-nervous-system',
    excerpt:
      'Remember the major parts and functions of the nervous system with an easy visual approach to science revision.',
    category: categories[2],
    publishedAt: '31 Aug 2026',
    readingTime: '5 min read',
  },
  {
    id: 8,
    title: 'The freedom movement in five turning points',
    slug: 'freedom-movement-five-turning-points',
    excerpt:
      'Five moments that help you see the broader arc of India’s freedom movement and its lasting ideas.',
    category: categories[3],
    publishedAt: '30 Aug 2026',
    readingTime: '8 min read',
  },
];

export const featuredArticle = articles[0];

export function getArticle(slug: string): Article {
  return (
    articles.find((article) => article.slug === slug) ??
    featuredArticle
  );
}

export function searchArticles(query: string): Article[] {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return articles;
  }

  return articles.filter((article) =>
    `${article.title} ${article.excerpt} ${article.category.name}`
      .toLowerCase()
      .includes(normalized),
  );
}