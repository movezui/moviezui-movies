// src/components/movies/EditorialAnalysisSection.tsx
import { BookOpen, CheckCircle2, AlertCircle, Users, Award } from "lucide-react";
import type { EditorialAnalysis } from "../../types/review";

interface EditorialAnalysisSectionProps {
  movieTitle: string;
  analysis: EditorialAnalysis;
}

export default function EditorialAnalysisSection({
  movieTitle,
  analysis,
}: EditorialAnalysisSectionProps) {
  return (
    <section className="space-y-6 p-5 sm:p-7 rounded-2xl bg-card/70 border border-white/10 shadow-lg">
      {/* Header */}
      <div className="space-y-2 border-b border-white/10 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <div className="w-1.5 h-5 bg-primary rounded-full" />
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-white tracking-tight flex items-center space-x-2">
              <span>Moviezui Editorial Analysis</span>
            </h2>
          </div>
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-semibold">
            <BookOpen size={12} />
            <span>Researched Editorial Guide</span>
          </span>
        </div>
        <p className="text-xs text-secondary-text pl-3.5 leading-relaxed">
          {analysis.researchBasisNote}
        </p>
      </div>

      {/* Core Narrative & Craft */}
      <div className="space-y-5 text-sm leading-relaxed text-secondary-text font-light">
        <div className="space-y-1.5">
          <h3 className="text-sm font-bold text-white font-heading uppercase tracking-wider">
            Editorial Overview
          </h3>
          <p className="text-white/90">{analysis.overview}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
          <div className="p-4 rounded-xl bg-backgroundSecondary/70 border border-white/5 space-y-1.5">
            <h3 className="text-xs font-bold text-primary uppercase tracking-wider font-heading">
              Story &amp; Narrative (Spoiler-Free)
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed">{analysis.storyAndNarrative}</p>
          </div>

          <div className="p-4 rounded-xl bg-backgroundSecondary/70 border border-white/5 space-y-1.5">
            <h3 className="text-xs font-bold text-primary uppercase tracking-wider font-heading">
              Performances &amp; Characters
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed">{analysis.performances}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs font-bold text-primary uppercase tracking-wider font-heading">
            Direction &amp; Filmmaking
          </h3>
          <p>{analysis.directionAndCraft}</p>
        </div>

        {analysis.technicalStrengths && (
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-primary uppercase tracking-wider font-heading">
              Music, Cinematography &amp; Technical Craft
            </h3>
            <p>{analysis.technicalStrengths}</p>
          </div>
        )}
      </div>

      {/* Strengths vs Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="p-4 sm:p-5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
            <CheckCircle2 size={14} />
            <span>What Works Well</span>
          </h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-white/90">
            {analysis.whatWorksWell.map((point, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center space-x-1.5">
            <AlertCircle size={14} />
            <span>Possible Weaknesses or Limitations</span>
          </h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-secondary-text">
            {analysis.weaknessesOrLimitations.map((point, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Audience Suitability & Verdict */}
      <div className="space-y-4 pt-1">
        <div className="p-4 rounded-xl bg-backgroundSecondary/60 border border-white/5 space-y-1.5">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-heading flex items-center space-x-1.5">
            <Users size={14} className="text-primary" />
            <span>Who May Enjoy {movieTitle}</span>
          </h3>
          <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
            {analysis.whoShouldWatch}
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-r from-primary/15 via-primary/5 to-transparent border border-primary/25 space-y-1.5">
          <h3 className="text-xs font-bold text-primary uppercase tracking-wider font-heading flex items-center space-x-1.5">
            <Award size={14} />
            <span>Final Moviezui Verdict</span>
          </h3>
          <p className="text-xs sm:text-sm text-white/95 leading-relaxed font-normal">
            {analysis.verdict}
          </p>
        </div>
      </div>
    </section>
  );
}
