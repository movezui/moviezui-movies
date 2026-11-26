import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { loadTsModule, isMovieIndexable } = require(
  path.resolve("scripts/load_ts_data.cjs")
);

const { movies } = loadTsModule(path.resolve("src/data/movies.ts"));
const { movieEditorialRecords, getMovieEditorialBySlug } = loadTsModule(
  path.resolve("src/data/movieEditorial.ts")
);
const { blogs } = loadTsModule(path.resolve("src/data/blogs.ts"));
const { genreDetails } = loadTsModule(path.resolve("src/data/genres.ts"));

const ids = movies.map((movie) => movie.id);
const slugs = movies.map((movie) => movie.slug);
const movieBySlug = new Map(movies.map((m) => [m.slug, m]));
const movieById = new Map(movies.map((m) => [m.id, m]));
const fullMovies = movies.filter((movie) => movie.youtubeFullMovie);
const verifiedFullMovies = fullMovies.filter(
  (movie) => movie.youtubeFullMovie.verificationStatus === "verified"
);
const unverifiedFullMovies = fullMovies.filter(
  (movie) => movie.youtubeFullMovie.verificationStatus !== "verified"
);

if (process.argv.includes("--inventory")) {
  for (const movie of fullMovies) {
    console.log(
      [
        movie.title,
        movie.releaseYear,
        movie.slug,
        movie.youtubeFullMovie.videoId,
        movie.youtubeFullMovie.channelName,
        movie.youtubeFullMovie.verificationStatus ?? "unverified",
        movie.youtubeFullMovie.rightsEvidenceUrl ?? "NO_RIGHTS_EVIDENCE",
        movie.poster,
      ].join("\t")
    );
  }
  process.exit(0);
}

const duplicates = (values) =>
  values.filter((value, index) => values.indexOf(value) !== index);

const invalidFullMovieIds = fullMovies
  .filter((movie) => !/^[-A-Za-z0-9_]{11}$/.test(movie.youtubeFullMovie.videoId))
  .map((movie) => movie.title);

const mismatchedYouTubePosters = fullMovies
  .filter(
    (movie) =>
      movie.poster.startsWith("https://img.youtube.com/") &&
      !movie.poster.startsWith(
        `https://img.youtube.com/vi/${movie.youtubeFullMovie.videoId}/`
      )
  )
  .map((movie) => movie.title);

const templatedRecords = movies
  .filter(
    (m) =>
      (m.worthWatching &&
        m.worthWatching.startsWith("Celebrated for its compelling")) ||
      (m.description && m.description.includes("is an acclaimed"))
  )
  .map((m) => m.slug);

const mojibakeRe = /â€|Ã[\x80-\xBF]|Â[^\s]|à¤|àª|à®|à°|à´|à²|à¨|à¦|à¥/;
const mojibakeRecords = movies
  .filter((m) => mojibakeRe.test(JSON.stringify(m)))
  .map((m) => m.slug);

const definedGenres = new Set(genreDetails.map((g) => g.name));
const undefinedGenres = Array.from(
  new Set(movies.flatMap((m) => m.genres))
).filter((g) => !definedGenres.has(g));

// Phase 2 editorial validation
const invalidEditorialRefs = [];
const invalidCriticUrls = [];
const invalidYoutubeReviewItems = [];
const editorialSlugs = movieEditorialRecords.map((r) => r.slug);
const duplicateEditorialSlugs = duplicates(editorialSlugs);

for (const rec of movieEditorialRecords) {
  const bySlug = movieBySlug.get(rec.slug);
  const byId = movieById.get(rec.movieId);
  if (!bySlug || !byId || bySlug.id !== rec.movieId) {
    invalidEditorialRefs.push(`${rec.movieId}:${rec.slug}`);
  }
  for (const cr of rec.criticReviews || []) {
    try {
      const parsed = new URL(cr.url);
      if (parsed.protocol !== "https:") invalidCriticUrls.push(cr.url);
    } catch {
      invalidCriticUrls.push(cr.url);
    }
  }
  for (const fr of rec.furtherReading || []) {
    try {
      const parsed = new URL(fr.url);
      if (parsed.protocol !== "https:") invalidCriticUrls.push(fr.url);
    } catch {
      invalidCriticUrls.push(fr.url);
    }
  }
  if ((rec.youtubeReviews || []).length > 2) {
    invalidYoutubeReviewItems.push(`${rec.slug}: exceeds max 2 YouTube reviews`);
  }
  for (const yr of rec.youtubeReviews || []) {
    if (!/^[-A-Za-z0-9_]{11}$/.test(yr.videoId)) {
      invalidYoutubeReviewItems.push(`${rec.slug}: invalid videoId ${yr.videoId}`);
    }
    if (yr.verificationStatus !== "verified") {
      invalidYoutubeReviewItems.push(`${rec.slug}: unverified YouTube review`);
    }
    if (yr.url !== `https://www.youtube.com/watch?v=${yr.videoId}`) {
      invalidYoutubeReviewItems.push(`${rec.slug}: YouTube URL mismatch ${yr.url}`);
    }
  }
}

