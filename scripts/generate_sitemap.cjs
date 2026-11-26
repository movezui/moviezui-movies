// scripts/generate_sitemap.cjs
const fs = require("fs");
const path = require("path");
const { loadTsModule, isMovieIndexable } = require("./load_ts_data.cjs");

// Production canonical domain
const SITE_URL = process.env.VITE_SITE_URL || "https://moviezui.in";
const TODAY = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

// Load TypeScript data modules cleanly via shared helper
const { movies } = loadTsModule(path.join(__dirname, "../src/data/movies.ts"));
const { getMovieEditorialBySlug } = loadTsModule(
  path.join(__dirname, "../src/data/movieEditorial.ts")
);
const { blogs } = loadTsModule(path.join(__dirname, "../src/data/blogs.ts"));

const indexableSlugs = Array.from(
  new Set(
    movies
      .filter((m) => isMovieIndexable(m, getMovieEditorialBySlug(m.slug)))
      .map((m) => m.slug)
  )
);

const blogSlugs = Array.from(new Set(blogs.map((b) => b.slug)));

console.log(
  `Loaded ${movies.length} movies (${indexableSlugs.length} indexable) and ${blogSlugs.length} editorial blog posts for sitemap.xml.`
);

// Core static pages
const corePages = [
  { path: "", changefreq: "daily", priority: "1.0" },
  { path: "movies", changefreq: "daily", priority: "0.9" },
  { path: "genres", changefreq: "weekly", priority: "0.8" },
  { path: "blog", changefreq: "weekly", priority: "0.85" },
  { path: "about", changefreq: "monthly", priority: "0.7" },
  { path: "editorial-policy", changefreq: "monthly", priority: "0.7" },
  { path: "contact", changefreq: "monthly", priority: "0.7" },
  { path: "privacy-policy", changefreq: "monthly", priority: "0.5" },
  { path: "terms", changefreq: "monthly", priority: "0.5" },
  { path: "disclaimer", changefreq: "monthly", priority: "0.5" },
  { path: "cookie-policy", changefreq: "monthly", priority: "0.5" },
  { path: "copyright-policy", changefreq: "monthly", priority: "0.5" },
];

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

// 1. Add core pages
for (const page of corePages) {
  const loc = page.path ? `${SITE_URL}/${page.path}` : `${SITE_URL}/`;
  xml += `  <url>\n`;
  xml += `    <loc>${loc}</loc>\n`;
  xml += `    <lastmod>${TODAY}</lastmod>\n`;
  xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
  xml += `    <priority>${page.priority}</priority>\n`;
  xml += `  </url>\n`;
}

// 2. Add editorial blog routes
for (const post of blogs) {
  xml += `  <url>\n`;
  xml += `    <loc>${SITE_URL}/blog/${post.slug}</loc>\n`;
  xml += `    <lastmod>${post.updatedAt || TODAY}</lastmod>\n`;
  xml += `    <changefreq>monthly</changefreq>\n`;
  xml += `    <priority>0.8</priority>\n`;
  xml += `  </url>\n`;
}

// 3. Add indexable individual movie routes only (exclude temporarily noindexed thin pages)
for (const slug of indexableSlugs) {
  xml += `  <url>\n`;
  xml += `    <loc>${SITE_URL}/movie/${slug}</loc>\n`;
  xml += `    <lastmod>${TODAY}</lastmod>\n`;
  xml += `    <changefreq>weekly</changefreq>\n`;
  xml += `    <priority>0.8</priority>\n`;
  xml += `  </url>\n`;
}

xml += `</urlset>\n`;

// Write to public/sitemap.xml
const publicDir = path.join(__dirname, "../public");
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const sitemapPath = path.join(publicDir, "sitemap.xml");
fs.writeFileSync(sitemapPath, xml, "utf-8");
console.log(
  `Successfully generated public/sitemap.xml with ${corePages.length + blogs.length + indexableSlugs.length} URLs!`
);

// Generate robots.txt (allow genre/sort discovery links; block arbitrary search permutations)
const robotsTxtContent = `# https://www.robotstxt.org/robotstxt.html
User-agent: *
Allow: /
Disallow: /movies?*search=

# Sitemaps
Sitemap: ${SITE_URL}/sitemap.xml
`;

const robotsPath = path.join(publicDir, "robots.txt");
fs.writeFileSync(robotsPath, robotsTxtContent, "utf-8");
console.log(
  `Successfully generated public/robots.txt with canonical sitemap URL: ${SITE_URL}/sitemap.xml`
);
