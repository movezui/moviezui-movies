// src/pages/BlogDetail.tsx
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  List,
  UserCheck,
  Tag,
} from "lucide-react";
import SEO from "../components/common/SEO";
import MovieCard from "../components/movies/MovieCard";
import RelatedBlogsSection from "../components/blog/RelatedBlogsSection";
import { blogs } from "../data/blogs";
import { movies } from "../data/movies";
import { createArticleSchema, createBreadcrumbSchema } from "../utils/schema";

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [imgError, setImgError] = useState(false);

  const post = blogs.find((b) => b.slug === slug);

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-6">
        <SEO
          title="Article Not Found"
          description="The requested editorial article could not be found on Moviezui."
          noindex={true}
          nofollow={true}
        />
        <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-secondary-text">
          <BookOpen size={36} />
        </div>
        <h1 className="text-3xl font-extrabold font-heading text-white">Article Not Found</h1>
        <p className="text-secondary-text max-w-md mx-auto">
          We could not find the article you were looking for. Explore our editorial guides and curated movie lists below.
        </p>
        <div>
          <Link
            to="/blog"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-primary text-background font-bold text-sm hover:bg-primary/90 transition shadow-lg"
          >
            <ArrowLeft size={16} />
            <span>Back to Moviezui Blog</span>
          </Link>
        </div>
      </div>
    );
  }

  const relatedMovies = post.relatedMovieSlugs
    .map((mSlug) => movies.find((m) => m.slug === mSlug))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const relatedPosts = post.relatedBlogSlugs
    .map((bSlug) => blogs.find((b) => b.slug === bSlug && b.slug !== post.slug))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const articleSchema = createArticleSchema(post);
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  const showToc = post.sections.length >= 3;

  return (
    <div className="pb-16 space-y-12">
      <SEO
        title={post.seoTitle || post.title}
        description={post.seoDescription || post.excerpt}
        canonicalPath={`/blog/${post.slug}`}
        ogImage={post.coverImage}
        ogType="article"
        schema={[articleSchema, breadcrumbSchema]}
      />

      {/* Breadcrumb Bar */}
      <div className="pt-6 pb-3 border-b border-white/5 bg-backgroundSecondary/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-2 text-xs text-secondary-text overflow-hidden">
            <Link to="/" className="hover:text-primary transition shrink-0">Home</Link>
            <span className="shrink-0">/</span>
            <Link to="/blog" className="hover:text-primary transition shrink-0">Blog</Link>
            <span className="shrink-0">/</span>
            <Link
              to={`/blog?category=${encodeURIComponent(post.category)}`}
              className="hover:text-primary transition shrink-0"
            >
              {post.category}
            </Link>
            <span className="shrink-0">/</span>
            <span className="text-white font-medium truncate">{post.title}</span>
          </nav>
        </div>
      </div>

      {/* Main Article Container */}
      <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Article Header */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/blog?category=${encodeURIComponent(post.category)}`}
              className="px-3 py-1 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-bold uppercase tracking-wider hover:bg-primary/20 transition"
            >
              {post.category}
            </Link>
            <span className="inline-flex items-center space-x-1.5 text-xs text-secondary-text">
              <Clock size={13} className="text-primary" />
              <span>{post.readingTimeMinutes} min read</span>
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight leading-tight">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-secondary-text font-light leading-relaxed max-w-3xl">
            {post.excerpt}
          </p>

          {/* Attribution & Dates */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/10 text-xs text-secondary-text">
            <span className="inline-flex items-center space-x-1.5 text-white font-medium">
              <UserCheck size={14} className="text-primary" />
              <span>By {post.author}</span>
            </span>
            <span className="inline-flex items-center space-x-1.5">
              <Calendar size={14} className="text-primary" />
              <span>Published: {post.publishedAt}</span>
            </span>
            {post.updatedAt && post.updatedAt !== post.publishedAt && (
              <span>Updated: {post.updatedAt}</span>
            )}
            <Link to="/editorial-policy" className="text-primary hover:underline">
              Editorial Standards
            </Link>
          </div>
        </header>

        {/* Cover Image */}
        <div className="relative aspect-[16/9] max-h-[460px] w-full rounded-3xl overflow-hidden bg-card border border-white/10 shadow-2xl">
          {!imgError ? (
            <img
              src={post.coverImage}
              alt={post.coverAlt}
              loading="eager"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-backgroundSecondary text-primary/40">
              <BookOpen size={48} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Intro & Selection Criteria */}
        <div className="space-y-5 max-w-3xl">
          <p className="text-base sm:text-lg text-white/90 leading-relaxed font-light">
            {post.intro}
          </p>

          {post.selectionCriteria && (
            <div className="p-5 rounded-2xl bg-primary/5 border border-primary/20 space-y-1.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-primary font-heading">
                Selection Criteria &amp; Methodology
              </h2>
              <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
                {post.selectionCriteria}
              </p>
            </div>
          )}
        </div>

        {/* Table of Contents */}
        {showToc && (
          <nav
            aria-label="Table of Contents"
            className="max-w-3xl p-5 rounded-2xl bg-card/70 border border-white/10 space-y-3"
          >
            <h2 className="text-xs font-bold uppercase tracking-wider text-white font-heading flex items-center space-x-2">
              <List size={15} className="text-primary" />
              <span>In This Guide</span>
            </h2>
            <ol className="space-y-1.5 text-xs sm:text-sm text-secondary-text list-decimal pl-5">
              {post.sections.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="hover:text-primary transition">
                    {sec.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Structured Article Sections */}
        <div className="space-y-10 max-w-4xl">
          {post.sections.map((section) => {
            const sectionMovies = (section.movieSlugs || [])
              .map((mSlug) => movies.find((m) => m.slug === mSlug))
              .filter((m): m is NonNullable<typeof m> => Boolean(m));

            return (
              <section key={section.id} id={section.id} className="space-y-4 scroll-mt-24">
                {section.level === 3 ? (
                  <h3 className="text-xl sm:text-2xl font-bold font-heading text-white">
                    {section.heading}
                  </h3>
                ) : (
                  <h2 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center space-x-2.5">
                    <span className="w-1.5 h-6 bg-primary rounded-full shrink-0" />
                    <span>{section.heading}</span>
                  </h2>
                )}

                <div className="space-y-3 text-sm sm:text-base text-secondary-text leading-relaxed font-light max-w-3xl">
                  {section.paragraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                {section.bulletPoints && section.bulletPoints.length > 0 && (
                  <ul className="space-y-2 text-sm text-white/90 max-w-3xl pl-1">
                    {section.bulletPoints.map((pt, idx) => (
                      <li key={idx} className="flex items-start space-x-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                        <span className="leading-relaxed">{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {sectionMovies.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                    {sectionMovies.map((m) => (
                      <MovieCard key={m.id} movie={m} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Related Genres */}
        {post.relatedGenres.length > 0 && (
          <section className="pt-6 border-t border-white/10 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white font-heading flex items-center space-x-2">
              <Tag size={15} className="text-primary" />
              <span>Explore Related Genres</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {post.relatedGenres.map((g) => (
                <Link
                  key={g}
                  to={`/movies?genre=${encodeURIComponent(g)}`}
                  className="px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold hover:bg-primary/20 transition"
                >
                  {g} Movies
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Featured Catalog Movies Summary */}
        {relatedMovies.length > 0 && (
          <section className="pt-6 border-t border-white/10 space-y-5">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                Films Covered in This Guide
              </h2>
              <p className="text-xs sm:text-sm text-secondary-text">
                Open any Moviezui title page for full cast details, editorial notes, and streaming availability.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {relatedMovies.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          </section>
        )}

        {/* Sources & References */}
        {post.sources.length > 0 && (
          <section className="p-5 sm:p-6 rounded-2xl bg-card/60 border border-white/10 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white font-heading">
              Sources &amp; References
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-secondary-text">
              {post.sources.map((src, idx) => (
                <li key={idx}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 text-primary hover:underline"
                  >
                    <span>{src.label}</span>
                    <ExternalLink size={12} />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Related Blog Articles */}
        {relatedPosts.length > 0 && (
          <RelatedBlogsSection
            title="Continue Reading"
            subtitle="More researched guides and curated cinema lists from Moviezui Editorial."
            posts={relatedPosts}
          />
        )}

        <div className="pt-4">
          <Link
            to="/blog"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-card hover:bg-card/80 border border-white/10 hover:border-primary/40 text-sm font-semibold text-white transition"
          >
            <ArrowLeft size={15} className="text-primary" />
            <span>Back to All Articles</span>
          </Link>
        </div>
      </article>
    </div>
  );
}
