// Boost-X entry program (Node 22, standard library only).
// The entry is the X posts themselves: POSTS.json at the repository root
// lists their addresses. This program checks every address is a plain
// https://x.com/<handle>/status/<id> link (twitter.com works too) and
// copies the file into the output directory, where the house reads it.
// Nothing this program writes is scored.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = 'POSTS.json';

const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });

let raw: string;
try {
  raw = readFileSync(join(BOT_DIR, POSTS_FILE), 'utf8');
} catch (err) {
  fail(`could not read ${POSTS_FILE} from ${BOT_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`${POSTS_FILE} is not valid JSON: ${(err as Error).message}`);
}

if (typeof parsed !== 'object' || parsed === null) {
  fail(`${POSTS_FILE} must be a JSON object with a "posts" array.`);
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail(`${POSTS_FILE} must be a JSON object with a "posts" array.`);
}
if (posts.length < 1 || posts.length > 4) {
  fail(`${POSTS_FILE} must list between 1 and 4 posts, found ${posts.length}.`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    fail(`${POSTS_FILE} holds an address that is not a plain post link: ${String(post)}`);
  }
}
const seen = new Set<string>();
for (const post of posts) {
  if (seen.has(post as string)) {
    fail(`${POSTS_FILE} lists the same post address twice: ${post}`);
  }
  seen.add(post as string);
}

try {
  copyFileSync(join(BOT_DIR, POSTS_FILE), join(OUTPUT_DIR, POSTS_FILE));
} catch (err) {
  fail(`could not copy ${POSTS_FILE} to ${OUTPUT_DIR}: ${(err as Error).message}`);
}

console.log(`OK: ${posts.length} post address(es) handed in.`);
