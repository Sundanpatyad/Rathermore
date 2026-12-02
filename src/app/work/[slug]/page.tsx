import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { workCaseStudies } from "@/data/pages";
import { WorkDetailClient } from "@/components/pages/WorkDetailClient";

export function generateStaticParams() {
  return workCaseStudies.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = workCaseStudies.find((item) => item.slug === slug);
  if (!project) return { title: "Case Study — Rathermore" };
  return {
    title: `${project.title} — Rathermore`,
    description: project.summary,
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = workCaseStudies.findIndex((item) => item.slug === slug);
  if (idx === -1) notFound();
  const project = workCaseStudies[idx];
  const nextProject = workCaseStudies[(idx + 1) % workCaseStudies.length];

  return <WorkDetailClient project={project} nextProject={nextProject} />;
}
