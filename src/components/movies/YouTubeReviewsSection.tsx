// src/components/movies/YouTubeReviewsSection.tsx
import { useState } from "react";
import { Play, ExternalLink, Video, Film } from "lucide-react";
import type { YouTubeReview } from "../../types/review";

interface YouTubeReviewsSectionProps {
  movieTitle: string;
  reviews: YouTubeReview[];
}

export default function YouTubeReviewsSection({
  movieTitle,
  reviews,
}: YouTubeReviewsSectionProps) {
  const [activeIds, setActiveIds] = useState<Record<string, boolean>>({});
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});

  const verifiedReviews = (reviews || [])
    .filter((r) => r.verificationStatus === "verified")
    .slice(0, 2);

  if (verifiedReviews.length === 0) return null;

  const activatePlayer = (videoId: string) => {
    setActiveIds((prev) => ({ ...prev, [videoId]: true }));
  };

  const hasExplainers = verifiedReviews.some(
    (r) => r.videoCategory === "explainer-analysis"
  );
  const hasCriticReviews = verifiedReviews.some(
    (r) => !r.videoCategory || r.videoCategory === "critic-review"
  );

  const sectionHeading =
    hasCriticReviews && hasExplainers
      ? "YouTube Reviews & Video Commentary"
      : hasExplainers && !hasCriticReviews
        ? "YouTube Story Explanations & Commentary"
        : "YouTube Critic & Reviewer Perspectives";

  return (
    <section className="space-y-4 pt-2">
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-1.5 h-5 bg-red-500 rounded-full" />
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-white tracking-tight">
            {sectionHeading}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-secondary-text pl-3.5">
          Selected YouTube commentary on {movieTitle}. Critic reviews and story explainers are labeled separately, and opinions belong solely to the respective creators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-0 sm:pl-3.5">
        {verifiedReviews.map((review) => {
          const isLoaded = Boolean(activeIds[review.videoId]);
          const thumbFailed = Boolean(failedThumbs[review.videoId]);

          return (
            <div
              key={review.videoId}
              className="rounded-2xl overflow-hidden bg-card/80 border border-white/10 flex flex-col justify-between shadow-md"
            >
              {/* Responsive 16:9 Lazy-Loaded Facade / Player */}
              <div className="relative aspect-video w-full bg-black border-b border-white/10">
                {isLoaded ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${review.videoId}?autoplay=1&rel=0`}
                    title={`${review.videoTitle} — ${review.channelName}`}
                    className="absolute inset-0 w-full h-full border-0"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => activatePlayer(review.videoId)}
                    className="group relative w-full h-full block text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label={`Play YouTube review: ${review.videoTitle} by ${review.channelName}`}
                  >
                    {!thumbFailed ? (
                      <img
                        src={`https://img.youtube.com/vi/${review.videoId}/hqdefault.jpg`}
                        alt={`${review.videoTitle} thumbnail`}
                        loading="lazy"
                        onError={() =>
                          setFailedThumbs((prev) => ({ ...prev, [review.videoId]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-backgroundSecondary text-secondary-text">
                        <Film size={28} className="text-primary/50 mb-1" />
                        <span className="text-xs px-4 text-center">{review.videoTitle}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-red-600 group-hover:bg-red-500 text-white flex items-center justify-center shadow-xl transition-transform group-hover:scale-110">
                        <Play size={22} className="fill-white translate-x-0.5" />
                      </span>
                    </div>
                  </button>
                )}
              </div>

              {/* Metadata & Attribution */}
              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-secondary-text">
                    <span className="inline-flex items-center space-x-1.5 font-semibold text-primary">
                      <Video size={14} className="text-red-500" />
                      <span>{review.channelName}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                          review.videoCategory === "explainer-analysis"
                            ? "bg-amber-400/10 text-amber-300 border-amber-400/25"
                            : "bg-red-500/10 text-red-300 border-red-500/25"
                        }`}
                      >
                        {review.videoCategory === "explainer-analysis"
                          ? "Story Explainer & Recap"
                          : "Critic Review"}
                      </span>
                      {review.language && (
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px]">
                          {review.language}
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug">
                    {review.videoTitle}
                  </h3>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  {!isLoaded ? (
                    <button
                      type="button"
                      onClick={() => activatePlayer(review.videoId)}
                      className="text-xs font-semibold text-white hover:text-primary transition cursor-pointer"
                    >
                      Play Embed Here
                    </button>
                  ) : (
                    <span className="text-[11px] text-secondary-text">Playing embedded video</span>
                  )}
                  <a
                    href={review.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-red-400 hover:underline"
                  >
                    <span>Watch on YouTube</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
