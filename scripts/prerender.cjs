// scripts/prerender.cjs
const fs = require("fs");
const path = require("path");
const {
  loadTsModule,
  isYoutubeFullMovieVerified,
  isMovieIndexable,
} = require("./load_ts_data.cjs");

const SITE_URL = process.env.VITE_SITE_URL || "https://moviezui.in";
const DIST_DIR = path.join(__dirname, "../dist");
const TEMPLATE_PATH = path.join(DIST_DIR, "index.html");

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error("Error: dist/index.html not found. Run vite build first.");
  process.exit(1);
}

const template = fs.readFileSync(TEMPLATE_PATH, "utf-8");

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isIsoDateTimeWithTimezone(value) {
  return typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    !Number.isNaN(Date.parse(value));
}

// Load movies, editorial records, blogs, and genres via shared TypeScript loader
const { movies } = loadTsModule(path.join(__dirname, "../src/data/movies.ts"));
const { getMovieEditorialBySlug } = loadTsModule(
  path.join(__dirname, "../src/data/movieEditorial.ts")
);
const { blogs } = loadTsModule(path.join(__dirname, "../src/data/blogs.ts"));
const { genreDetails } = loadTsModule(path.join(__dirname, "../src/data/genres.ts"));
const genreNames = genreDetails.map((g) => g.name);

const moviesBySlug = new Map(movies.map((m) => [m.slug, m]));

console.log(
  `Prerenderer loaded ${movies.length} movies, ${blogs.length} blog posts, and ${genreNames.length} genres for static HTML generation.`
);