// Phase 2 blog validation
const blogSlugs = blogs.map((b) => b.slug);
const duplicateBlogSlugs = duplicates(blogSlugs);
const invalidBlogLinks = [];
const missingBlogCovers = [];
const invalidBlogSources = [];

for (const post of blogs) {
  if (post.coverImage.startsWith("/")) {
    const coverPath = path.join("public", post.coverImage.replace(/^\/+/, ""));
    if (!fs.existsSync(coverPath)) {
      missingBlogCovers.push(`${post.slug}: ${post.coverImage}`);
    }
  }
  for (const mSlug of post.relatedMovieSlugs) {
    if (!movieBySlug.has(mSlug)) {
      invalidBlogLinks.push(`${post.slug}: unknown relatedMovieSlug '${mSlug}'`);
    }
  }
  for (const sec of post.sections) {
    for (const mSlug of sec.movieSlugs || []) {
      if (!movieBySlug.has(mSlug)) {
        invalidBlogLinks.push(
          `${post.slug}#${sec.id}: unknown section movieSlug '${mSlug}'`
        );
      }
    }
  }
  for (const relSlug of post.relatedBlogSlugs) {
    if (relSlug === post.slug || !blogSlugs.includes(relSlug)) {
      invalidBlogLinks.push(`${post.slug}: invalid relatedBlogSlug '${relSlug}'`);
    }
  }
  for (const g of post.relatedGenres) {
    if (!definedGenres.has(g)) {
      invalidBlogLinks.push(`${post.slug}: unknown relatedGenre '${g}'`);
    }
  }
  for (const src of post.sources) {
    try {
      const parsed = new URL(src.url);
      if (parsed.protocol !== "https:") invalidBlogSources.push(src.url);
    } catch {
      invalidBlogSources.push(src.url);
    }
  }
}

// Check sitemap alignment
const sitemap = fs.readFileSync("public/sitemap.xml", "utf8");
const sitemapMovieUrls = [
  ...sitemap.matchAll(/<loc>https:\/\/moviezui\.in\/movie\/([^<]+)<\/loc>/g),
].map((m) => m[1]);
const sitemapBlogUrls = [
  ...sitemap.matchAll(/<loc>https:\/\/moviezui\.in\/blog\/([^<]+)<\/loc>/g),
].map((m) => m[1]);
const hasBlogIndexInSitemap = sitemap.includes(
  "<loc>https://moviezui.in/blog</loc>"
);

const indexableMovies = movies.filter((m) =>
  isMovieIndexable(m, getMovieEditorialBySlug(m.slug))
);
const indexableSlugs = indexableMovies.map((m) => m.slug);
const missingSitemapRoutes = [
  ...indexableSlugs
    .filter((slug) => !sitemapMovieUrls.includes(slug))
    .map((s) => `/movie/${s}`),
  ...(!hasBlogIndexInSitemap ? ["/blog"] : []),
  ...blogSlugs
    .filter((slug) => !sitemapBlogUrls.includes(slug))
    .map((s) => `/blog/${s}`),
];
const unexpectedSitemapRoutes = [
  ...sitemapMovieUrls
    .filter((slug) => !indexableSlugs.includes(slug))
    .map((s) => `/movie/${s}`),
  ...sitemapBlogUrls
    .filter((slug) => !blogSlugs.includes(slug))
    .map((s) => `/blog/${s}`),
];

// Check prerendered HTML & JSON-LD
const invalidPrerenders = [];

const homeHtmlPath = path.join("dist", "index.html");
if (!fs.existsSync(homeHtmlPath)) {
  invalidPrerenders.push("index.html: missing");
} else {
  const homeHtml = fs.readFileSync(homeHtmlPath, "utf8");
  if (homeHtml.includes('<div id="root"></div>')) {
    invalidPrerenders.push("index.html: unrendered empty root div");
  }
  const homeCanonical = homeHtml.match(/<link rel="canonical" href="([^"]+)"/);
  if (homeCanonical?.[1] !== "https://moviezui.in/") {
    invalidPrerenders.push(
      `index.html: canonical mismatch (${homeCanonical?.[1]})`
    );
  }
}

