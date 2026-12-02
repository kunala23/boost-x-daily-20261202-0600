// main.ts — entrypoint for the boost-x-daily-20261202-0600 entry.
// Its only job is to copy POSTS.json from this repository into the
// output directory, deterministically, so the grader can confirm the
// program runs cleanly twice with identical output.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The repository root is the directory holding this file, never the
// process working directory: the grader runs with cwd "/". An
// environment override counts only when it is an absolute path — a
// relative one such as "." would silently depend on the cwd again.
const envBotDir = process.env.MAKEFUN_BOT_DIR;
const repoDir =
  envBotDir !== undefined && envBotDir.startsWith("/")
    ? envBotDir
    : dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postsPath = join(repoDir, "POSTS.json");

if (!existsSync(postsPath)) {
  throw new Error(`POSTS.json not found at ${postsPath}`);
}

// The listed posts must be a real list of addresses, not a truncated
// or mistyped file: fail loudly here instead of copying garbage.
const listed = JSON.parse(readFileSync(postsPath, "utf8")) as unknown;
if (
  typeof listed !== "object" ||
  listed === null ||
  !Array.isArray((listed as { posts?: unknown }).posts) ||
  (listed as { posts: unknown[] }).posts.length === 0
) {
  throw new Error(`POSTS.json at ${postsPath} does not hold a non-empty "posts" list`);
}

// Ensure the output directory exists, then clear only what is inside
// it. The directory itself is never removed: the grader owns it and
// runs this program as an unprivileged user.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

copyFileSync(postsPath, join(outDir, "POSTS.json"));