function injectMetadata(html, { title, description, canonicalUrl, ogImage, ogType = "website", robots = "index, follow, max-image-preview:large", schema, crawlableContent }) {
  let result = html;
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeCanonical = escapeHtml(canonicalUrl);
  const safeImage = escapeHtml(ogImage || `${SITE_URL}/logo.jpg`);

  // Replace Title
  result = result.replace(/<title>.*?<\/title>/i, `<title>${safeTitle}</title>`);

  // Meta Description
  if (result.includes('<meta name="description"')) {
    result = result.replace(/<meta\s+name="description"[\s\S]*?content="[\s\S]*?"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`);
  } else {
    result = result.replace("</head>", `  <meta name="description" content="${safeDesc}" />\n</head>`);
  }

  // Canonical
  result = result.replace("</head>", `  <link rel="canonical" href="${safeCanonical}" />\n</head>`);

  // Open Graph & Robots
  const ogTags = `
  <meta property="og:site_name" content="Moviezui" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:url" content="${safeCanonical}" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:image" content="${safeImage}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${safeImage}" />
  <meta name="robots" content="${robots}" />`;
  result = result.replace("</head>", `${ogTags}\n</head>`);

  // Schema.org JSON-LD
  if (schema) {
    const jsonLd = `\n  <script id="moviezui-structured-data" type="application/ld+json">${JSON.stringify(schema)}</script>`;
    result = result.replace("</head>", `${jsonLd}\n</head>`);
  }

  // Crawlable Server-Rendered HTML inside <div id="root">
  if (crawlableContent) {
    result = result.replace('<div id="root"></div>', `<div id="root">${crawlableContent}</div>`);
  }

  return result;
}

const totalLanguagesCount = new Set(movies.map((m) => m.language)).size;
const topRatedScore = Math.max(...movies.map((m) => m.imdbRating ?? 0)).toFixed(1);
const indexableMovies = movies.filter((m) =>
  isMovieIndexable(m, getMovieEditorialBySlug(m.slug))
);

const sharedHeader = (activeLabel) => `
  <header style="padding: 20px; border-bottom: 1px solid #222; text-align: center;">
    <a href="${SITE_URL}" style="color: #FFD21F; font-size: 24px; font-weight: bold; text-decoration: none;">MOVIEZUI</a>
    <p style="color: #A5A7B0; font-size: 13px; margin: 4px 0 10px;">Global Movie Discovery Platform</p>
    <nav style="font-size: 13px;">
      <a href="${SITE_URL}/" style="color: #FFD21F; margin-right: 14px;">Home</a>
      <a href="${SITE_URL}/movies" style="color: #FFD21F; margin-right: 14px;">All Movies</a>
      <a href="${SITE_URL}/genres" style="color: #FFD21F; margin-right: 14px;">Genres</a>
      <a href="${SITE_URL}/blog" style="color: #FFD21F; margin-right: 14px;">Blog</a>
      <a href="${SITE_URL}/about" style="color: #FFD21F; margin-right: 14px;">About</a>
      <a href="${SITE_URL}/editorial-policy" style="color: #FFD21F; margin-right: 14px;">Editorial Policy</a>
      <a href="${SITE_URL}/contact" style="color: #FFD21F;">Contact</a>
    </nav>
    ${activeLabel ? `<p style="color: #fff; font-size: 12px; margin-top: 8px;">${escapeHtml(activeLabel)}</p>` : ""}
  </header>
`;

const sharedFooter = `
  <footer style="margin-top: 48px; padding: 24px 20px; border-top: 1px solid #222; text-align: center; font-size: 13px; color: #A5A7B0;">
    <p style="margin-bottom: 10px;">Moviezui – ${movies.length} Catalogued Titles Across ${totalLanguagesCount} Languages &amp; ${genreNames.length} Genres</p>
    <nav>
      <a href="${SITE_URL}/privacy-policy" style="color: #FFD21F; margin-right: 12px;">Privacy Policy</a>
      <a href="${SITE_URL}/terms" style="color: #FFD21F; margin-right: 12px;">Terms</a>
      <a href="${SITE_URL}/disclaimer" style="color: #FFD21F; margin-right: 12px;">Disclaimer</a>
      <a href="${SITE_URL}/cookie-policy" style="color: #FFD21F; margin-right: 12px;">Cookie Policy</a>
      <a href="${SITE_URL}/copyright-policy" style="color: #FFD21F; margin-right: 12px;">Copyright Policy</a>
      <a href="${SITE_URL}/editorial-policy" style="color: #FFD21F; margin-right: 12px;">Editorial Policy</a>
      <a href="${SITE_URL}/blog" style="color: #FFD21F;">Blog</a>
    </nav>
  </footer>
`;

// 1. Prerender Homepage (dist/index.html)
const featuredMovies = movies.filter((m) => m.featured).slice(0, 4);
const popularMovies = [...movies].sort((a, b) => (b.imdbRating ?? 0) - (a.imdbRating ?? 0)).slice(0, 8);
const homeTitle = "Discover Movies From Around The World | Moviezui";
const homeDesc = `Explore ${movies.length} movies across ${totalLanguagesCount} languages and world cinema industries with verified Where to Watch streaming options.`;

const homeSchemas = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Moviezui",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.jpg`,
    description: "Moviezui is a premier global movie discovery platform helping cinema lovers explore films across languages, industries, and genres with authentic details and verified streaming options.",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Moviezui",
    url: SITE_URL,
    description: homeDesc,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/movies?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  },
];

const homeCrawlableContent = `
  ${sharedHeader("")}
  <main style="max-width: 1080px; margin: 40px auto; padding: 0 20px; color: #fff; font-family: sans-serif;">
    <section style="margin-bottom: 40px;">
      <h1 style="font-size: 38px; font-weight: 800; margin-bottom: 12px;">Discover Movies From Around The World</h1>
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6; max-width: 720px;">
        Explore an ever-growing collection of ${movies.length} films across ${totalLanguagesCount} languages and ${genreNames.length} genres—including Gujarati, Hindi, English, Tamil, Telugu, Malayalam, Kannada, Punjabi, Bengali, Marathi, and world cinema.
      </p>
      <ul style="display: flex; gap: 20px; flex-wrap: wrap; list-style: none; padding: 0; margin-top: 20px; color: #FFD21F; font-weight: 700;">
        <li>${movies.length} Catalogued Films</li>
        <li>${genreNames.length} Film Genres</li>
        <li>${topRatedScore} Top IMDb Reference Score</li>
        <li>${totalLanguagesCount} Languages Covered</li>
      </ul>
    </section>

    <section style="margin-bottom: 36px;">
      <h2 style="font-size: 24px; font-weight: 700; margin-bottom: 14px;">Featured &amp; In-Depth Movie Guides</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px;">
        ${indexableMovies.map((m) => `
          <article style="padding: 16px; background: #11131A; border: 1px solid #222; border-radius: 12px;">
            <h3 style="margin: 0 0 6px; font-size: 18px;"><a href="${SITE_URL}/movie/${m.slug}" style="color: #FFD21F; text-decoration: none;">${escapeHtml(m.title)} (${m.releaseYear})</a></h3>
            <p style="color: #A5A7B0; font-size: 13px; margin: 0 0 8px;">${escapeHtml(m.language)} • ${escapeHtml(m.industry)} • Dir. ${escapeHtml(m.director)}</p>
            <p style="color: #CBD5E1; font-size: 13px; line-height: 1.5; margin: 0;">${escapeHtml(m.description.slice(0, 145))}...</p>
          </article>
        `).join("")}
      </div>
    </section>

    <section style="margin-bottom: 36px;">
      <h2 style="font-size: 22px; font-weight: 700; margin-bottom: 12px;">Featured &amp; Top-Rated Highlights</h2>
      <ul style="list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px;">
        ${[...featuredMovies, ...popularMovies].slice(0, 10).map((m) => `
          <li><a href="${SITE_URL}/movie/${m.slug}" style="color: #fff;">${escapeHtml(m.title)} (${m.releaseYear})</a></li>
        `).join("")}
      </ul>
    </section>

    <section style="margin-bottom: 36px;">
      <h2 style="font-size: 22px; font-weight: 700; margin-bottom: 12px;">Explore by Genre</h2>
      <p style="line-height: 1.8;">
        ${genreNames.map((g) => `<a href="${SITE_URL}/movies?genre=${encodeURIComponent(g)}" style="color: #FFD21F; margin-right: 12px;">${escapeHtml(g)}</a>`).join("")}
      </p>
    </section>

    <section>
      <h2 style="font-size: 22px; font-weight: 700; margin-bottom: 12px;">Editorial Guides &amp; Watchlists</h2>
      <ul style="list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px;">
        ${blogs.slice(0, 6).map((b) => `
          <li style="padding: 14px; background: #11131A; border: 1px solid #222; border-radius: 10px;">
            <a href="${SITE_URL}/blog/${b.slug}" style="color: #FFD21F; font-weight: 700; text-decoration: none;">${escapeHtml(b.title)}</a>
            <p style="color: #A5A7B0; font-size: 13px; margin: 6px 0 0;">${escapeHtml(b.excerpt.slice(0, 120))}...</p>
          </li>
        `).join("")}
      </ul>
      <p style="margin-top: 12px;"><a href="${SITE_URL}/blog" style="color: #FFD21F; font-weight: 600;">View all editorial articles &rarr;</a></p>
    </section>
  </main>
  ${sharedFooter}
`;

const homeHtml = injectMetadata(template, {
  title: homeTitle,
  description: homeDesc,
  canonicalUrl: `${SITE_URL}/`,
  schema: homeSchemas,
  crawlableContent: homeCrawlableContent,
});
fs.writeFileSync(TEMPLATE_PATH, homeHtml, "utf-8");
console.log("Generated prerendered HTML for Homepage (dist/index.html).");

// 2. Prerender Core Static Pages with meaningful semantic HTML
const staticPages = [
  {
    route: "about",
    title: "About Us – Global Movie Discovery Platform | Moviezui",
    description: "Learn about Moviezui, our mission to make world cinema discoverable across languages and industries, our Where to Watch feature, and our Editorial Policy.",
    h1: "About Moviezui – Connecting Movie Lovers to World Cinema",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Moviezui is a movie discovery platform designed to help cinema enthusiasts explore films across ${totalLanguagesCount} languages and ${genreNames.length} genres without algorithmic clutter.</p>
      <h2 style="color: #FFD21F; font-size: 20px; margin-top: 24px;">Why Moviezui Exists</h2>
      <p style="color: #A5A7B0; line-height: 1.6;">Movie discovery is fragmented across countless regional catalogs and rotating licensing windows. Moviezui organizes Gujarati, Hindi, English, Tamil, Telugu, Malayalam, Kannada, Punjabi, Bengali, Marathi, and international films in one structured directory.</p>
      <h2 style="color: #FFD21F; font-size: 20px; margin-top: 24px;">Our Commitments</h2>
      <ul style="color: #A5A7B0; line-height: 1.7;">
        <li>Factual metadata verification: optional studio, rating, or certification details are omitted if unconfirmed.</li>
        <li>Periodic Where to Watch checks against legitimate streaming, rental, and purchase providers.</li>
        <li>Transparent editorial standards documented on our <a href="${SITE_URL}/editorial-policy" style="color: #FFD21F;">Editorial Policy</a> page.</li>
      </ul>
    `,
  },
  {
    route: "editorial-policy",
    title: "Editorial Policy & Verification Standards | Moviezui",
    description: "Learn how Moviezui researches, writes, and verifies movie information, editorial notes, ratings, and streaming availability.",
    h1: "Editorial Policy & Verification Standards",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Every listing, synopsis, editorial note, and streaming link on Moviezui follows strict accuracy and transparency principles.</p>
      <h2 style="color: #FFD21F; font-size: 20px; margin-top: 24px;">1. Factual Metadata &amp; Omission Policy</h2>
      <p style="color: #A5A7B0; line-height: 1.6;">Release years, directors, cast, and runtimes are cross-checked against public filmographies and studio announcements. When optional fields like production companies or age certificates cannot be confirmed, they are omitted rather than inferred.</p>
      <h2 style="color: #FFD21F; font-size: 20px; margin-top: 24px;">2. Story Overviews &amp; Ratings Transparency</h2>
      <p style="color: #A5A7B0; line-height: 1.6;">Descriptions are written as concise, spoiler-free story overviews without fabricated user reviews or fictional reviewer personas. IMDb scores are displayed only as third-party reference ratings when verified.</p>
      <h2 style="color: #FFD21F; font-size: 20px; margin-top: 24px;">3. Streaming Availability &amp; Video Gating</h2>
      <p style="color: #A5A7B0; line-height: 1.6;">Where to Watch links point to legitimate streaming providers (primarily checked for India, with check dates displayed). Unverified third-party full-movie uploads are hidden unless active playback and rights documentation are verified.</p>
    `,
  },
  {
    route: "contact",
    title: "Contact Us – Inquiries & Movie Information Corrections | Moviezui",
    description: "Get in touch with Moviezui. Send movie corrections, streaming availability updates, copyright inquiries, or partnership proposals.",
    h1: "Contact Moviezui",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Have a movie data correction, streaming link update, copyright concern, or general inquiry? Use the Contact form or reach out to our team directly.</p>
      <ul style="color: #A5A7B0; line-height: 1.7; margin-top: 16px;">
        <li>Movie Information Corrections: report inaccurate release years, cast credits, or titles.</li>
        <li>Streaming Availability Updates: report newly added, expired, or region-restricted links.</li>
        <li>Copyright &amp; Content Concerns: submit attribution or takedown notices per our Copyright Policy.</li>
      </ul>
    `,
  },
  {
    route: "privacy-policy",
    title: "Privacy Policy | Moviezui",
    description: "Read the official Moviezui Privacy Policy. Learn how we handle contact inquiries, Google Analytics 4, Google AdSense cookies, and user privacy.",
    h1: "Privacy Policy",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Moviezui respects user privacy and does not require account registration to browse films.</p>
      <h2 style="color: #FFD21F; font-size: 18px; margin-top: 20px;">Analytics &amp; Advertising Technologies</h2>
      <p style="color: #A5A7B0; line-height: 1.6;">Moviezui uses Google Analytics 4 (G-D7H9E1L425) to measure aggregate site traffic and loads Google AdSense (ca-pub-7497186131150889) for advertising services. Google and third-party vendors may use cookies to serve ads based on prior visits. Visitors can manage ad personalization in Google Ad Settings or use the Google Analytics Opt-out Browser Add-on.</p>
      <h2 style="color: #FFD21F; font-size: 18px; margin-top: 20px;">Voluntarily Submitted Data &amp; Third-Party Links</h2>
      <p style="color: #A5A7B0; line-height: 1.6;">Information sent via our Contact page is used solely to review and respond to your inquiry. External streaming links redirect to independent third-party services governed by their own privacy policies.</p>
    `,
  },
  {
    route: "terms",
    title: "Terms and Conditions | Moviezui",
    description: "Review the Moviezui Terms and Conditions governing your access and use of our movie discovery platform and external streaming link disclaimers.",
    h1: "Terms and Conditions",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Moviezui is an informational movie discovery directory. We do not host, store, upload, or transmit video or audio streams on our servers.</p>
      <p style="color: #A5A7B0; line-height: 1.6;">Movie titles, posters, and credits remain the property of their respective copyright holders and are referenced strictly for identification and discovery. Streaming availability and pricing on external platforms change frequently without notice.</p>
    `,
  },
  {
    route: "disclaimer",
    title: "Disclaimer – Informational & Streaming Availability Notice | Moviezui",
    description: "Important informational disclaimers regarding Moviezui movie data, third-party streaming links, licensing windows, and external platform redirection.",
    h1: "Disclaimer",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">All content on Moviezui is published for informational and movie discovery purposes only. Where to Watch links direct users to independent third-party streaming services whose pricing, tiers, and territory rights rotate over time.</p>
    `,
  },
  {
    route: "cookie-policy",
    title: "Cookie Policy – How Moviezui Uses Cookies & Analytics | Moviezui",
    description: "Learn how Moviezui uses essential browser storage, Google Analytics 4, and Google AdSense cookies, and how to manage your preferences.",
    h1: "Cookie Policy",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Moviezui uses strictly necessary browser storage for navigation and filters, Google Analytics 4 (G-D7H9E1L425) for aggregate measurement, and Google AdSense (ca-pub-7497186131150889) advertising cookies when ads are served. Visitors may control cookies via browser settings and Google Ad Settings.</p>
    `,
  },
  {
    route: "copyright-policy",
    title: "Copyright & DMCA Policy | Moviezui",
    description: "Moviezui Intellectual Property and Copyright Policy. Procedure for submitting copyright infringement notices, content corrections, and DMCA removal requests.",
    h1: "Copyright & DMCA Policy",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Moviezui respects the intellectual property rights of filmmakers, studios, and distributors worldwide. We do not host or stream full media files. Copyright holders may submit formal removal or attribution notices via our designated contact channel.</p>
    `,
  },
  {
    route: "movies",
    title: "All Movies – Browse Complete World Cinema Catalog | Moviezui",
    description: `Search, filter, and discover ${movies.length} movies across Bollywood, Hollywood, Gujarati, South Indian, and regional cinema. Find Where to Watch streaming options.`,
    h1: "All Movies – Complete World Cinema Catalog",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Browse ${movies.length} movies across ${totalLanguagesCount} languages and ${genreNames.length} genres. Highlighted editorial guides include:</p>
      <ul style="line-height: 1.8; margin-top: 16px;">
        ${indexableMovies.map((m) => `<li><a href="${SITE_URL}/movie/${m.slug}" style="color: #FFD21F;">${escapeHtml(m.title)} (${m.releaseYear})</a> – ${escapeHtml(m.language)} (${escapeHtml(m.industry)})</li>`).join("")}
      </ul>
    `,
  },
  {
    route: "genres",
    title: "Browse Movies by Genre – Drama, Action, Comedy & More | Moviezui",
    description: `Explore ${genreNames.length} film genres on Moviezui, including Drama, Comedy, Action, Thriller, Sci-Fi, Biography, Romance, Crime, and regional storytelling traditions.`,
    h1: "Explore Cinema by Genre",
    body: `
      <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">Discover films across ${genreNames.length} genres represented in the Moviezui catalog:</p>
      <ul style="line-height: 1.8; margin-top: 16px;">
        ${genreNames.map((g) => {
          const cnt = movies.filter((m) => m.genres.includes(g)).length;
          return `<li><a href="${SITE_URL}/movies?genre=${encodeURIComponent(g)}" style="color: #FFD21F;">${escapeHtml(g)}</a> (${cnt} films)</li>`;
        }).join("")}
      </ul>
    `,
  },
];

for (const page of staticPages) {
  const dir = path.join(DIST_DIR, page.route);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const canonicalUrl = `${SITE_URL}/${page.route}`;
  const crawlableContent = `
    ${sharedHeader("")}
    <main style="max-width: 900px; margin: 40px auto; padding: 0 20px; color: #fff; font-family: sans-serif;">
      <h1 style="font-size: 32px; font-weight: 800; margin-bottom: 14px; color: #fff;">${escapeHtml(page.h1)}</h1>
      ${page.body}
    </main>
    ${sharedFooter}
  `;

  const html = injectMetadata(template, {
    title: page.title,
    description: page.description,
    canonicalUrl,
    crawlableContent,
  });

  fs.writeFileSync(path.join(dir, "index.html"), html, "utf-8");
}

console.log(`Generated prerendered HTML for ${staticPages.length} core static routes.`);

// 3. Prerender all movie detail routes (with objective indexability & YouTube gating)
let indexedMovieCount = 0;
let noindexedMovieCount = 0;

for (const movie of movies) {
  const movieDir = path.join(DIST_DIR, "movie", movie.slug);
  if (!fs.existsSync(movieDir)) fs.mkdirSync(movieDir, { recursive: true });

  const editorial = getMovieEditorialBySlug(movie.slug);
  const indexable = isMovieIndexable(movie, editorial);
  if (indexable) indexedMovieCount++;
  else noindexedMovieCount++;

  const robots = indexable ? "index, follow, max-image-preview:large" : "noindex, follow";
  const title = `${movie.title} (${movie.releaseYear}) – Cast, Story, Details & Where to Watch | Moviezui`;
  const description = movie.description.length > 160
    ? `${movie.description.slice(0, 155)}...`
    : movie.description;
  const canonicalUrl = `${SITE_URL}/movie/${movie.slug}`;
  const posterUrl = movie.poster.startsWith("http") ? movie.poster : `${SITE_URL}${movie.poster.startsWith("/") ? movie.poster : `/${movie.poster}`}`;

  // Movie Schema.org (no fabricated ratingCount / AggregateRating)
  const movieSchema = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    description: movie.description,
    image: posterUrl,
    url: canonicalUrl,
    datePublished: `${movie.releaseYear}`,
    inLanguage: movie.language,
    genre: movie.genres,
    director: {
      "@type": "Person",
      name: movie.director,
    },
    actor: movie.cast.map((actorName) => ({
      "@type": "Person",
      name: actorName,
    })),
  };

  if (movie.runtime) {
    movieSchema.duration = `PT${movie.runtime}M`;
  }

  if (movie.trailerYoutubeId) {
    movieSchema.trailer = {
      "@type": "VideoObject",
      name: `${movie.title} (${movie.releaseYear}) Trailer`,
      embedUrl: `https://www.youtube.com/embed/${movie.trailerYoutubeId}`,
      thumbnailUrl: `https://img.youtube.com/vi/${movie.trailerYoutubeId}/hqdefault.jpg`,
      description: `Preview trailer for ${movie.title} (${movie.releaseYear})`,
    };
  }

  const fullMovieVideoSchema = isYoutubeFullMovieVerified(movie) && isIsoDateTimeWithTimezone(movie.youtubeFullMovie.publishedAt)
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: `${movie.title} (Full Movie)`,
        description: movie.description,
        thumbnailUrl: `https://img.youtube.com/vi/${movie.youtubeFullMovie.videoId}/hqdefault.jpg`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${movie.youtubeFullMovie.videoId}`,
        uploadDate: movie.youtubeFullMovie.publishedAt,
      }
    : undefined;

  const watchOptionsList = movie.watchOptions && movie.watchOptions.length > 0
    ? movie.watchOptions.map((opt) => {
        const meta = [opt.region, opt.lastVerified ? `Checked ${opt.lastVerified}` : ""].filter(Boolean).join(" • ");
        return `<li style="margin-bottom: 6px;"><a href="${escapeHtml(opt.url)}" rel="noopener noreferrer" target="_blank" style="color: #FFD21F; font-weight: 600;">${escapeHtml(opt.platform)}</a> - <span style="color: #4ade80; text-transform: uppercase; font-size: 11px;">${escapeHtml(opt.type)}</span>${meta ? ` <span style="color: #A5A7B0; font-size: 11px;">(${escapeHtml(meta)})</span>` : ""}</li>`;
      }).join("")
    : `<li>No verified streaming options available right now.</li>`;

  const trailerCrawlable = movie.trailerYoutubeId
    ? `<div style="margin: 20px 0; padding: 16px; background: #1a0808; border: 1px solid #dc2626; border-radius: 12px; display: flex; align-items: center; justify-content: space-between;">
         <div>
           <strong style="color: #ef4444; font-size: 16px; display: block;">Trailer</strong>
           <span style="color: #A5A7B0; font-size: 13px;">Watch preview trailer for ${escapeHtml(movie.title)} (${movie.releaseYear}) on YouTube</span>
         </div>
         <a href="https://www.youtube.com/watch?v=${escapeHtml(movie.trailerYoutubeId)}" target="_blank" rel="noopener noreferrer" style="background: #dc2626; color: #fff; font-weight: bold; padding: 8px 16px; border-radius: 8px; text-decoration: none;">Play Trailer</a>
       </div>`
    : "";

  const fullMovieCrawlable = isYoutubeFullMovieVerified(movie)
    ? `<section style="margin: 20px 0; padding: 16px; background: #1a0808; border: 1px solid #dc2626; border-radius: 12px;">
         <h2 style="color: #fff; font-size: 20px; margin: 0 0 12px;">Watch Full Movie</h2>
         <img src="https://img.youtube.com/vi/${escapeHtml(movie.youtubeFullMovie.videoId)}/hqdefault.jpg" alt="${escapeHtml(movie.title)} full movie thumbnail on YouTube" width="480" style="display: block; width: 100%; max-width: 480px; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 8px; margin-bottom: 12px;" />
         <p style="color: #A5A7B0;">YouTube channel: <a href="${escapeHtml(movie.youtubeFullMovie.channelUrl)}" rel="noopener noreferrer" target="_blank" style="color: #fff;">${escapeHtml(movie.youtubeFullMovie.channelName)}</a></p>
         <a href="https://www.youtube.com/watch?v=${escapeHtml(movie.youtubeFullMovie.videoId)}" rel="noopener noreferrer" target="_blank" style="display: inline-block; background: #dc2626; color: #fff; font-weight: bold; padding: 8px 16px; border-radius: 8px; text-decoration: none;">Watch on YouTube</a>
       </section>`
    : "";

  const editorialCrawlable =
    editorial && editorial.editorialAnalysis
      ? `<section style="margin: 24px 0; padding: 20px; background: #171922; border-radius: 12px; border: 1px solid #2a2d3a;">
           <h2 style="font-size: 20px; font-weight: 700; color: #FFD21F; margin-bottom: 10px;">Moviezui Editorial Analysis</h2>
           <p style="color: #E2E8F0; line-height: 1.6;">${escapeHtml(editorial.editorialAnalysis.overview)}</p>
           <h3 style="font-size: 16px; color: #fff; margin-top: 14px;">Story &amp; Narrative</h3>
           <p style="color: #A5A7B0; line-height: 1.6;">${escapeHtml(editorial.editorialAnalysis.storyAndNarrative)}</p>
           <h3 style="font-size: 16px; color: #fff; margin-top: 14px;">Performances &amp; Craft</h3>
           <p style="color: #A5A7B0; line-height: 1.6;">${escapeHtml(editorial.editorialAnalysis.performances)} ${escapeHtml(editorial.editorialAnalysis.directionAndCraft)}</p>
           <h3 style="font-size: 16px; color: #fff; margin-top: 14px;">Final Verdict</h3>
           <p style="color: #FFD21F; line-height: 1.6;">${escapeHtml(editorial.editorialAnalysis.verdict)}</p>
         </section>`
      : "";

  const cleanHeadline = (h) => {
    const trimmed = String(h || "").trim();
    const idx = trimmed.indexOf(":");
    if (idx > 0 && trimmed.slice(0, idx).trim().toLowerCase() === trimmed.slice(idx + 1).trim().toLowerCase()) {
      return trimmed.slice(0, idx).trim();
    }
    return trimmed;
  };

  const criticReviewsCrawlable =
    editorial && editorial.criticReviews && editorial.criticReviews.length > 0
      ? `<section style="margin: 24px 0;">
           <h2 style="font-size: 20px; font-weight: 700; color: #FFD21F; margin-bottom: 10px;">Critic Reviews &amp; Sources</h2>
           <ul style="list-style: none; padding: 0; margin: 0;">
             ${editorial.criticReviews
               .map(
                 (r) => `<li style="margin-bottom: 12px; padding: 12px; background: #11131A; border: 1px solid #222; border-radius: 10px;">
                   <strong style="color: #fff;">${escapeHtml(r.publication)}${r.criticName ? ` (${escapeHtml(r.criticName)})` : ""}</strong>
                   ${r.headline ? `<p style="color: #FFD21F; margin: 4px 0;">${escapeHtml(cleanHeadline(r.headline))}</p>` : ""}
                   <p style="color: #A5A7B0; font-size: 14px; margin: 4px 0 8px;">${escapeHtml(r.summary)}</p>
                   <a href="${escapeHtml(r.url)}" rel="noopener noreferrer" target="_blank" style="color: #FFD21F; font-size: 13px;">Read original review</a>
                 </li>`
               )
               .join("")}
           </ul>
         </section>`
      : "";

  const furtherReadingCrawlable =
    editorial && editorial.furtherReading && editorial.furtherReading.length > 0
      ? `<section style="margin: 24px 0;">
           <h2 style="font-size: 20px; font-weight: 700; color: #FFD21F; margin-bottom: 10px;">Further Reading &amp; Cultural Context</h2>
           <ul style="list-style: none; padding: 0; margin: 0;">
             ${editorial.furtherReading
               .map(
                 (item) => `<li style="margin-bottom: 12px; padding: 12px; background: #11131A; border: 1px solid #222; border-radius: 10px;">
                   <strong style="color: #fff;">${escapeHtml(item.publication)}${item.author ? ` (${escapeHtml(item.author)})` : ""} — ${escapeHtml(item.articleType)}</strong>
                   <p style="color: #FFD21F; margin: 4px 0;">${escapeHtml(item.headline)}</p>
                   <p style="color: #A5A7B0; font-size: 14px; margin: 4px 0 8px;">${escapeHtml(item.summary)}</p>
                   <a href="${escapeHtml(item.url)}" rel="noopener noreferrer" target="_blank" style="color: #FFD21F; font-size: 13px;">Read feature article</a>
                 </li>`
               )
               .join("")}
           </ul>
         </section>`
      : "";

  const youtubeReviewsCrawlable =
    editorial && editorial.youtubeReviews && editorial.youtubeReviews.length > 0
      ? `<section style="margin: 24px 0;">
           <h2 style="font-size: 20px; font-weight: 700; color: #FFD21F; margin-bottom: 10px;">Verified YouTube Reviews &amp; Commentary</h2>
           <ul style="line-height: 1.8;">
             ${editorial.youtubeReviews
               .filter((y) => y.verificationStatus === "verified")
               .slice(0, 2)
               .map(
                 (y) => `<li>[${y.videoCategory === "explainer-analysis" ? "Story Explainer &amp; Recap" : "Critic Review"}] <a href="${escapeHtml(y.url)}" rel="noopener noreferrer" target="_blank" style="color: #FFD21F;">${escapeHtml(y.videoTitle)}</a> — ${escapeHtml(y.channelName)}</li>`
               )
               .join("")}
           </ul>
         </section>`
      : "";

  const relatedBlogsForMovie = blogs
    .filter(
      (b) =>
        b.relatedMovieSlugs.includes(movie.slug) ||
        b.sections.some((s) => s.movieSlugs && s.movieSlugs.includes(movie.slug))
    )
    .slice(0, 3);

  const relatedBlogsCrawlable =
    relatedBlogsForMovie.length > 0
      ? `<section style="margin: 24px 0;">
           <h2 style="font-size: 20px; font-weight: 700; color: #FFD21F; margin-bottom: 10px;">Featured In Editorial Guides</h2>
           <ul style="line-height: 1.8;">
             ${relatedBlogsForMovie
               .map(
                 (b) => `<li><a href="${SITE_URL}/blog/${b.slug}" style="color: #FFD21F;">${escapeHtml(b.title)}</a></li>`
               )
               .join("")}
           </ul>
         </section>`
      : "";

  const highlightsCrawlable = movie.highlights && movie.highlights.length > 0
    ? `<section style="margin-bottom: 20px;">
         <h2 style="font-size: 18px; font-weight: 700; color: #FFD21F; margin-bottom: 6px;">Movie Highlights</h2>
         <ul style="color: #A5A7B0; line-height: 1.6;">
           ${movie.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
         </ul>
       </section>`
    : "";

  const faqCrawlable = movie.faq && movie.faq.length > 0
    ? `<section style="margin-top: 24px;">
         <h2 style="font-size: 18px; font-weight: 700; color: #FFD21F; margin-bottom: 8px;">Frequently Asked Questions</h2>
         ${movie.faq.map((f) => `<div style="margin-bottom: 12px;"><h3 style="font-size: 15px; color: #fff; margin: 0 0 4px;">${escapeHtml(f.question)}</h3><p style="color: #A5A7B0; margin: 0; line-height: 1.5;">${escapeHtml(f.answer)}</p></div>`).join("")}
       </section>`
    : "";

  const crawlableContent = `
    ${sharedHeader(`Movies / ${movie.title}`)}
    <main style="max-width: 1000px; margin: 40px auto; padding: 0 20px; color: #fff; font-family: sans-serif;">
      <article>
        <h1 style="font-size: 36px; font-weight: 800; margin-bottom: 8px; color: #fff;">${escapeHtml(movie.title)} (${movie.releaseYear})</h1>
        ${movie.tagline ? `<p style="color: #FFD21F; font-style: italic; font-size: 16px; margin-bottom: 16px;">&ldquo;${escapeHtml(movie.tagline)}&rdquo;</p>` : ""}
        <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 24px; color: #A5A7B0; font-size: 14px;">
          <span><strong>Year:</strong> ${movie.releaseYear}</span>
          ${movie.runtime ? `<span>• <strong>Runtime:</strong> ${movie.runtime} min</span>` : ""}
          <span>• <strong>Language:</strong> ${escapeHtml(movie.language)}</span>
          <span>• <strong>Industry:</strong> ${escapeHtml(movie.industry)}</span>
          ${movie.ageRating ? `<span>• <strong>Certificate:</strong> ${escapeHtml(movie.ageRating)}</span>` : ""}
          ${typeof movie.imdbRating === "number" ? `<span>• <strong style="color: #FFD21F;">IMDb Rating:</strong> ${movie.imdbRating.toFixed(1)}/10</span>` : ""}
        </div>
        <div style="display: flex; gap: 30px; flex-wrap: wrap; margin-bottom: 30px;">
          <div style="flex: 0 0 260px;">
            <img src="${escapeHtml(posterUrl)}" alt="${escapeHtml(movie.title)} (${movie.releaseYear}) Official Movie Poster" width="260" height="390" style="border-radius: 12px; width: 100%; height: auto; border: 1px solid #333;" />
          </div>
          <div style="flex: 1; min-width: 280px;">
            <section style="margin-bottom: 24px;">
              <h2 style="font-size: 20px; font-weight: 700; color: #FFD21F; margin-bottom: 8px;">About This Movie</h2>
              <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6;">${escapeHtml(movie.description)}</p>
            </section>
            ${movie.worthWatching ? `
            <section style="margin-bottom: 24px; padding: 16px; background: rgba(255, 210, 31, 0.08); border-left: 3px solid #FFD21F; border-radius: 8px;">
              <h2 style="font-size: 16px; font-weight: 700; color: #FFD21F; margin-bottom: 6px;">What Makes It Worth Watching</h2>
              <p style="color: #E2E8F0; font-size: 14px; line-height: 1.5; margin: 0;">${escapeHtml(movie.worthWatching)}</p>
            </section>` : ""}
            <section style="margin-bottom: 20px;">
              <h2 style="font-size: 18px; font-weight: 700; color: #FFD21F; margin-bottom: 6px;">Director &amp; Cast</h2>
              <p style="margin-bottom: 6px;"><strong>Director:</strong> ${escapeHtml(movie.director)}</p>
              ${movie.writers && movie.writers.length ? `<p style="margin-bottom: 6px;"><strong>Writers:</strong> ${escapeHtml(movie.writers.join(", "))}</p>` : ""}
              <p><strong>Main Cast:</strong> ${escapeHtml(movie.cast.join(", "))}</p>
            </section>
            ${highlightsCrawlable}
            ${editorialCrawlable}
            ${criticReviewsCrawlable}
            ${furtherReadingCrawlable}
            ${youtubeReviewsCrawlable}
            <section style="margin-bottom: 20px;">
              <h2 style="font-size: 18px; font-weight: 700; color: #FFD21F; margin-bottom: 6px;">Genres</h2>
              <p>${movie.genres.map((g) => `<a href="${SITE_URL}/movies?genre=${encodeURIComponent(g)}" style="color: #FFD21F; text-decoration: underline; margin-right: 8px;">${escapeHtml(g)}</a>`).join("")}</p>
            </section>
            ${trailerCrawlable}
            ${fullMovieCrawlable}
            <section style="margin-top: 24px; padding: 20px; background: #11131A; border-radius: 12px; border: 1px solid #222;">
              <h2 style="font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 12px;">Where to Watch ${escapeHtml(movie.title)}</h2>
              <ul style="list-style: none; padding: 0; margin: 0;">
                ${watchOptionsList}
              </ul>
            </section>
            ${faqCrawlable}
            ${relatedBlogsCrawlable}
          </div>
        </div>
      </article>
      <div style="margin-top: 32px; text-align: center;">
        <a href="${SITE_URL}/movies" style="color: #FFD21F; font-weight: 600; text-decoration: none;">&larr; Back to All Movies</a>
      </div>
    </main>
    ${sharedFooter}
  `;

  const html = injectMetadata(template, {
    title,
    description,
    canonicalUrl,
    ogImage: posterUrl,
    ogType: "video.movie",
    robots,
    schema: fullMovieVideoSchema ? [movieSchema, fullMovieVideoSchema] : movieSchema,
    crawlableContent,
  });

  fs.writeFileSync(path.join(movieDir, "index.html"), html, "utf-8");
}

console.log(`Successfully generated crawlable prerendered HTML for ${movies.length} movie routes (${indexedMovieCount} indexable, ${noindexedMovieCount} noindex, follow)!`);

// 4. Prerender /blog listing and individual /blog/:slug detail routes
const blogIndexDir = path.join(DIST_DIR, "blog");
if (!fs.existsSync(blogIndexDir)) fs.mkdirSync(blogIndexDir, { recursive: true });

const blogListingCrawlable = `
  ${sharedHeader("Editorial Blog & Curated Watchlists")}
  <main style="max-width: 1000px; margin: 40px auto; padding: 0 20px; color: #fff; font-family: sans-serif;">
    <h1 style="font-size: 34px; font-weight: 800; margin-bottom: 12px;">Moviezui Editorial Blog, Film Guides &amp; Curated Lists</h1>
    <p style="color: #A5A7B0; font-size: 16px; line-height: 1.6; margin-bottom: 28px;">
      Original discovery guides, regional cinema spotlights, mood-sorted watchlists, and critical overviews researched across Indian and world cinema.
    </p>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 18px;">
      ${blogs
        .map(
          (post) => `<article style="padding: 18px; background: #11131A; border: 1px solid #222; border-radius: 12px;">
            <span style="color: #FFD21F; font-size: 12px; font-weight: 700;">${escapeHtml(post.category)}</span>
            <h2 style="font-size: 19px; margin: 6px 0 8px;"><a href="${SITE_URL}/blog/${post.slug}" style="color: #fff; text-decoration: none;">${escapeHtml(post.title)}</a></h2>
            <p style="color: #A5A7B0; font-size: 14px; line-height: 1.5;">${escapeHtml(post.excerpt)}</p>
            <p style="color: #8b8f9c; font-size: 12px; margin-top: 8px;">${escapeHtml(post.author)} • ${escapeHtml(post.publishedAt)} • ${post.readingTimeMinutes} min read</p>
          </article>`
        )
        .join("")}
    </div>
  </main>
  ${sharedFooter}
`;

const blogListingSchema = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "Moviezui Editorial Blog",
  description:
    "Explore original cinema guides, Gujarati and South Indian watchlists, thriller recommendations, and film history on Moviezui.",
  url: `${SITE_URL}/blog`,
};

const blogListingBreadcrumb = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
  ],
};

const blogListingHtml = injectMetadata(template, {
  title: "Moviezui Editorial Blog – Film Guides, Curated Lists & Cinema Essays | Moviezui",
  description:
    "Explore original cinema guides, Gujarati and South Indian watchlists, thriller recommendations, and film history on Moviezui.",
  canonicalUrl: `${SITE_URL}/blog`,
  schema: [blogListingSchema, blogListingBreadcrumb],
  crawlableContent: blogListingCrawlable,
});
fs.writeFileSync(path.join(blogIndexDir, "index.html"), blogListingHtml, "utf-8");

for (const post of blogs) {
  const postDir = path.join(blogIndexDir, post.slug);
  if (!fs.existsSync(postDir)) fs.mkdirSync(postDir, { recursive: true });

  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const coverUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `${SITE_URL}${post.coverImage.startsWith("/") ? post.coverImage : `/${post.coverImage}`}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    image: [coverUrl],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    articleSection: post.category,
    keywords: post.tags.join(", "),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "Moviezui",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.jpg`,
      },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: canonicalUrl },
    ],
  };

  const sectionsHtml = post.sections
    .map((sec) => {
      const movieLinksHtml =
        sec.movieSlugs && sec.movieSlugs.length > 0
          ? `<ul style="margin: 12px 0; padding-left: 18px;">
               ${sec.movieSlugs
                 .map((mSlug) => {
                   const m = moviesBySlug.get(mSlug);
                   return m
                     ? `<li><a href="${SITE_URL}/movie/${m.slug}" style="color: #FFD21F;">${escapeHtml(m.title)} (${m.releaseYear})</a></li>`
                     : "";
                 })
                 .filter(Boolean)
                 .join("")}
             </ul>`
          : "";
      return `<section id="${escapeHtml(sec.id)}" style="margin-top: 26px;">
        <h2 style="font-size: 22px; color: #FFD21F; margin-bottom: 10px;">${escapeHtml(sec.heading)}</h2>
        ${sec.paragraphs.map((p) => `<p style="color: #D5D8E2; line-height: 1.7; margin-bottom: 12px;">${escapeHtml(p)}</p>`).join("")}
        ${movieLinksHtml}
      </section>`;
    })
    .join("");

  const sourcesHtml =
    post.sources && post.sources.length > 0
      ? `<section style="margin-top: 28px; padding: 16px; background: #11131A; border: 1px solid #222; border-radius: 10px;">
           <h2 style="font-size: 18px; color: #fff; margin-bottom: 10px;">Sources &amp; Editorial References</h2>
           <ul style="line-height: 1.7;">
             ${post.sources.map((s) => `<li><a href="${escapeHtml(s.url)}" rel="noopener noreferrer" target="_blank" style="color: #FFD21F;">${escapeHtml(s.label)}</a></li>`).join("")}
           </ul>
         </section>`
      : "";

  const postCrawlable = `
    ${sharedHeader(`Blog / ${post.category}`)}
    <main style="max-width: 900px; margin: 40px auto; padding: 0 20px; color: #fff; font-family: sans-serif;">
      <article>
        <p style="color: #FFD21F; font-size: 13px; font-weight: 700;">${escapeHtml(post.category)}</p>
        <h1 style="font-size: 34px; font-weight: 800; margin: 8px 0 12px;">${escapeHtml(post.title)}</h1>
        <p style="color: #A5A7B0; font-size: 14px; margin-bottom: 20px;">By ${escapeHtml(post.author)} • Published ${escapeHtml(post.publishedAt)} • ${post.readingTimeMinutes} min read</p>
        <p style="color: #E2E8F0; font-size: 17px; line-height: 1.7;">${escapeHtml(post.intro)}</p>
        ${sectionsHtml}
        ${sourcesHtml}
      </article>
    </main>
    ${sharedFooter}
  `;

  const postHtml = injectMetadata(template, {
    title: `${post.seoTitle || post.title} | Moviezui`,
    description: post.seoDescription || post.excerpt,
    canonicalUrl,
    ogImage: coverUrl,
    ogType: "article",
    schema: [articleSchema, breadcrumbSchema],
    crawlableContent: postCrawlable,
  });

  fs.writeFileSync(path.join(postDir, "index.html"), postHtml, "utf-8");
}

console.log(`Generated prerendered HTML for /blog and ${blogs.length} blog article routes!`);