for (const movie of movies) {
  const file = path.join("dist", "movie", movie.slug, "index.html");
  if (!fs.existsSync(file)) {
    invalidPrerenders.push(`${movie.slug}: missing HTML`);
    continue;
  }
  const html = fs.readFileSync(file, "utf8");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  const robots = html.match(/<meta name="robots" content="([^"]+)"/);
  const jsonld = html.match(
    /<script id="moviezui-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/
  );

  if (canonical?.[1] !== `https://moviezui.in/movie/${movie.slug}`) {
    invalidPrerenders.push(`${movie.slug}: canonical mismatch`);
  }

  const editorial = getMovieEditorialBySlug(movie.slug);
  const expectedRobots = isMovieIndexable(movie, editorial)
    ? "index, follow, max-image-preview:large"
    : "noindex, follow";
  if (robots?.[1] !== expectedRobots) {
    invalidPrerenders.push(
      `${movie.slug}: robots mismatch (got ${robots?.[1]}, expected ${expectedRobots})`
    );
  }

  if (editorial?.editorialAnalysis && !html.includes("Moviezui Editorial Analysis")) {
    invalidPrerenders.push(
      `${movie.slug}: missing prerendered Moviezui Editorial Analysis`
    );
  }

  if (editorial?.furtherReading?.length && !html.includes("Further Reading &amp; Cultural Context")) {
    invalidPrerenders.push(
      `${movie.slug}: missing prerendered Further Reading section`
    );
  }

  if (
    movie.youtubeFullMovie &&
    movie.youtubeFullMovie.verificationStatus !== "verified" &&
    html.includes("Watch Full Movie")
  ) {
    invalidPrerenders.push(
      `${movie.slug}: unverified Watch Full Movie section rendered`
    );
  }

  if (!jsonld) {
    invalidPrerenders.push(`${movie.slug}: JSON-LD missing`);
    continue;
  }

  try {
    const schema = JSON.parse(jsonld[1]);
    const mainSchema = Array.isArray(schema) ? schema[0] : schema;
    if (mainSchema["@type"] !== "Movie")
      invalidPrerenders.push(`${movie.slug}: Movie schema missing`);
    if (
      JSON.stringify(schema).includes("aggregateRating") ||
      JSON.stringify(schema).includes("ratingCount")
    ) {
      invalidPrerenders.push(
        `${movie.slug}: unexpected aggregateRating/ratingCount in JSON-LD`
      );
    }
    const movieSchema = { ...mainSchema };
    delete movieSchema.trailer;
    if (
      (!movie.youtubeFullMovie ||
        movie.youtubeFullMovie.verificationStatus !== "verified" ||
        !movie.youtubeFullMovie.publishedAt) &&
      JSON.stringify(movieSchema).includes('"@type":"VideoObject"')
    ) {
      invalidPrerenders.push(`${movie.slug}: unexpected full-movie VideoObject`);
    }
  } catch {
    invalidPrerenders.push(`${movie.slug}: JSON-LD is invalid JSON`);
  }
}

// Validate /blog and /blog/:slug prerendered outputs
const blogIndexHtmlPath = path.join("dist", "blog", "index.html");
if (!fs.existsSync(blogIndexHtmlPath)) {
  invalidPrerenders.push("blog/index.html: missing");
} else {
  const blogIndexHtml = fs.readFileSync(blogIndexHtmlPath, "utf8");
  const canonical = blogIndexHtml.match(/<link rel="canonical" href="([^"]+)"/);
  const titleMatch = blogIndexHtml.match(/<title>([\s\S]*?)<\/title>/i);
  const jsonld = blogIndexHtml.match(
    /<script id="moviezui-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/
  );
  if (canonical?.[1] !== "https://moviezui.in/blog") {
    invalidPrerenders.push(`blog/index.html: canonical mismatch (${canonical?.[1]})`);
  }
  if ((titleMatch?.[1].match(/\|\s*Moviezui/gi) || []).length !== 1) {
    invalidPrerenders.push(`blog/index.html: invalid brand suffix in title (${titleMatch?.[1]})`);
  }
  if (!jsonld) {
    invalidPrerenders.push("blog/index.html: JSON-LD missing");
  } else {
    try {
      const schema = JSON.parse(jsonld[1]);
      const types = Array.isArray(schema) ? schema.map((s) => s["@type"]) : [schema["@type"]];
      if (!types.includes("Blog") || !types.includes("BreadcrumbList")) {
        invalidPrerenders.push("blog/index.html: expected Blog and BreadcrumbList JSON-LD");
      }
    } catch {
      invalidPrerenders.push("blog/index.html: invalid JSON-LD");
    }
  }
}

