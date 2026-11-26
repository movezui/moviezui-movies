// src/types/blog.ts

export type BlogCategory =
  | "Gujarati Cinema"
  | "Bollywood"
  | "Regional Cinema"
  | "South Indian Cinema"
  | "Thriller & Mystery"
  | "Comedy"
  | "Drama"
  | "Movie Collections"
  | "Hidden Gems"
  | "Film Guides";

export interface BlogSection {
  id: string;
  heading: string;
  level?: 2 | 3;
  paragraphs: string[];
  movieSlugs?: string[];
  bulletPoints?: string[];
}

export interface BlogSource {
  label: string;
  url: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  tags: string[];
  coverImage: string;
  coverAlt: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  featured?: boolean;
  intro: string;
  selectionCriteria?: string;
  sections: BlogSection[];
  relatedMovieSlugs: string[];
  relatedBlogSlugs: string[];
  relatedGenres: string[];
  sources: BlogSource[];
  seoTitle?: string;
  seoDescription?: string;
}
