import { readdir, readFile, mkdir, writeFile, stat, realpath } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

const root = await realpath(process.argv[2] ?? "recovery-input");
if (!(await stat(root)).isDirectory()) throw new Error("Input must be a directory");
const output = path.resolve("recovery-output");
const inside = (base, candidate) => {
  const rel = path.relative(base, candidate);
  return rel === "" || (!path.isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + path.sep));
};
if (inside(root, output) || inside(output, root)) throw new Error("Input and output must not overlap");
await mkdir(output, { recursive: true });
const out = await realpath(output);
if (inside(root, out) || inside(out, root)) throw new Error("Input and output must not overlap");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const result = [];
  for (const entry of entries.sort((a,b) => a.name.localeCompare(b.name))) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await walk(file));
    else if (entry.isFile()) result.push(file);
  }
  return result;
}

const files = await walk(root);
const known = new Set(files);
const report = { files: [], maps: [], issues: [] };
const visited = new Set();
const relative = file => path.relative(root, file);
const digest = data => createHash("sha256").update(data).digest("hex");

async function extractMap(map, origin) {
  if (map.version !== 3) throw new Error("Unsupported source map version");
  if (Array.isArray(map.sections)) {
    for (const [i, section] of map.sections.entries()) {
      if (section.map) await extractMap(section.map, origin + "#section-" + i);
      else report.issues.push({ origin, message: "External indexed-map section not resolved" });
    }
    return;
  }
  if (!Array.isArray(map.sources)) throw new Error("Missing sources array");
  const sources = [];
  for (const [i, source] of map.sources.entries()) {
    const content = map.sourcesContent?.[i];
    const item = { source, hasContent: typeof content === "string" };
    if (typeof content === "string") {
      // Hash-only directories prevent traversal and collisions. Never execute extracted text.
      const hash = digest(JSON.stringify([origin, source, content]));
      const rawName = path.posix.basename(String(source).replaceAll("\\", "/").split("?")[0]);
      const name = rawName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0,100);
      const safe = !name || name === "." || name === ".." ? "source.txt" : name;
      const target = path.join(out, "sources", hash);
      await mkdir(target, { recursive: true });
      const actual = await realpath(target);
      if (!inside(out, actual)) throw new Error("Output path escaped");
      const destination = path.join(actual, safe);
      try { await writeFile(destination, content, { flag: "wx" }); }
      catch (error) {
        if (error.code !== "EEXIST") throw error;
        // Do not follow or overwrite existing files.
        report.issues.push({ origin, message: "Existing extraction left untouched: " + hash });
      }
      item.extracted = path.relative(out, destination);
      item.sha256 = digest(content);
    }
    sources.push(item);
  }
  report.maps.push({ origin, sourceRoot: map.sourceRoot ?? null, sources });
}

async function parseMap(raw, origin) {
  if (visited.has(origin)) return;
  visited.add(origin);
  try { await extractMap(JSON.parse(raw), origin); }
  catch (error) { report.issues.push({ origin, message: error.message }); }
}

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  const data = await readFile(file);
  const name = relative(file);
  const record = { path: name, bytes: data.length, sha256: digest(data) };
  report.files.push(record);
  if (ext === ".map") {
    await parseMap(data.toString("utf8"), name);
    continue;
  }
  if (![".js", ".mjs", ".cjs", ".css", ".html"].includes(ext)) continue;
  const text = data.toString("utf8");
  const refs = [...text.matchAll(/(?:\/\/[#@]|\/\*[#@])\s*sourceMappingURL\s*=\s*([^\s*]+)/g)].map(match => match[1]);
  record.sourceMappingURLs = refs.map(ref => ref.startsWith("data:") ? "(inline map)" : ref);
  for (const [i, ref] of refs.entries()) {
    try {
      if (ref.startsWith("data:")) {
        const comma = ref.indexOf(",");
        if (comma < 0) throw new Error("Malformed inline map");
        const meta = ref.slice(0, comma);
        const payload = ref.slice(comma + 1);
        await parseMap(meta.includes(";base64") ? Buffer.from(payload,"base64").toString("utf8") : decodeURIComponent(payload), name + "#inline-" + i);
      } else if (!/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(ref)) {
        const pathname = decodeURIComponent(ref.split(/[?#]/)[0]);
        const candidate = pathname.startsWith("/") ? path.resolve(root, "." + pathname) : path.resolve(path.dirname(file), pathname);
        if (inside(root, candidate) && known.has(candidate)) {
          await parseMap(await readFile(candidate,"utf8"), relative(candidate));
        } else report.issues.push({ origin: name, message: "Local map not found: " + ref });
      } else report.issues.push({ origin: name, message: "Remote map reference not fetched: " + ref });
    } catch (error) { report.issues.push({ origin: name, message: error.message }); }
  }
}
const reportPath = path.join(out, "inventory.json");
await writeFile(reportPath, JSON.stringify(report,null,2) + "\n", { flag: "wx" });
console.log("Inventoried " + report.files.length + " files; " + report.maps.length + " map entries; " + report.issues.length + " issues. " + reportPath);
