// scripts/load_ts_data.cjs
const fs = require("fs");
const Module = require("module");

function loadTsModule(filePath) {
  const source = fs.readFileSync(filePath, "utf-8");
  const stripped = Module.stripTypeScriptTypes(source, { mode: "strip" });
  const cjsCode = stripped
    .replace(/^\s*import\s+[\s\S]*?;\s*$/gm, "")
    .replace(/export\s+const\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=/g, "const $1 = exports.$1 =")
    .replace(/export\s+function\s+([A-Za-z_$][A-Za-z0-9_$]*)/g, "const $1 = exports.$1 = function $1");

  const mod = new Module(filePath);
  mod.filename = filePath;
  mod.paths = Module._nodeModulePaths(filePath);
  mod._compile(cjsCode, filePath);
  return mod.exports;
}

function isYoutubeFullMovieVerified(movie) {
  return Boolean(
    movie.youtubeFullMovie && movie.youtubeFullMovie.verificationStatus === "verified"
  );
}

function isMovieIndexable(movie, editorial) {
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
  const hasLocalPoster =
    typeof movie.poster === "string" && movie.poster.startsWith("/");
  const hasSafeYoutubeStatus =
    !movie.youtubeFullMovie || isYoutubeFullMovieVerified(movie);

  const passesPhase1Baseline =
    hasEditorialOverview &&
    hasEditorialCommentary &&
    hasEditorialDetails &&
    hasLocalPoster;

  const passesPhase2Editorial = Boolean(
    editorial &&
      editorial.editorialAnalysis &&
      editorial.criticReviews &&
      editorial.criticReviews.length >= 1 &&
      hasLocalPoster &&
      hasSafeYoutubeStatus
  );

  return passesPhase1Baseline || passesPhase2Editorial;
}

module.exports = {
  loadTsModule,
  isYoutubeFullMovieVerified,
  isMovieIndexable,
};
