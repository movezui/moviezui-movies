// src/utils/schema.ts
import { SITE_CONFIG } from "../config/site";
import type { Movie } from "../types/movie";
import type { BlogPost } from "../types/blog";
import { isYoutubeFullMovieVerified } from "./indexing";

/**
 * Creates Schema.org Organization structured data for Moviezui
 */
export function createOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.siteUrl,
    logo: `${SITE_CONFIG.siteUrl}/logo.jpg`,
    description: SITE_CONFIG.description,
    contactPoint: {
      "@type": "ContactPoint",
      email: SITE_CONFIG.contact.email,
      contactType: "customer support",
    },
  };
}

/**
 * Creates Schema.org WebSite structured data with SearchAction
 */
export function createWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.siteUrl,
    description: SITE_CONFIG.description,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_CONFIG.siteUrl}/movies?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * Creates Schema.org BreadcrumbList structured data
 */
export function createBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_CONFIG.siteUrl}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}

/**
 * Creates Schema.org Movie structured data for individual movie detail pages.
 * Strict compliance: Verified fields only, no invented ratings or reviews.
 */
export function createMovieSchema(movie: Movie) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    description: movie.description,
    image: movie.poster.startsWith("http")
      ? movie.poster
      : `${SITE_CONFIG.siteUrl}${movie.poster.startsWith("/") ? movie.poster : `/${movie.poster}`}`,
    url: `${SITE_CONFIG.siteUrl}/movie/${movie.slug}`,
    datePublished: `${movie.releaseYear}`,
    inLanguage: movie.language,
    genre: movie.genres,
    director: {
      "@type": "Person",
      name: movie.director,
    },
    actor: movie.cast.map((actorName) => ({
      "@type": "Person",
      name: actorName,
    })),
  };

  // Include runtime if available
  if (movie.runtime) {
    schema.duration = `PT${movie.runtime}M`;
  }

  // Include trailer if available
  if (movie.trailerYoutubeId) {
    schema.trailer = {
      "@type": "VideoObject",
      name: `${movie.title} (${movie.releaseYear}) Trailer`,
      embedUrl: `https://www.youtube.com/embed/${movie.trailerYoutubeId}`,
      thumbnailUrl: `https://img.youtube.com/vi/${movie.trailerYoutubeId}/hqdefault.jpg`,
      description: `Preview trailer for ${movie.title} (${movie.releaseYear})`,
    };
  }

  return schema;
}

/**
 * Creates a Google VideoObject only when the YouTube full-movie listing is verified
 * and its real publication timestamp is available with an explicit timezone.
 */
export function createFullMovieVideoSchema(movie: Movie) {
  if (!isYoutubeFullMovieVerified(movie)) return undefined;
  const fullMovie = movie.youtubeFullMovie;
  if (!fullMovie) return undefined;

  const publishedAt = fullMovie.publishedAt;
  const isoDateTimeWithTimezone = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
  if (!publishedAt || !isoDateTimeWithTimezone.test(publishedAt) || Number.isNaN(Date.parse(publishedAt))) {
    return undefined;
  }

  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `${movie.title} (Full Movie)`,
    description: movie.description,
    thumbnailUrl: `https://img.youtube.com/vi/${fullMovie.videoId}/hqdefault.jpg`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${fullMovie.videoId}`,
    uploadDate: publishedAt,
  };
}

/**
 * Creates Schema.org Article structured data for Moviezui editorial blog guides.
 */
export function createArticleSchema(post: BlogPost) {
  const imageUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `${SITE_CONFIG.siteUrl}${post.coverImage.startsWith("/") ? post.coverImage : `/${post.coverImage}`}`;

  const articleUrl = `${SITE_CONFIG.siteUrl}/blog/${post.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    image: [imageUrl],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    articleSection: post.category,
    keywords: post.tags.join(", "),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE_CONFIG.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_CONFIG.siteUrl}/logo.jpg`,
      },
    },
  };
}

/**
 * Creates Schema.org Blog structured data for the Moviezui editorial listing page.
 */
export function createBlogSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Moviezui Editorial Blog",
    description:
      "Explore original cinema guides, Gujarati and South Indian watchlists, thriller recommendations, and film history on Moviezui.",
    url: `${SITE_CONFIG.siteUrl}/blog`,
  };
}
