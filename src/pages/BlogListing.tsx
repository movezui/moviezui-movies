// src/pages/BlogListing.tsx
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BookOpen, Search, X, Sparkles, Tag } from "lucide-react";
import SEO from "../components/common/SEO";
import BlogCard from "../components/blog/BlogCard";
import { blogs } from "../data/blogs";
import { createBlogSchema, createBreadcrumbSchema } from "../utils/schema";

const PAGE_SIZE = 9;

export default function BlogListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("q") || "";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Only show non-empty categories
  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of blogs) {
      counts.set(post.category, (counts.get(post.category) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, []);

  const featuredPost = useMemo(() => {
    return blogs.find((b) => b.featured) || blogs[0];
  }, []);

  const filteredPosts = useMemo(() => {
    let list = [...blogs].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    if (selectedCategory) {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [selectedCategory, searchTerm]);

  const showFeaturedSpotlight =
    Boolean(featuredPost) && !selectedCategory && !searchTerm.trim();

  const gridPosts = useMemo(() => {
    const base = showFeaturedSpotlight
      ? filteredPosts.filter((p) => p.slug !== featuredPost?.slug)
      : filteredPosts;
    return base.slice(0, visibleCount);
  }, [filteredPosts, showFeaturedSpotlight, featuredPost, visibleCount]);

  const totalGridAvailable = showFeaturedSpotlight
    ? filteredPosts.filter((p) => p.slug !== featuredPost?.slug).length
    : filteredPosts.length;

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
    const next = new URLSearchParams(searchParams);
    if (category) next.set("category", category);
    else next.delete("category");
    setSearchParams(next);
  };

  const handleSearchChange = (q: string) => {
    setSearchTerm(q);
    setVisibleCount(PAGE_SIZE);
    const next = new URLSearchParams(searchParams);
    if (q) next.set("q", q);
    else next.delete("q");
    setSearchParams(next);
  };

  const handleReset = () => {
    setSelectedCategory("");
    setSearchTerm("");
    setVisibleCount(PAGE_SIZE);
    setSearchParams(new URLSearchParams());
  };

  const blogSchema = createBlogSchema();
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ]);

  return (
    <div className="space-y-12 pb-16">
      <SEO
        title="Moviezui Editorial Blog – Film Guides, Curated Lists & Cinema Essays"
        description="Explore original cinema guides, Gujarati and South Indian watchlists, thriller recommendations, and film history on Moviezui."
        canonicalPath="/blog"
        schema={[blogSchema, breadcrumbSchema]}
      />

      {/* Editorial Hero */}
      <section className="relative py-14 sm:py-20 border-b border-white/5 bg-gradient-to-b from-backgroundSecondary/80 via-background to-background overflow-hidden">
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
            <BookOpen size={14} />
            <span>Moviezui Editorial Publication</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-heading text-white tracking-tight">
            Cinema Guides, Curated Lists &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-yellow-300 to-amber-500">
              Discovery Essays
            </span>
          </h1>
          <p className="text-sm sm:text-lg text-secondary-text max-w-2xl mx-auto font-light leading-relaxed">
            Researched viewing guides across Gujarati cinema, Hindi classics, South Indian thrillers, and world cinema—written to help you pick your next great watch with context.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Search & Category Controls */}
        <div className="bg-card/70 border border-white/10 p-4 sm:p-6 rounded-2xl shadow-lg space-y-4">
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-text pointer-events-none" />
            <input
              type="text"
              placeholder="Search articles by topic, cinema industry, or movie..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-11 pr-10 py-3 rounded-xl bg-backgroundSecondary text-white placeholder-secondary-text border border-white/10 focus:outline-none focus:border-primary text-sm transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-secondary-text hover:text-white"
                aria-label="Clear article search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleCategoryChange("")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border cursor-pointer ${
                !selectedCategory
                  ? "bg-primary text-background border-primary"
                  : "bg-backgroundSecondary text-secondary-text border-white/10 hover:text-white hover:border-white/25"
              }`}
            >
              All Articles ({blogs.length})
            </button>
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleCategoryChange(cat.name)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border cursor-pointer inline-flex items-center space-x-1.5 ${
                    active
                      ? "bg-primary text-background border-primary"
                      : "bg-backgroundSecondary text-secondary-text border-white/10 hover:text-white hover:border-white/25"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`text-[10px] px-1.5 rounded-full ${
                      active ? "bg-black/20 text-background" : "bg-white/10 text-secondary-text"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Blog Spotlight */}
        {showFeaturedSpotlight && featuredPost && (
          <section className="space-y-4">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Sparkles size={14} className="fill-primary" />
              <span>Editor&apos;s Pick</span>
            </div>
            <BlogCard post={featuredPost} featured={true} />
          </section>
        )}

        {/* Latest / Filtered Articles Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center space-x-2">
              <div className="w-1.5 h-5 bg-primary rounded-full" />
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                {selectedCategory ? `${selectedCategory} Articles` : "Latest Film Guides"}
              </h2>
            </div>
            <span className="text-xs text-secondary-text">
              {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
            </span>
          </div>

          {gridPosts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post) => (
                  <BlogCard key={post.slug} post={post} />
                ))}
              </div>

              {visibleCount < totalGridAvailable && (
                <div className="pt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="px-7 py-3 rounded-xl bg-primary hover:bg-primary/90 text-background font-bold text-sm transition shadow-lg cursor-pointer"
                  >
                    Load More Articles
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="py-16 text-center bg-card/40 rounded-2xl border border-white/5 p-8 max-w-lg mx-auto space-y-4">
              <BookOpen size={32} className="mx-auto text-primary/50" />
              <h3 className="text-lg font-bold text-white font-heading">No matching articles</h3>
              <p className="text-sm text-secondary-text">
                Try clearing your search query or selecting another editorial category.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 rounded-xl bg-primary text-background font-semibold text-sm hover:bg-primary/90 transition cursor-pointer"
              >
                Show All Articles
              </button>
            </div>
          )}
        </section>

        {/* Related Categories Overview */}
        <section className="p-6 rounded-2xl bg-backgroundSecondary/60 border border-white/5 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white font-heading flex items-center space-x-2">
            <Tag size={15} className="text-primary" />
            <span>Explore Topics</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {availableCategories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => handleCategoryChange(cat.name)}
                className="px-3 py-1.5 rounded-lg bg-card border border-white/10 hover:border-primary/40 text-xs text-white/90 hover:text-primary transition cursor-pointer"
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
