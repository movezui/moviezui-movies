// src/utils/indexing.ts
import type { Movie } from "../types/movie";
import type { MovieEditorialRecord } from "../types/review";

/**
 * Returns true only when a YouTube full-movie record has been explicitly
 * verified for playback, embeddability, and rights authorization.
 */
export function isYoutubeFullMovieVerified(movie: Movie): boolean {
  return movie.youtubeFullMovie?.verificationStatus === "verified";
}

/**
 * Objective per-record indexability check.
 * Preserves Phase 1's 10 complete flagship movie pages and allows promotion only
 * when a movie record gains substantial original editorial analysis plus at
 * least one verified external critic source (never unverified full-movie embeds).
 */
export function isMovieIndexable(
  movie: Movie,
  editorial?: MovieEditorialRecord
): boolean {
  const descWords = movie.description
    ? movie.description.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const hasEditorialOverview = descWords >= 80;
  const hasEditorialCommentary = Boolean(
    movie.worthWatching && movie.worthWatching.trim().length > 0
  );
  const hasEditorialDetails = Boolean(
    (movie.highlights && movie.highlights.length > 0) ||
      (movie.faq && movie.faq.length > 0)
  );
  const hasLocalPoster = movie.poster.startsWith("/");
  const hasSafeYoutubeStatus =
    !movie.youtubeFullMovie || isYoutubeFullMovieVerified(movie);

  const passesPhase1Baseline =
    hasEditorialOverview &&
    hasEditorialCommentary &&
    hasEditorialDetails &&
    hasLocalPoster;

  const passesPhase2Editorial = Boolean(
    editorial?.editorialAnalysis &&
      editorial.criticReviews &&
      editorial.criticReviews.length >= 1 &&
      hasLocalPoster &&
      hasSafeYoutubeStatus
  );

  return passesPhase1Baseline || passesPhase2Editorial;
}
