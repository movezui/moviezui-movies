// src/components/blog/BlogCard.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, ArrowRight, BookOpen } from "lucide-react";
import type { BlogPost } from "../../types/blog";

interface BlogCardProps {
  post: BlogPost;
  featured?: boolean;
}

export default function BlogCard({ post, featured = false }: BlogCardProps) {
  const [imgError, setImgError] = useState(false);

  if (featured) {
    return (
      <article className="group rounded-3xl overflow-hidden bg-card border border-white/10 hover:border-primary/40 transition-all duration-300 shadow-xl grid grid-cols-1 lg:grid-cols-12">
        <Link
          to={`/blog/${post.slug}`}
          className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto bg-backgroundSecondary overflow-hidden block"
        >
          {!imgError ? (
            <img
              src={post.coverImage}
              alt={post.coverAlt}
              loading="eager"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-primary/40">
              <BookOpen size={48} />
            </div>
          )}
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-primary text-background text-[11px] font-bold uppercase tracking-wider shadow">
            Featured Guide
          </div>
        </Link>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-secondary-text">
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-semibold">
                {post.category}
              </span>
              <span className="inline-flex items-center space-x-1">
                <Calendar size={13} className="text-primary" />
                <span>{post.publishedAt}</span>
              </span>
              <span className="inline-flex items-center space-x-1">
                <Clock size={13} className="text-primary" />
                <span>{post.readingTimeMinutes} min read</span>
              </span>
            </div>

            <Link to={`/blog/${post.slug}`} className="block">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white group-hover:text-primary transition-colors leading-tight">
                {post.title}
              </h2>
            </Link>

            <p className="text-sm sm:text-base text-secondary-text leading-relaxed font-light">
              {post.excerpt}
            </p>
          </div>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-secondary-text">By {post.author}</span>
            <Link
              to={`/blog/${post.slug}`}
              className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-background font-bold transition shadow-md"
            >
              <span>Read Article</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group rounded-2xl overflow-hidden bg-card border border-white/5 hover:border-primary/40 transition-all duration-300 shadow-md flex flex-col h-full">
      <Link
        to={`/blog/${post.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-backgroundSecondary block"
      >
        {!imgError ? (
          <img
            src={post.coverImage}
            alt={post.coverAlt}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4 text-primary/40">
            <BookOpen size={36} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-80" />
        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/80 text-primary border border-primary/25 backdrop-blur-sm">
          {post.category}
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center space-x-3 text-[11px] text-secondary-text">
            <span className="inline-flex items-center space-x-1">
              <Calendar size={12} className="text-primary" />
              <span>{post.publishedAt}</span>
            </span>
            <span className="inline-flex items-center space-x-1">
              <Clock size={12} className="text-primary" />
              <span>{post.readingTimeMinutes} min read</span>
            </span>
          </div>

          <Link to={`/blog/${post.slug}`} className="block">
            <h3 className="font-heading font-bold text-lg text-white group-hover:text-primary transition-colors line-clamp-2 leading-snug">
              {post.title}
            </h3>
          </Link>

          <p className="text-xs sm:text-sm text-secondary-text line-clamp-3 leading-relaxed font-light">
            {post.excerpt}
          </p>
        </div>

        <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
          <span className="text-secondary-text/80">{post.author}</span>
          <Link
            to={`/blog/${post.slug}`}
            className="inline-flex items-center space-x-1 text-primary font-semibold hover:underline"
          >
            <span>Read</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}