for (const post of blogs) {
  const file = path.join("dist", "blog", post.slug, "index.html");
  if (!fs.existsSync(file)) {
    invalidPrerenders.push(`blog/${post.slug}: missing HTML`);
    continue;
  }
  const html = fs.readFileSync(file, "utf8");
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  const robots = html.match(/<meta name="robots" content="([^"]+)"/);
  const jsonld = html.match(
    /<script id="moviezui-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/
  );

  if ((titleMatch?.[1].match(/\|\s*Moviezui/gi) || []).length !== 1) {
    invalidPrerenders.push(`blog/${post.slug}: double or missing Moviezui suffix (${titleMatch?.[1]})`);
  }
  if (canonical?.[1] !== `https://moviezui.in/blog/${post.slug}`) {
    invalidPrerenders.push(`blog/${post.slug}: canonical mismatch`);
  }
  if (robots?.[1] !== "index, follow, max-image-preview:large") {
    invalidPrerenders.push(`blog/${post.slug}: unexpected robots (${robots?.[1]})`);
  }
  if (!jsonld) {
    invalidPrerenders.push(`blog/${post.slug}: JSON-LD missing`);
  } else {
    try {
      const schema = JSON.parse(jsonld[1]);
      const types = Array.isArray(schema)
        ? schema.map((s) => s["@type"])
        : [schema["@type"]];
      if (!types.includes("Article") || !types.includes("BreadcrumbList")) {
        invalidPrerenders.push(
          `blog/${post.slug}: expected Article and BreadcrumbList JSON-LD`
        );
      }
    } catch {
      invalidPrerenders.push(`blog/${post.slug}: invalid JSON-LD`);
    }
  }
}

const distMovieDirs = fs.existsSync("dist/movie")
  ? fs.readdirSync("dist/movie")
  : [];
const orphanDistDirs = distMovieDirs.filter((d) => !slugs.includes(d));

const report = {
  total: movies.length,
  uniqueIds: duplicates(ids).length === 0,
  uniqueSlugs: duplicates(slugs).length === 0,
  baselineCount: movies.filter((movie) => Number(movie.id) <= 234).length,
  baselineIdsPreserved: [...Array(234)].every((_, index) =>
    ids.includes(String(index + 1))
  ),
  fullMovieCount: fullMovies.length,
  verifiedFullMovieCount: verifiedFullMovies.length,
  unverifiedFullMovieCount: unverifiedFullMovies.length,
  uniqueVideoIds:
    duplicates(fullMovies.map((movie) => movie.youtubeFullMovie.videoId)).length === 0,
  editorialMovieCount: movieEditorialRecords.length,
  criticReviewCount: movieEditorialRecords.reduce(
    (sum, r) => sum + (r.criticReviews?.length || 0),
    0
  ),
  furtherReadingCount: movieEditorialRecords.reduce(
    (sum, r) => sum + (r.furtherReading?.length || 0),
    0
  ),
  youtubeReviewCount: movieEditorialRecords.reduce(
    (sum, r) => sum + (r.youtubeReviews?.length || 0),
    0
  ),
  blogCount: blogs.length,
  invalidFullMovieIds,
  mismatchedYouTubePosters,
  templatedRecords,
  mojibakeRecords,
  undefinedGenres,
  duplicateEditorialSlugs,
  invalidEditorialRefs,
  invalidCriticUrls,
  invalidYoutubeReviewItems,
  duplicateBlogSlugs,
  missingBlogCovers,
  invalidBlogLinks,
  invalidBlogSources,
  indexableMovieCount: indexableMovies.length,
  noindexedMovieCount: movies.length - indexableMovies.length,
  sitemapMovieRoutes: sitemapMovieUrls.length,
  sitemapBlogRoutes: sitemapBlogUrls.length,
  missingSitemapRoutes,
  unexpectedSitemapRoutes,
  orphanDistDirs,
  invalidPrerenders,
};

console.log(JSON.stringify(report, null, 2));

const failed =
  !report.uniqueIds ||
  !report.uniqueSlugs ||
  !report.baselineIdsPreserved ||
  !report.uniqueVideoIds ||
  invalidFullMovieIds.length > 0 ||
  mismatchedYouTubePosters.length > 0 ||
  templatedRecords.length > 0 ||
  mojibakeRecords.length > 0 ||
  undefinedGenres.length > 0 ||
  duplicateEditorialSlugs.length > 0 ||
  invalidEditorialRefs.length > 0 ||
  invalidCriticUrls.length > 0 ||
  invalidYoutubeReviewItems.length > 0 ||
  duplicateBlogSlugs.length > 0 ||
  missingBlogCovers.length > 0 ||
  invalidBlogLinks.length > 0 ||
  invalidBlogSources.length > 0 ||
  missingSitemapRoutes.length > 0 ||
  unexpectedSitemapRoutes.length > 0 ||
  orphanDistDirs.length > 0 ||
  invalidPrerenders.length > 0;

if (failed) process.exit(1);
