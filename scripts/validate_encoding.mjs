import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { loadTsModule } = require(path.resolve("scripts/load_ts_data.cjs"));

// Build mojibake pattern strictly from \uXXXX escapes so this file never contains
// literal mojibake sequences that could self-trigger when scanning scripts/.
const CP1252_EXTRA =
  "\u20AC\u201A\u0192\u201E\u2026\u2020\u2021\u02C6\u2030\u0160\u2039\u0152\u017D" +
  "\u2018\u2019\u201C\u201D\u2022\u2013\u2014\u02DC\u2122\u0161\u203A\u0153\u017E\u0178";
const TRAIL = `[\\u0080-\\u00BF${CP1252_EXTRA}]`;

const MOJIBAKE_PATTERN =
  `(?:\\u00C3${TRAIL}` +
  `|\\u00C2[\\u0080-\\u00BF${CP1252_EXTRA}]` +
  `|\\u00E2${TRAIL}{2}` +
  `|\\u00F0\\u0178${TRAIL}{2}` +
  `|\\u00E0[\\u00A4\\u00AA\\u00AE\\u00B0\\u00B4\\u00B2\\u00A8\\u00A6\\u00A5]${TRAIL}` +
  `|\\u00EF\\u00BB\\u00BF` +
  `|\\uFFFD)`;

export function findMojibake(text) {
  if (typeof text !== "string" || text.length === 0) return [];
  const regex = new RegExp(MOJIBAKE_PATTERN, "g");
  return [...text.matchAll(regex)].map((match) => ({
    sequence: match[0],
    index: match.index ?? 0,
  }));
}

export function hasMojibake(text) {
  return new RegExp(MOJIBAKE_PATTERN).test(text);
}

function collectFiles(targetPath, extensions, out = []) {
  if (!fs.existsSync(targetPath)) return out;
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    if (extensions.test(targetPath)) {
      out.push(targetPath);
    }
    return out;
  }
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(targetPath)) {
      if (entry === "node_modules" || entry === ".git" || entry === "assets") {
        continue;
      }
      collectFiles(path.join(targetPath, entry), extensions, out);
    }
  }
  return out;
}

function scanStructuredRecords(issues) {
  const datasets = [
    {
      file: "src/data/movies.ts",
      exportName: "movies",
      label: (item) => `movie:${item.slug} (id=${item.id})`,
    },
    {
      file: "src/data/movieEditorial.ts",
      exportName: "movieEditorialRecords",
      label: (item) => `editorial:${item.slug}`,
    },
    {
      file: "src/data/blogs.ts",
      exportName: "blogs",
      label: (item) => `blog:${item.slug}`,
    },
  ];

  for (const dataset of datasets) {
    const absPath = path.resolve(dataset.file);
    const mod = loadTsModule(absPath);
    const records = mod[dataset.exportName];
    if (!Array.isArray(records)) {
      issues.push(`${dataset.file}: expected array export "${dataset.exportName}"`);
      continue;
    }

    for (const item of records) {
      const serialized = JSON.stringify(item);
      const hits = findMojibake(serialized);
      for (const hit of hits) {
        issues.push(
          `[RECORD] ${dataset.file} | ${dataset.label(item)} | sequence=${JSON.stringify(hit.sequence)}`
        );
      }
    }
  }
}

function scanSourceAndGeneratedFiles(issues) {
  const rootDir = path.resolve(".");
  const targets = [
    { path: "index.html", ext: /\.html$/i, checkCharset: true },
    { path: "src", ext: /\.(tsx?|jsx?|css|json)$/i, checkCharset: false },
    { path: "scripts", ext: /\.(cjs|mjs|js|ts)$/i, checkCharset: false },
    { path: "public/sitemap.xml", ext: /\.xml$/i, checkCharset: false },
    { path: "dist", ext: /\.html$/i, checkCharset: true },
  ];

  const utf8Decoder = new TextDecoder("utf-8", { fatal: true });
  let scannedCount = 0;

  for (const target of targets) {
    const files = collectFiles(path.resolve(target.path), target.ext);
    for (const file of files) {
      scannedCount++;
      const rel = path.relative(rootDir, file).replace(/\\/g, "/");
      const raw = fs.readFileSync(file);

      let text;
      try {
        text = utf8Decoder.decode(raw);
      } catch {
        issues.push(`[UTF8] ${rel}: invalid UTF-8 byte sequence`);
        continue;
      }

      if (target.checkCharset && !/<meta\s+charset=["']UTF-8["']/i.test(text)) {
        issues.push(`[CHARSET] ${rel}: missing <meta charset="UTF-8">`);
      }

      const lines = text.split("\n");
      for (let i = 0; i < lines.length; i++) {
        const hits = findMojibake(lines[i]);
        for (const hit of hits) {
          issues.push(
            `[FILE] ${rel}:${i + 1} | sequence=${JSON.stringify(hit.sequence)} | context=${JSON.stringify(lines[i].trim().slice(0, 140))}`
          );
        }
      }
    }
  }

  return scannedCount;
}

export function validateEncoding() {
  const issues = [];
  scanStructuredRecords(issues);
  const scannedFiles = scanSourceAndGeneratedFiles(issues);
  return { issues, scannedFiles };
}

function main() {
  const { issues, scannedFiles } = validateEncoding();
  const distPresent = fs.existsSync(path.resolve("dist"));

  if (issues.length > 0) {
    console.error(`Encoding validation failed (${issues.length} issue(s) across ${scannedFiles} files):`);
    for (const issue of issues) {
      console.error(`  - ${issue}`);
    }
    process.exit(1);
  }

  console.log(
    `Encoding validation passed: ${scannedFiles} files scanned (${distPresent ? "including dist/*.html" : "dist/ not present"}), 0 mojibake or charset issues.`
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main();
}
