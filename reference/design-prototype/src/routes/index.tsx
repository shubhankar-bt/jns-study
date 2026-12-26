import { createFileRoute } from "@tanstack/react-router";
import { CategoryNavigation } from "@/components/home/CategoryNavigation";
import { FeaturedArticle } from "@/components/home/FeaturedArticle";
import { FinalCTA } from "@/components/home/FinalCTA";
import { Hero } from "@/components/home/Hero";
import { LatestArticles } from "@/components/home/LatestArticles";
import { StudyMaterials } from "@/components/home/StudyMaterials";
import { WhyJnsStudy } from "@/components/home/WhyJnsStudy";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JNS STUDY | Current Affairs & Exam Preparation" },
      { name: "description", content: "Daily current affairs, focused study materials and exam-ready knowledge for competitive examination preparation." },
      { property: "og:title", content: "JNS STUDY | Learn Better, Stay Ahead" },
      { property: "og:description", content: "A focused platform for daily current affairs and competitive exam preparation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <CategoryNavigation />
        <FeaturedArticle />
        <LatestArticles />
        <StudyMaterials />
        <WhyJnsStudy />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
