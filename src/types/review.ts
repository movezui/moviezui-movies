// src/types/review.ts

export type ReviewSentiment = "positive" | "mixed" | "negative";

export interface CriticReview {
  publication: string;
  criticName?: string;
  headline?: string;
  summary: string;
  sentiment?: ReviewSentiment;
  publishedAt?: string;
  url: string;
}

export type FurtherReadingArticleType =
  | "Cultural Essay"
  | "Festival Dispatch"
  | "Retrospective Essay"
  | "Themes & Analysis"
  | "Making-of Feature"
  | "Remake Comparison"
  | "Feature Analysis";

export interface FurtherReadingItem {
  publication: string;
  author?: string;
  headline: string;
  articleType: FurtherReadingArticleType;
  summary: string;
  publishedAt?: string;
  url: string;
}

export interface EditorialAnalysis {
  overview: string;
  storyAndNarrative: string;
  performances: string;
  directionAndCraft: string;
  technicalStrengths?: string;
  whatWorksWell: string[];
  weaknessesOrLimitations: string[];
  whoShouldWatch: string;
  verdict: string;
  researchBasisNote: string;
  updatedAt: string;
}

export type YouTubeVideoCategory = "critic-review" | "explainer-analysis";

export interface YouTubeReview {
  videoId: string;
  videoTitle: string;
  channelName: string;
  url: string;
  language?: string;
  videoCategory?: YouTubeVideoCategory;
  verificationStatus: "verified" | "unverified";
}

export interface MovieEditorialRecord {
  movieId: string;
  slug: string;
  editorialAnalysis?: EditorialAnalysis;
  criticReviews?: CriticReview[];
  furtherReading?: FurtherReadingItem[];
  youtubeReviews?: YouTubeReview[];
}
