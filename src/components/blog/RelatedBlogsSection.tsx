// src/components/blog/RelatedBlogsSection.tsx
import { Link } from "react-router-dom";
import { BookOpen, ArrowRight } from "lucide-react";
import type { BlogPost } from "../../types/blog";
import BlogCard from "./BlogCard";

interface RelatedBlogsSectionProps {
  title?: string;
  subtitle?: string;
  posts: BlogPost[];
}

export default function RelatedBlogsSection({
  title = "Related Editorial Guides",
  subtitle = "Explore curated film guides and deep dives connected to this title.",
  posts,
}: RelatedBlogsSectionProps) {
  if (!posts || posts.length === 0) return null;

  return (
    <section className="space-y-6 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-1.5 h-6 bg-primary rounded-full" />
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-white tracking-tight flex items-center space-x-2">
              <BookOpen size={20} className="text-primary" />
              <span>{title}</span>
            </h2>
          </div>
          {subtitle && (
            <p className="mt-1.5 text-xs sm:text-sm text-secondary-text pl-3.5 max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>
        <Link
          to="/blog"
          className="inline-flex items-center space-x-1 text-xs sm:text-sm font-semibold text-primary hover:underline pl-3.5 sm:pl-0"
        >
          <span>All Editorial Articles</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
