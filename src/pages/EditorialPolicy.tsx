// src/pages/EditorialPolicy.tsx
import { Link } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  FileCheck,
  Film,
  ShieldCheck,
  Star,
  Tv,
  AlertCircle,
} from "lucide-react";
import SEO from "../components/common/SEO";
import { createBreadcrumbSchema } from "../utils/schema";
import { SITE_CONFIG } from "../config/site";

export default function EditorialPolicy() {
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Editorial Policy", path: "/editorial-policy" },
  ]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <SEO
        title="Editorial Policy & Verification Standards"
        description="Learn how Moviezui researches, writes, and verifies movie information, editorial notes, ratings, and streaming availability."
        canonicalPath="/editorial-policy"
        schema={breadcrumbSchema}
      />

      {/* Header */}
      <div className="space-y-4 border-b border-white/10 pb-8">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
          <BookOpen size={14} />
          <span>Editorial Standards</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
          Editorial Policy &amp; Verification Standards
        </h1>
        <p className="text-xs sm:text-sm text-secondary-text">
          Last Updated: November 2026 | Maintained by Moviezui Editorial
        </p>
      </div>

      {/* Intro */}
      <div className="p-6 rounded-3xl bg-card border border-white/10 shadow-lg space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
          <ShieldCheck size={18} className="text-primary" />
          <span>Our Commitment to Accurate, Useful Film Discovery</span>
        </h2>
        <p className="text-xs sm:text-sm text-secondary-text leading-relaxed">
          Moviezui is an independent film discovery publication. Every listing, synopsis, editorial note, and streaming link on {SITE_CONFIG.siteUrl} is guided by a simple rule: publish verified facts and genuinely helpful context, and omit unconfirmed details rather than guessing or padding pages.
        </p>
      </div>

      {/* Policy Sections */}
      <div className="space-y-8 text-sm sm:text-base text-secondary-text leading-relaxed font-light">
        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-white flex items-center space-x-2">
            <FileCheck size={18} className="text-primary" />
            <span>1. Factual Metadata &amp; Omission Policy</span>
          </h2>
          <p>
            Core film records—including release years, original languages, directors, cast members, and runtimes—are cross-checked against public filmographies, studio announcements, and reference databases.
          </p>
          <p>
            When optional metadata such as production companies, age certifications, box-office figures, or budgets cannot be independently confirmed for a specific title, Moviezui omits those fields rather than inferring them from genre or industry patterns.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-white flex items-center space-x-2">
            <Film size={18} className="text-primary" />
            <span>2. Story Overviews &amp; Editorial Notes</span>
          </h2>
          <p>
            Movie descriptions on Moviezui are written as concise, spoiler-free story overviews so readers can understand a film&apos;s premise before watching. Editorial highlights, context boxes, and recommendations are authored and reviewed by Moviezui Editorial.
          </p>
          <div className="space-y-2 pl-4 border-l-2 border-white/10 text-xs sm:text-sm">
            <div className="flex items-start space-x-2">
              <CheckCircle2 size={15} className="text-primary shrink-0 mt-0.5" />
              <span>We do not fabricate user reviews, viewer testimonials, or fictional reviewer personas.</span>
            </div>
            <div className="flex items-start space-x-2">
              <CheckCircle2 size={15} className="text-primary shrink-0 mt-0.5" />
              <span>We do not copy synopses or critical reviews from external publications.</span>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-white flex items-center space-x-2">
            <Star size={18} className="text-primary" />
            <span>3. Ratings Transparency</span>
          </h2>
          <p>
            When displayed, IMDb scores represent third-party reference ratings recorded during catalog review. Moviezui does not invent scores for unrated titles; films without a verified rating are clearly marked as unrated.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-white flex items-center space-x-2">
            <Tv size={18} className="text-primary" />
            <span>4. Where to Watch &amp; Video Listing Standards</span>
          </h2>
          <p>
            &ldquo;Where to Watch&rdquo; links point to legitimate subscription, rental, purchase, and ad-supported platforms (primarily checked for availability in India, with the check date shown alongside listings). Because digital distribution rights rotate frequently, availability should always be confirmed on the destination platform.
          </p>
          <p>
            Full-length third-party video uploads are only surfaced when both active playback availability and title-specific distribution rights documentation have been verified. Unverified uploads are kept hidden from public display.
          </p>
        </section>

        <section className="space-y-3 border-t border-white/10 pt-6">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-white flex items-center space-x-2">
            <AlertCircle size={18} className="text-primary" />
            <span>5. Corrections &amp; Accountability</span>
          </h2>
          <p>
            Cinema catalogs change continuously. If you spot an outdated streaming link, a misspelled credit, or any factual error, please report it via our{" "}
            <Link to="/contact" className="text-primary hover:underline">
              Contact page
            </Link>{" "}
            or email{" "}
            <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-primary hover:underline">
              {SITE_CONFIG.contact.email}
            </a>
            . Verified corrections are applied promptly during catalog updates.
          </p>
        </section>
      </div>
    </div>
  );
}
