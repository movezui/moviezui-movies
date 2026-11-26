// src/components/movies/CriticReviewsSection.tsx
import { ExternalLink, Newspaper } from "lucide-react";
import type { CriticReview, ReviewSentiment } from "../../types/review";

interface CriticReviewsSectionProps {
  movieTitle: string;
  reviews: CriticReview[];
}

function getSentimentBadge(sentiment?: ReviewSentiment) {
  switch (sentiment) {
    case "positive":
      return { label: "Positive", style: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" };
    case "mixed":
      return { label: "Mixed", style: "bg-amber-500/10 text-amber-300 border-amber-500/25" };
    case "negative":
      return { label: "Negative", style: "bg-red-500/10 text-red-400 border-red-500/25" };
    default:
      return null;
  }
}

function formatDisplayHeadline(headline: string): string {
  const trimmed = headline.trim();
  const colonIdx = trimmed.indexOf(":");
  if (colonIdx > 0) {
    const left = trimmed.slice(0, colonIdx).trim();
    const right = trimmed.slice(colonIdx + 1).trim();
    if (left.toLowerCase() === right.toLowerCase()) {
      return left;
    }
  }
  return trimmed;
}

export default function CriticReviewsSection({
  movieTitle,
  reviews,
}: CriticReviewsSectionProps) {
  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="space-y-4 pt-2">
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-1.5 h-5 bg-primary rounded-full" />
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-white tracking-tight">
            Critic Reviews &amp; Sources
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-secondary-text pl-3.5">
          Original Moviezui summaries of published critic viewpoints on {movieTitle}, with direct links to each original source.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-0 sm:pl-3.5">
        {reviews.map((rev, idx) => {
          const sentiment = getSentimentBadge(rev.sentiment);
          return (
            <article
              key={`${rev.publication}-${idx}`}
              className="p-4 sm:p-5 rounded-2xl bg-card/80 border border-white/10 hover:border-primary/35 transition-all flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                      <Newspaper size={15} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {rev.publication}
                      </div>
                      {(rev.criticName || rev.publishedAt) && (
                        <div className="text-[11px] text-secondary-text truncate">
                          {[rev.criticName, rev.publishedAt].filter(Boolean).join(" • ")}
                        </div>
                      )}
                    </div>
                  </div>
                  {sentiment && (
                    <span
                      className={`shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${sentiment.style}`}
                    >
                      {sentiment.label}
                    </span>
                  )}
                </div>

                {rev.headline && (
                  <h3 className="text-xs sm:text-sm font-semibold text-white/95 leading-snug">
                    {formatDisplayHeadline(rev.headline)}
                  </h3>
                )}

                <p className="text-xs sm:text-sm text-secondary-text leading-relaxed font-light">
                  {rev.summary}
                </p>
              </div>

              <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-secondary-text/70">
                  Summary by Moviezui
                </span>
                <a
                  href={rev.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <span>Read Original Review</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
