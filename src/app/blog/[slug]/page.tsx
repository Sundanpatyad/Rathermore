import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogArticles } from "@/data/pages";
import { BlogDetailClient } from "@/components/pages/BlogDetailClient";

export function generateStaticParams() {
  return blogArticles.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = blogArticles.find((item) => item.slug === slug);
  if (!article) return { title: "Article — Rathermore" };
  return {
    title: `${article.title} — Rathermore`,
    description: article.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = blogArticles.findIndex((item) => item.slug === slug);
  if (idx === -1) notFound();
  const article = blogArticles[idx];
  const nextArticle = blogArticles[(idx + 1) % blogArticles.length];

  return <BlogDetailClient article={article} nextArticle={nextArticle} />;
}
