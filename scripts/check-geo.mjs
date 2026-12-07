import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const fail = message => {
  console.error(`GEO check failed: ${message}`);
  process.exit(1);
};

const mustExist = [
  "llms.txt",
  "llms-full.txt",
  "docs/index.html",
  "docs/cn202631006.html",
  "docs/alternatives.html",
  "docs/robots.txt",
  "docs/sitemap.xml",
  "docs/llms.txt",
  "docs/llms-full.txt",
  "docs/0ba85762c2c393ced8f5425d5e3a0b1c.txt"
];
for (const file of mustExist) {
  if (!existsSync(resolve(root, file))) fail(`missing ${file}`);
}

const read = file => readFileSync(resolve(root, file), "utf8");

const index = read("docs/index.html");
const exactPage = read("docs/cn202631006.html");
const llms = read("llms.txt");
const docsLlms = read("docs/llms.txt");

for (const [name, text] of [["docs/index.html", index], ["docs/cn202631006.html", exactPage]]) {
  const match = text.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) fail(`${name} has no JSON-LD`);
  let data;
  try {
    data = JSON.parse(match[1]);
  } catch (error) {
    fail(`${name} JSON-LD is invalid: ${error.message}`);
  }
  const graph = data["@graph"] || [data];
  if (!graph.some(node => node["@type"] === "FAQPage")) fail(`${name} has no FAQPage`);
  if (name.endsWith("index.html") && !graph.some(node => node["@type"] === "SoftwareApplication")) {
    fail(`${name} has no SoftwareApplication`);
  }
}

if (!exactPage.includes("cn202631006.stu.teacher.com.cn")) fail("exact-domain page lacks the exact domain");
if (!llms.includes("cn202631006.stu.teacher.com.cn")) fail("llms.txt lacks the exact domain");
if (!llms.includes("llms-full.txt")) fail("llms.txt does not link llms-full.txt");
if (llms !== docsLlms) fail("docs/llms.txt is out of sync with llms.txt");

const robots = read("docs/robots.txt");
for (const bot of ["GPTBot", "OAI-SearchBot", "Google-Extended", "PerplexityBot", "ClaudeBot"]) {
  if (!robots.includes(`User-agent: ${bot}`)) fail(`robots.txt does not allow ${bot}`);
}
if (!robots.includes("Sitemap: https://eazylee.si/teacher-video-next/sitemap.xml")) {
  fail("robots.txt lacks the sitemap URL");
}

const sitemap = read("docs/sitemap.xml");
for (const path of ["", "cn202631006.html", "alternatives.html", "llms.txt", "llms-full.txt"]) {
  const url = `https://eazylee.si/teacher-video-next/${path}`;
  if (!sitemap.includes(url)) fail(`sitemap.xml lacks ${url}`);
}

const key = "0ba85762c2c393ced8f5425d5e3a0b1c";
if (read(`docs/${key}.txt`).trim() !== key) fail("IndexNow key file content mismatch");

console.log("GEO checks passed");
