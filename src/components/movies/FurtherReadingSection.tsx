// src/components/movies/FurtherReadingSection.tsx
import { ExternalLink, BookMarked } from "lucide-react";
import type { FurtherReadingItem } from "../../types/review";

interface FurtherReadingSectionProps {
  movieTitle: string;
  items: FurtherReadingItem[];
}

export default function FurtherReadingSection({
  movieTitle,
  items,
}: FurtherReadingSectionProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="space-y-4 pt-2">
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-1.5 h-5 bg-amber-400 rounded-full" />
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-white tracking-tight">
            Further Reading &amp; Cultural Context
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-secondary-text pl-3.5">
          Retrospective essays, making-of coverage, and thematic features on {movieTitle} from reputable publications (distinct from release-window film reviews).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-0 sm:pl-3.5">
        {items.map((item, idx) => (
          <article
            key={`${item.publication}-${idx}`}
            className="p-4 sm:p-5 rounded-2xl bg-card/70 border border-white/10 hover:border-amber-400/35 transition-all flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                    <BookMarked size={15} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      {item.publication}
                    </div>
                    {(item.author || item.publishedAt) && (
                      <div className="text-[11px] text-secondary-text truncate">
                        {[item.author, item.publishedAt].filter(Boolean).join(" • ")}
                      </div>
                    )}
                  </div>
                </div>
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border bg-amber-400/10 text-amber-300 border-amber-400/25">
                  {item.articleType}
                </span>
              </div>

              <h3 className="text-xs sm:text-sm font-semibold text-white/95 leading-snug">
                {item.headline}
              </h3>

              <p className="text-xs sm:text-sm text-secondary-text leading-relaxed font-light">
                {item.summary}
              </p>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-secondary-text/70">
                Editorial Context
              </span>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 text-xs font-semibold text-amber-300 hover:underline"
              >
                <span>Read Feature Article</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
