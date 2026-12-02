import type { Metadata } from "next";
import { BlogClient } from "@/components/pages/BlogClient";

export const metadata: Metadata = {
  title: "Journal — Rathermore",
  description:
    "Insights on brand positioning, tactile web motion, and high-velocity creative testing.",
};

export default function BlogPage() {
  return <BlogClient />;
}
